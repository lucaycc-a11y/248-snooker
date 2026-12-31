import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// --- mocks ---------------------------------------------------------------
const gate = { enabled: true }
let host: string | null = 'space8.com.hk'

vi.mock('next/headers', () => ({
  headers: () => ({ get: (name: string) => (name.toLowerCase() === 'host' ? host : null) }),
}))
vi.mock('next/cache', () => ({ unstable_noStore: () => undefined }))
vi.mock('@/lib/gate/config', () => ({
  getSiteGate: async () => ({
    config: { enabled: gate.enabled, passwordHash: null, passwordSalt: null, passwordVersion: 1 },
    whitelist: [],
  }),
}))
vi.mock('@/lib/data/getBlog', () => ({ getBlogPosts: async () => [] }))
vi.mock('@/lib/help/content-loader', () => ({
  getHelpContent: async () => ({
    topics_data: {
      booking: {
        articles: [
          { id: 'how-to-book', published: true },
          { id: 'draft', published: false },
          { id: 'gated', published: true, gate: 'points' },
        ],
      },
    },
  }),
}))

import robots from '@/app/robots'
import { buildSitemapEntries, renderSitemapXml, STATIC_PAGES } from '@/lib/seo/sitemap'
import { indexingMeta } from '@/lib/env/app-env'
import { buildSportsClubJsonLd } from '@/lib/seo/jsonLd'
import { IMAGE_MANIFEST } from '@/lib/seo/imageManifest'
import { isProductionHost, hreflangLanguages, pageAlternates } from '@/lib/seo/site'

type Rule = { userAgent?: string | string[]; allow?: string | string[]; disallow?: string | string[] }
function rulesOf(r: Awaited<ReturnType<typeof robots>>): Rule[] {
  return Array.isArray(r.rules) ? r.rules : [r.rules]
}
function isDisallowAll(r: Awaited<ReturnType<typeof robots>>): boolean {
  const rules = rulesOf(r)
  return rules.length === 1 && rules[0].userAgent === '*' && rules[0].disallow === '/' && !r.sitemap
}

beforeEach(() => {
  gate.enabled = true
  host = 'space8.com.hk'
  // Indexing is decided by NEXT_PUBLIC_APP_ENV (lib/env/app-env.ts), not by the Host header.
  vi.stubEnv('NEXT_PUBLIC_APP_ENV', 'production')
})
afterEach(() => {
  vi.unstubAllEnvs()
})

describe('robots.txt', () => {
  it('gate on → Disallow all, no sitemap', async () => {
    expect(isDisallowAll(await robots())).toBe(true)
  })

  it('gate off on space8.com.hk → Allow / with sitemap, private paths disallowed', async () => {
    gate.enabled = false
    const r = await robots()
    expect(isDisallowAll(r)).toBe(false)
    expect(r.sitemap).toBe('https://space8.com.hk/sitemap.xml')
    const star = rulesOf(r).find((x) => x.userAgent === '*')
    expect(star?.allow).toBe('/')
    for (const p of ['/member', '/login', '/admin', '/auth', '/api']) {
      expect(star?.disallow).toContain(p + '$')
      expect(star?.disallow).toContain(`${p}/`)
    }
    expect(star?.disallow).not.toContain('/member')
    // noindex pages must stay crawlable so the noindex is seen
    expect(star?.disallow).not.toContain('/coming-soon')
  })

  it('gate off on www.space8.com.hk → treated as production', async () => {
    gate.enabled = false
    host = 'www.space8.com.hk'
    expect(isDisallowAll(await robots())).toBe(false)
  })

  it.each(['uat', 'development', 'typo'])('gate off, NEXT_PUBLIC_APP_ENV=%s → Disallow all', async (env) => {
    gate.enabled = false
    vi.stubEnv('NEXT_PUBLIC_APP_ENV', env)
    expect(isDisallowAll(await robots())).toBe(true)
  })

  it('gate off, NEXT_PUBLIC_APP_ENV unset → Disallow all (fail closed)', async () => {
    gate.enabled = false
    vi.stubEnv('NEXT_PUBLIC_APP_ENV', '')
    expect(isDisallowAll(await robots())).toBe(true)
  })
})

describe('sitemap.xml', () => {
  it('gate on → empty', async () => {
    expect(await buildSitemapEntries()).toEqual([])
    expect(renderSitemapXml([])).not.toContain('<url>')
  })

  it('gate off → every public page incl. /faq, manifest images; no help-center, credits or private paths', async () => {
    gate.enabled = false
    const entries = await buildSitemapEntries()
    const urls = entries.map((e) => e.url)
    for (const [path] of STATIC_PAGES) {
      expect(urls).toContain(path === '/' ? 'https://space8.com.hk' : `https://space8.com.hk${path}`)
    }
    for (const prefix of ['', '/zh-CN', '/en']) {
      for (const path of ['/spacepilot', '/blog', '/blog/space-pilot-guide', '/blog/learn-01-beginner-guide']) {
        expect(urls).toContain('https://space8.com.hk' + prefix + path)
      }
    }
    expect(urls.some(url => url.includes('/blog/preview/'))).toBe(false)
    expect(urls).toContain('https://space8.com.hk/faq')
    expect(urls.some((u) => /\/(help-center|credits)(\/|$)/.test(u))).toBe(false)
    expect(urls.some((u) => /\/(member|login|admin|auth)(\/|$)/.test(u))).toBe(false)

    const xml = renderSitemapXml(entries)
    expect(xml).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"')
    const imageLocs = [...xml.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map((m) => m[1])
    // every manifest photo is referenced by at least one page entry, URL-encoded
    for (const img of IMAGE_MANIFEST) {
      expect(imageLocs).toContain(`https://space8.com.hk${encodeURI(img.src)}`)
    }
    expect(imageLocs.every((u) => /^https:\/\/space8\.com\.hk\/[\x21-\x7e]+$/.test(u))).toBe(true)
    // Every released language has its own canonical sitemap entries.
    expect(xml).toMatch(/hreflang="zh-CN"/)
    expect(xml).toMatch(/hreflang="en"/)
    expect(xml).not.toMatch(/hreflang="ja"/)
    expect(urls).toContain('https://space8.com.hk/en/faq')
    expect(urls).toContain('https://space8.com.hk/zh-CN/faq')
  })
})

describe('multilingual release sitemap', () => {
  it('includes a separate loc and reciprocal hreflang for every released language', async () => {
    gate.enabled = false
    const locales = ['zh-HK', 'zh-CN', 'en'] as const
    const entries = await buildSitemapEntries(locales)
    for (const [path] of STATIC_PAGES) {
      const alternatives = hreflangLanguages(path, locales)
      for (const locale of locales) {
        const entry = entries.find((e) => e.url === alternatives[locale])
        expect(entry?.languages).toEqual(alternatives)
        expect(renderSitemapXml(entries)).toContain(`<loc>${alternatives[locale]}</loc>`)
      }
    }
    expect(new Set(entries.map((e) => e.url)).size).toBe(entries.length)
  })
})

describe('lib/seo/site', () => {
  it('isProductionHost', () => {
    expect(isProductionHost('space8.com.hk')).toBe(true)
    expect(isProductionHost('SPACE8.com.hk:443')).toBe(true)
    expect(isProductionHost('www.space8.com.hk')).toBe(true)
    expect(isProductionHost('uat.space8.com.hk')).toBe(false)
    expect(isProductionHost('space8.com.hk.evil.com')).toBe(false)
  })

  it('hreflang only advertises enabled locales + x-default', () => {
    expect(pageAlternates('en', '/venue').canonical).toBe('https://space8.com.hk/en/venue')
    expect(hreflangLanguages('/venue')).toEqual({
      'zh-HK': 'https://space8.com.hk/venue',
      'zh-CN': 'https://space8.com.hk/zh-CN/venue',
      en: 'https://space8.com.hk/en/venue',
      'x-default': 'https://space8.com.hk/venue',
    })
    expect(pageAlternates('zh-HK', '/')).toEqual({
      canonical: 'https://space8.com.hk',
      languages: {
        'zh-HK': 'https://space8.com.hk',
        'zh-CN': 'https://space8.com.hk/zh-CN',
        en: 'https://space8.com.hk/en',
        'x-default': 'https://space8.com.hk',
      },
    })
  })
})


describe('Public multilingual SEO', () => {
  it('makes released locales indexable on production', () => {
    expect(indexingMeta('zh-HK')).toEqual({ index: true, follow: true })
    expect(indexingMeta('en')).toEqual({ index: true, follow: true })
    expect(indexingMeta('zh-CN')).toEqual({ index: true, follow: true })
    expect(indexingMeta('ja')).toEqual({ index: false, follow: false })
  })

  it('uses a single English URL prefix and English venue description', () => {
    const schema = buildSportsClubJsonLd('en', '/')
    expect(schema.url).toBe('https://space8.com.hk/en')
    expect(schema.description).toContain('Chinese eight-ball')
    expect(schema.areaServed.map((area) => area.name)).toEqual(['Hong Kong', 'Kowloon'])
  })
})
