import { getSiteGate } from '@/lib/gate/config'
import { ENABLED_LOCALES } from '@/i18n/enabled-locales'
import { absoluteUrl, hreflangLanguages, SITE_URL } from '@/lib/seo/site'
import { imagesForPage } from '@/lib/seo/imageManifest'
import { SPACEPILOT_PUBLIC } from '@/lib/seo/spacepilot'
import { DEMO_ON_SPACE_PILOT, demoPublic } from '@/lib/feature/demo-release'
import { GUIDES_PUBLIC } from '@/lib/guides/config'
import { PILOT_GUIDE_PATH, PILOT_GUIDE_LOCALES } from '@/lib/guides/pilot-guide'
import { getGuideIndex } from '@/lib/guides/data'

// Built by hand instead of app/sitemap.ts: Next 14.2's MetadataRoute.Sitemap
// serializer has no image support (an `images` field is silently dropped),
// and Google Images discovery needs <image:image> entries.

type ChangeFrequency = 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'

export type SitemapEntry = {
  url: string
  /** Omit for static pages: a lastmod equal to the render time is a lying
   *  timestamp Google explicitly warns against. Blog posts carry their real
   *  published_at. */
  lastModified?: Date
  changeFrequency: ChangeFrequency
  priority: number
  languages?: Record<string, string>
  images?: string[]
}

// Absolute, percent-encoded image URL (filenames contain Chinese characters).
export function imageUrl(src: string): string {
  return `${SITE_URL}${encodeURI(src)}`
}

function staticEntries(path: string, changeFrequency: ChangeFrequency, priority: number, locales: readonly string[]): SitemapEntry[] {
  const images = imagesForPage(path).map((img) => imageUrl(img.src))
  return locales.map((locale) => ({
    url: absoluteUrl(locale, path),
    changeFrequency,
    priority,
    languages: hreflangLanguages(path, locales),
    ...(images.length > 0 && { images }),
  }))
}

// Public, indexable pages. /help-center redirects to /faq, /credits redirects to /.
// /login, /member, /admin, /auth and booking steps are private and never listed.
export const STATIC_PAGES: Array<[path: string, freq: ChangeFrequency, priority: number]> = [
  ['/', 'weekly', 1],
  ['/book', 'daily', 0.9],
  ['/venue', 'monthly', 0.8],
  ['/membership', 'monthly', 0.7],
  ['/about', 'monthly', 0.7],
  ['/faq', 'monthly', 0.6],
  ['/legal', 'yearly', 0.3],
  ['/privacy', 'yearly', 0.3],
]

// Blog (the former Guides section): one URL per enabled locale; each guide exists in every locale with the same slug,
// so hreflang alternates are safe here (unlike per-locale blog rows).
function guideEntries(locales: readonly string[]): SitemapEntry[] {
  const list: SitemapEntry[] = staticEntries('/blog', 'weekly', 0.7, locales)
  list.push(...staticEntries(PILOT_GUIDE_PATH, 'monthly', 0.7, locales.filter(locale => PILOT_GUIDE_LOCALES.includes(locale))))
  for (const g of getGuideIndex()) {
    const path = `/blog/${g.slug}`
    list.push(...locales.map((locale): SitemapEntry => ({
      url: absoluteUrl(locale, path),
      lastModified: new Date(g.dateModified),
      changeFrequency: 'monthly',
      priority: 0.6,
      languages: hreflangLanguages(path, locales),
      ...(g.hero && { images: [imageUrl(g.hero.src)] }),
    })))
  }
  return list
}

export async function buildSitemapEntries(locales: readonly string[] = ENABLED_LOCALES): Promise<SitemapEntry[]> {
  // While the pre-launch gate is on every page redirects to /coming-soon, so
  // nothing is advertised.
  const { config } = await getSiteGate()
  if (config.enabled) return []

  return [
    ...STATIC_PAGES.flatMap(([path, freq, priority]) => staticEntries(path, freq, priority, locales)),
    ...(SPACEPILOT_PUBLIC ? staticEntries('/spacepilot', 'monthly', 0.8, locales) : []),
    ...(DEMO_ON_SPACE_PILOT && SPACEPILOT_PUBLIC && demoPublic() ? staticEntries('/spacepilot/scoreboard', 'monthly', 0.7, locales) : []),
    ...(GUIDES_PUBLIC ? guideEntries(locales) : []),
  ]
}

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function renderSitemapXml(entries: SitemapEntry[]): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  ]
  for (const e of entries) {
    lines.push('<url>', `<loc>${xmlEscape(e.url)}</loc>`)
    for (const [lang, href] of Object.entries(e.languages ?? {})) {
      lines.push(`<xhtml:link rel="alternate" hreflang="${xmlEscape(lang)}" href="${xmlEscape(href)}" />`)
    }
    if (e.lastModified) lines.push(`<lastmod>${e.lastModified.toISOString()}</lastmod>`)
    lines.push(
      `<changefreq>${e.changeFrequency}</changefreq>`,
      `<priority>${e.priority}</priority>`,
    )
    for (const img of e.images ?? []) {
      lines.push(`<image:image><image:loc>${xmlEscape(img)}</image:loc></image:image>`)
    }
    lines.push('</url>')
  }
  lines.push('</urlset>', '')
  return lines.join('\n')
}
