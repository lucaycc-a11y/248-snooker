// Minimal .pkpass builder (manifest + detached PKCS#7 signature + zip) on node:crypto.
// Written in-house so every pass.json key (e.g. posterGeneric) is passed through untouched.
import { createHash, createPrivateKey, createSign, X509Certificate, type KeyObject } from 'node:crypto'

export type PassSigner = { cert: X509Certificate; key: KeyObject; wwdr: X509Certificate }

/** Accepts PEM, PEM with literal "\n", or base64 of PEM/DER. */
function normalise(raw: string): string | Buffer {
  const text = raw.trim().replace(/\\n/g, '\n')
  if (text.includes('-----BEGIN')) return text
  const decoded = Buffer.from(text, 'base64')
  return decoded.includes('-----BEGIN') ? decoded.toString('utf8') : decoded
}

const pemBlock = (pem: string, label: RegExp): string | undefined =>
  pem.match(new RegExp(`-----BEGIN (${label.source})-----[\\s\\S]+?-----END \\1-----`))?.[0]

export function loadSigner(certRaw: string, wwdrRaw: string, passphrase?: string): PassSigner {
  const pem = normalise(certRaw)
  if (typeof pem !== 'string') throw new Error('APPLE_PASS_CERT is not PEM (a .p12 must be converted to PEM)')
  const certPem = pemBlock(pem, /CERTIFICATE/)
  const keyPem = pemBlock(pem, /(?:RSA |ENCRYPTED )?PRIVATE KEY/)
  if (!certPem || !keyPem) throw new Error('APPLE_PASS_CERT must contain both CERTIFICATE and PRIVATE KEY blocks')
  const cert = new X509Certificate(certPem)
  const key = createPrivateKey({ key: keyPem, passphrase })
  if (!cert.checkPrivateKey(key)) throw new Error('APPLE_PASS_CERT: private key does not match certificate')
  return { cert, key, wwdr: new X509Certificate(normalise(wwdrRaw)) }
}

/** Pass type id and team id as written in an Apple pass certificate subject. */
export function certIdentity(cert: X509Certificate): { passTypeId?: string; teamId?: string } {
  const get = (name: string) => cert.subject.match(new RegExp(`^${name}=(.+)$`, 'm'))?.[1]
  return { passTypeId: get('UID'), teamId: get('OU') }
}

// ── DER ──────────────────────────────────────────────────────────────────
function der(tag: number, ...parts: Buffer[]): Buffer {
  const body = Buffer.concat(parts)
  const len: number[] = []
  for (let n = body.length; n > 0; n >>= 8) len.unshift(n & 0xff)
  const head = body.length < 128 ? [tag, body.length] : [tag, 0x80 | len.length, ...len]
  return Buffer.concat([Buffer.from(head), body])
}
function read(buf: Buffer, at: number): { tag: number; start: number; end: number } {
  let len = buf[at + 1]
  let start = at + 2
  if (len & 0x80) {
    const n = len & 0x7f
    len = 0
    for (let i = 0; i < n; i++) len = len * 256 + buf[start + i]
    start += n
  }
  return { tag: buf[at], start, end: start + len }
}
function issuerAndSerial(cert: X509Certificate): Buffer {
  const raw = cert.raw
  let at = read(raw, read(raw, 0).start).start // inside TBSCertificate
  if (raw[at] === 0xa0) at = read(raw, at).end // version
  const serial = raw.subarray(at, read(raw, at).end)
  const algEnd = read(raw, read(raw, at).end).end
  const issuer = raw.subarray(algEnd, read(raw, algEnd).end)
  return der(0x30, issuer, serial)
}
const oid = (hex: string) => der(0x06, Buffer.from(hex, 'hex'))
const OID = {
  data: oid('2a864886f70d010701'),
  signedData: oid('2a864886f70d010702'),
  contentType: oid('2a864886f70d010903'),
  messageDigest: oid('2a864886f70d010904'),
  signingTime: oid('2a864886f70d010905'),
  sha256: oid('608648016503040201'),
  rsa: oid('2a864886f70d010101'),
}
const NULL = Buffer.from([0x05, 0x00])

export function signDetached(content: Buffer, { cert, key, wwdr }: PassSigner, now = new Date()): Buffer {
  const sha256 = der(0x30, OID.sha256, NULL)
  const attr = (type: Buffer, value: Buffer) => der(0x30, type, der(0x31, value))
  const utc = now.toISOString().replace(/[-:T]/g, '').slice(2, 14) + 'Z'
  const attrs = Buffer.concat(
    [
      attr(OID.contentType, OID.data),
      attr(OID.signingTime, der(0x17, Buffer.from(utc))),
      attr(OID.messageDigest, der(0x04, createHash('sha256').update(content).digest())),
    ].sort(Buffer.compare),
  )
  // Signed as a SET (0x31), embedded as [0] IMPLICIT (0xa0).
  const signature = createSign('sha256').update(der(0x31, attrs)).sign(key)
  const signerInfo = der(
    0x30,
    der(0x02, Buffer.from([1])),
    issuerAndSerial(cert),
    sha256,
    der(0xa0, attrs),
    der(0x30, OID.rsa, NULL),
    der(0x04, signature),
  )
  const signedData = der(
    0x30,
    der(0x02, Buffer.from([1])),
    der(0x31, sha256),
    der(0x30, OID.data),
    der(0xa0, cert.raw, wwdr.raw),
    der(0x31, signerInfo),
  )
  return der(0x30, OID.signedData, der(0xa0, signedData))
}

// ── ZIP (stored, no compression) ─────────────────────────────────────────
const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
function crc32(b: Buffer): number {
  let c = 0xffffffff
  for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function zip(files: [string, Buffer][]): Buffer {
  const local: Buffer[] = []
  const central: Buffer[] = []
  let offset = 0
  for (const [name, data] of files) {
    const n = Buffer.from(name, 'utf8')
    const meta = Buffer.alloc(26)
    meta.writeUInt16LE(20, 0)
    meta.writeUInt16LE(0x0800, 2) // UTF-8 names
    meta.writeUInt16LE(0x21, 8) // 1980-01-01
    meta.writeUInt32LE(crc32(data), 10)
    meta.writeUInt32LE(data.length, 14)
    meta.writeUInt32LE(data.length, 18)
    meta.writeUInt16LE(n.length, 22)
    const head = Buffer.concat([Buffer.from('504b0304', 'hex'), meta, n, data])
    const tail = Buffer.alloc(14)
    tail.writeUInt32LE(offset, 10)
    central.push(Buffer.concat([Buffer.from('504b01021400', 'hex'), meta, tail, n]))
    local.push(head)
    offset += head.length
  }
  const dir = Buffer.concat(central)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(files.length, 8)
  end.writeUInt16LE(files.length, 10)
  end.writeUInt32LE(dir.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...local, dir, end])
}

export function buildPkpass(files: Record<string, Buffer>, signer: PassSigner): Buffer {
  const manifest = Buffer.from(
    JSON.stringify(
      Object.fromEntries(Object.entries(files).map(([n, b]) => [n, createHash('sha1').update(b).digest('hex')])),
    ),
  )
  return zip([
    ...Object.entries(files),
    ['manifest.json', manifest],
    ['signature', signDetached(manifest, signer)],
  ])
}
