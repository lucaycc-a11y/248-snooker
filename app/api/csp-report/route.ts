import { NextResponse } from 'next/server'
import { rateLimit, clientIp } from '@/lib/rate-limit'
import { CSP_REPORT_MAX_BYTES, parseCspReport } from '@/lib/security/csp-report'

// Receives Content-Security-Policy-Report-Only violations (see
// lib/security/headers.js). Unauthenticated by nature, so: small body cap,
// per-IP rate limit, sanitised logging only, and a 204 for every outcome so
// the endpoint tells a caller nothing.
export const dynamic = 'force-dynamic'

const ACCEPTED_TYPES = ['application/csp-report', 'application/reports+json', 'application/json']
const noContent = () => new NextResponse(null, { status: 204 })

export async function POST(req: Request) {
  const type = (req.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
  if (!ACCEPTED_TYPES.includes(type)) return new NextResponse(null, { status: 415 })

  const declared = Number(req.headers.get('content-length') ?? '0')
  if (declared > CSP_REPORT_MAX_BYTES) return new NextResponse(null, { status: 413 })

  if (!(await rateLimit('csp_report', `ip:${clientIp(req)}`, 30, 60))) return noContent()

  let text: string
  try {
    text = await req.text()
  } catch {
    return noContent()
  }
  // content-length can be absent (chunked) or wrong; check the real size too.
  if (text.length > CSP_REPORT_MAX_BYTES) return new NextResponse(null, { status: 413 })

  let payload: unknown
  try {
    payload = JSON.parse(text)
  } catch {
    return noContent()
  }

  const violations = parseCspReport(payload)
  if (violations) {
    for (const v of violations) console.warn('[csp-report]', JSON.stringify(v))
  }
  return noContent()
}
