import { getBlogPosts } from '@/lib/data/getBlog'
import { getSiteGate } from '@/lib/gate/config'
import { ENABLED_LOCALES } from '@/i18n/enabled-locales'
import { absoluteUrl, hreflangLanguages, SITE_URL } from '@/lib/seo/site'
import { imagesForPage } from '@/lib/seo/imageManifest'
import { SPACEPILOT_PUBLIC } from '@/lib/seo/spacepilot'
import { GUIDES_PUBLIC } from '@/lib/guides/config'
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

function staticEntry(path: string, changeFrequency: ChangeFrequency, priority: number): SitemapEntry {
  const images = imagesForPage(path).map((img) => imageUrl(img.src))
  return {
    url: absoluteUrl(ENABLED_LOCALES[0], path),
    changeFrequency,
    priority,
    languages: hreflangLanguages(path),
    ...(images.length > 0 && { images }),
  }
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
  ['/blog', 'weekly', 0.6],
  ['/legal', 'yearly', 0.3],
]

// Guides: one URL per enabled locale; each guide exists in every locale with the same slug,
// so hreflang alternates are safe here (unlike per-locale blog rows).
function guideEntries(): SitemapEntry[] {
  const list: SitemapEntry[] = [staticEntry('/guides', 'weekly', 0.7)]
  for (const g of getGuideIndex()) {
    const path = `/guides/${g.slug}`
    list.push({
      url: absoluteUrl(ENABLED_LOCALES[0], path),
      lastModified: new Date(g.dateModified),
      changeFrequency: 'monthly',
      priority: 0.6,
      languages: hreflangLanguages(path),
      ...(g.hero && { images: [imageUrl(g.hero.src)] }),
    })
  }
  return list
}

export async function buildSitemapEntries(): Promise<SitemapEntry[]> {
  // While the pre-launch gate is on every page redirects to /coming-soon, so
  // nothing is advertised.
  const { config } = await getSiteGate()
  if (config.enabled) return []

  const now = new Date()

  const postsByLocale = await Promise.all(ENABLED_LOCALES.map((locale) => getBlogPosts(locale)))
  const postEntries: SitemapEntry[] = postsByLocale.flatMap((posts, i) =>
    posts.map((post) => ({
      url: absoluteUrl(ENABLED_LOCALES[i], `/blog/${post.slug}`),
      lastModified: post.updated_at ? new Date(post.updated_at) : post.published_at ? new Date(post.published_at) : now,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
      // NOTE: no hreflang alternates here — blog posts are per-locale rows with
      // independent slugs (getBlogPosts filters by locale), so a slug in one
      // locale is not guaranteed to resolve under another locale's prefix.
      // Advertising cross-locale alternates could point at 404s.
      ...(post.cover_image_url?.startsWith('http') && { images: [post.cover_image_url] }),
    }))
  )

  return [
    ...STATIC_PAGES.map(([path, freq, priority]) => staticEntry(path, freq, priority)),
    ...(SPACEPILOT_PUBLIC ? [staticEntry('/spacepilot', 'monthly', 0.8)] : []),
    ...(GUIDES_PUBLIC ? guideEntries() : []),
    ...postEntries,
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
