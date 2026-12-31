// Parsing for CSP violation reports (legacy `application/csp-report` and the
// Reporting API `application/reports+json`). Output is safe to log: URLs are
// cut down to origin (blocked resource) or path (our own page), so query
// strings such as password-reset tokens or Stripe client secrets never reach logs.

export const CSP_REPORT_MAX_BYTES = 8 * 1024
export const CSP_REPORT_MAX_ITEMS = 10

export type SafeCspViolation = {
  directive: string
  blocked: string
  page: string
  disposition: string
  sourceFile: string
  line: number | null
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function str(v: unknown, max = 120): string {
  return typeof v === 'string' ? v.slice(0, max) : ''
}

/** Keep only the origin of a URL; keywords like 'inline' / 'eval' pass through. */
export function originOnly(raw: unknown): string {
  const s = str(raw, 2048)
  if (!s) return ''
  if (/^[a-z-]+$/i.test(s)) return s.slice(0, 40)
  try {
    const u = new URL(s)
    if (u.protocol === 'data:' || u.protocol === 'blob:') return u.protocol
    return u.origin
  } catch {
    return 'invalid'
  }
}

/** Keep only the path of one of our own pages (no query, no fragment). */
export function pathOnly(raw: unknown): string {
  const s = str(raw, 2048)
  if (!s) return ''
  try {
    return new URL(s).pathname.slice(0, 200)
  } catch {
    return 'invalid'
  }
}

function fromBody(body: Record<string, unknown>): SafeCspViolation {
  const pick = (a: string, b: string) => body[a] ?? body[b]
  const line = pick('lineNumber', 'line-number')
  return {
    directive: str(pick('effectiveDirective', 'effective-directive') ?? pick('violatedDirective', 'violated-directive'), 60),
    blocked: originOnly(pick('blockedURL', 'blocked-uri')),
    page: pathOnly(pick('documentURL', 'document-uri')),
    disposition: str(body.disposition, 20) || 'report',
    sourceFile: originOnly(pick('sourceFile', 'source-file')),
    line: typeof line === 'number' && Number.isFinite(line) ? line : null,
  }
}

/** Returns sanitised violations, or null if the payload is not a CSP report. */
export function parseCspReport(payload: unknown): SafeCspViolation[] | null {
  if (isRecord(payload) && isRecord(payload['csp-report'])) {
    return [fromBody(payload['csp-report'])]
  }
  if (Array.isArray(payload)) {
    const out: SafeCspViolation[] = []
    for (const item of payload.slice(0, CSP_REPORT_MAX_ITEMS)) {
      if (isRecord(item) && item.type === 'csp-violation' && isRecord(item.body)) out.push(fromBody(item.body))
    }
    return out.length > 0 ? out : null
  }
  return null
}
