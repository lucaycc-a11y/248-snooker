import { createHash, timingSafeEqual } from 'crypto'

/**
 * Constant-time string comparison for API keys, cron secrets and similar.
 * Both sides are hashed first so inputs of different length still take the
 * same time and never throw. Empty/missing values never match.
 */
export function safeEqual(a: unknown, b: unknown): boolean {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length === 0 || b.length === 0) return false
  const ha = createHash('sha256').update(a).digest()
  const hb = createHash('sha256').update(b).digest()
  return timingSafeEqual(ha, hb)
}
