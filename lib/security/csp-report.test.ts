import { describe, expect, it } from 'vitest'
import { originOnly, parseCspReport, pathOnly } from './csp-report'

describe('parseCspReport', () => {
  it('parses a legacy application/csp-report body and strips query strings', () => {
    const out = parseCspReport({
      'csp-report': {
        'document-uri': 'https://space8.com.hk/reset-password?token=SECRET123',
        'violated-directive': 'script-src-elem',
        'effective-directive': 'script-src-elem',
        'blocked-uri': 'https://evil.example/x.js?k=SECRET456',
        'line-number': 12,
      },
    })
    expect(out).toEqual([
      { directive: 'script-src-elem', blocked: 'https://evil.example', page: '/reset-password', disposition: 'report', sourceFile: '', line: 12 },
    ])
    expect(JSON.stringify(out)).not.toContain('SECRET')
  })

  it('parses Reporting API batches, ignores other report types, caps item count', () => {
    const item = { type: 'csp-violation', body: { documentURL: 'https://space8.com.hk/book', effectiveDirective: 'frame-src', blockedURL: 'https://pay.example/a', disposition: 'report' } }
    const out = parseCspReport([{ type: 'deprecation', body: {} }, ...Array.from({ length: 20 }, () => item)])
    expect(out).toHaveLength(9) // first 10 items, one is not a CSP report
    expect(out?.[0]).toMatchObject({ directive: 'frame-src', blocked: 'https://pay.example', page: '/book' })
  })

  it('rejects non-report payloads', () => {
    expect(parseCspReport({ hello: 'world' })).toBeNull()
    expect(parseCspReport([])).toBeNull()
    expect(parseCspReport('x')).toBeNull()
  })

  it('keeps CSP keywords and hides data/blob contents', () => {
    expect(originOnly('inline')).toBe('inline')
    expect(originOnly('data:image/png;base64,AAAA')).toBe('data:')
    expect(originOnly('not a url ###')).toBe('invalid')
    expect(pathOnly('https://space8.com.hk/member?x=1#y')).toBe('/member')
  })
})
