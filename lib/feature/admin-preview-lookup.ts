// UI hints only. The server must still authorize every protected page/action.
// Cache one verified user's preview status briefly and share an in-flight
// request across Nav, Footer and other widgets. Guests never call the API.
export function createAdminPreviewLookup(
  request: () => Promise<boolean>,
  now: () => number = Date.now,
) {
  const ttl = 60_000
  let currentUser: string | null = null
  let generation = 0
  let cached: { value: boolean; until: number } | null = null
  let inflight: Promise<boolean> | null = null

  return function lookup(userId: string | null): Promise<boolean> {
    if (userId !== currentUser) {
      currentUser = userId
      generation++
      cached = null
      inflight = null
    }
    if (!userId) return Promise.resolve(false)
    if (cached && cached.until > now()) return Promise.resolve(cached.value)
    if (inflight) return inflight

    const version = generation
    inflight = Promise.resolve().then(request)
      .then(value => {
        if (version !== generation) return false
        cached = { value, until: now() + ttl }
        return value
      })
      .catch(() => false)
      .finally(() => {
        if (version === generation) inflight = null
      })
    return inflight
  }
}
