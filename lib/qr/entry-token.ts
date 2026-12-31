import crypto from 'node:crypto'

// Rotating door-entry token: S8T1.<payload>.<sig>
//
// payload = base64url(JSON { b: booking_id, u: user_id, iat, exp, n: nonce })
// sig     = HMAC-SHA256(QR_SECRET, "S8T1." + payload), base64url
//
// Short lifetime (default 60 s) means a screenshot is useless soon after it is
// taken, and the nonce is consumed on first use at the door (see
// app/api/door/validate-qr), so the same token cannot open the door twice.
// Legacy static codes (SPACE8-XXXXX-X / member_code) remain accepted until the
// member card has switched to this format; see docs/security/README.md.

export const ENTRY_TOKEN_PREFIX = 'S8T1.'
export const ENTRY_TOKEN_TTL_SECONDS = 60
// Allow a little clock drift between issuing and scanning.
const CLOCK_SKEW_SECONDS = 10

export type EntryTokenClaims = { b: string; u: string; iat: number; exp: number; n: string }

function secret(): string | null {
  const s = process.env.QR_SECRET
  return s && s.length >= 32 ? s : null
}

function mac(key: string, input: string): string {
  return crypto.createHmac('sha256', key).update(input).digest('base64url')
}

export function signEntryToken(
  bookingId: string,
  userId: string,
  nowSeconds = Math.floor(Date.now() / 1000),
  ttlSeconds = ENTRY_TOKEN_TTL_SECONDS,
): string {
  const key = secret()
  if (!key) throw new Error('QR_SECRET is not set (min 32 chars)')
  const claims: EntryTokenClaims = {
    b: bookingId,
    u: userId,
    iat: nowSeconds,
    exp: nowSeconds + ttlSeconds,
    n: crypto.randomBytes(12).toString('base64url'),
  }
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url')
  return `${ENTRY_TOKEN_PREFIX}${payload}.${mac(key, ENTRY_TOKEN_PREFIX + payload)}`
}

export type EntryTokenResult =
  | { ok: true; claims: EntryTokenClaims }
  | { ok: false; reason: 'not_configured' | 'malformed' | 'bad_signature' | 'expired' | 'not_yet_valid' }

export function verifyEntryToken(token: string, nowSeconds = Math.floor(Date.now() / 1000)): EntryTokenResult {
  const key = secret()
  if (!key) return { ok: false, reason: 'not_configured' }
  if (typeof token !== 'string' || !token.startsWith(ENTRY_TOKEN_PREFIX) || token.length > 512) {
    return { ok: false, reason: 'malformed' }
  }
  const rest = token.slice(ENTRY_TOKEN_PREFIX.length)
  const dot = rest.indexOf('.')
  if (dot <= 0 || rest.indexOf('.', dot + 1) !== -1) return { ok: false, reason: 'malformed' }
  const payload = rest.slice(0, dot)
  const sig = rest.slice(dot + 1)

  const expected = Buffer.from(mac(key, ENTRY_TOKEN_PREFIX + payload))
  const given = Buffer.from(sig)
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
    return { ok: false, reason: 'bad_signature' }
  }

  let claims: unknown
  try {
    claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
  } catch {
    return { ok: false, reason: 'malformed' }
  }
  if (
    typeof claims !== 'object' || claims === null ||
    typeof (claims as EntryTokenClaims).b !== 'string' ||
    typeof (claims as EntryTokenClaims).u !== 'string' ||
    typeof (claims as EntryTokenClaims).n !== 'string' ||
    !Number.isInteger((claims as EntryTokenClaims).iat) ||
    !Number.isInteger((claims as EntryTokenClaims).exp)
  ) {
    return { ok: false, reason: 'malformed' }
  }
  const c = claims as EntryTokenClaims
  if (c.exp + CLOCK_SKEW_SECONDS < nowSeconds) return { ok: false, reason: 'expired' }
  if (c.iat - CLOCK_SKEW_SECONDS > nowSeconds) return { ok: false, reason: 'not_yet_valid' }
  return { ok: true, claims: c }
}
