import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ENTRY_TOKEN_PREFIX, signEntryToken, verifyEntryToken } from './entry-token'

const SECRET = 'test-secret-that-is-at-least-32-characters-long'
const NOW = 1_800_000_000

describe('entry token', () => {
  const prev = process.env.QR_SECRET
  beforeEach(() => { process.env.QR_SECRET = SECRET })
  afterEach(() => { process.env.QR_SECRET = prev })

  it('round-trips booking and user and has a unique nonce', () => {
    const a = signEntryToken('booking-1', 'user-1', NOW)
    const b = signEntryToken('booking-1', 'user-1', NOW)
    expect(a.startsWith(ENTRY_TOKEN_PREFIX)).toBe(true)
    expect(a).not.toBe(b)
    const r = verifyEntryToken(a, NOW + 5)
    expect(r.ok && r.claims.b).toBe('booking-1')
    expect(r.ok && r.claims.u).toBe('user-1')
  })

  it('expires after the TTL (plus skew)', () => {
    const t = signEntryToken('b', 'u', NOW, 60)
    expect(verifyEntryToken(t, NOW + 70).ok).toBe(true)
    expect(verifyEntryToken(t, NOW + 71)).toEqual({ ok: false, reason: 'expired' })
  })

  it('rejects tampered payloads and signatures', () => {
    const t = signEntryToken('b', 'u', NOW)
    const [prefixAndPayload, sig] = [t.slice(0, t.lastIndexOf('.')), t.slice(t.lastIndexOf('.') + 1)]
    const forged = Buffer.from(JSON.stringify({ b: 'other', u: 'u', iat: NOW, exp: NOW + 9999, n: 'x' })).toString('base64url')
    expect(verifyEntryToken(`${ENTRY_TOKEN_PREFIX}${forged}.${sig}`, NOW).ok).toBe(false)
    expect(verifyEntryToken(`${prefixAndPayload}.${sig.slice(0, -2)}AA`, NOW).ok).toBe(false)
  })

  it('rejects tokens signed with another secret', () => {
    const t = signEntryToken('b', 'u', NOW)
    process.env.QR_SECRET = 'another-secret-that-is-also-32-characters-plus'
    expect(verifyEntryToken(t, NOW)).toEqual({ ok: false, reason: 'bad_signature' })
  })

  it('fails closed without a strong secret and on junk input', () => {
    process.env.QR_SECRET = 'short'
    expect(verifyEntryToken('S8T1.a.b', NOW)).toEqual({ ok: false, reason: 'not_configured' })
    expect(() => signEntryToken('b', 'u', NOW)).toThrow()
    process.env.QR_SECRET = SECRET
    expect(verifyEntryToken('SPACE8-ABCDE-F', NOW).ok).toBe(false)
    expect(verifyEntryToken('S8T1.only', NOW).ok).toBe(false)
    expect(verifyEntryToken('S8T1.a.b.c', NOW).ok).toBe(false)
  })
})
