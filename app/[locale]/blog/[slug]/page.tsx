import { indexingMeta } from '@/lib/env/app-env'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Nav from '@/components/layout/Nav'
import Footer from '@/components/layout/Footer'
import { Link } from '@/i18n/navigation'
import GuideWidgets from '@/components/guides/GuideWidgets'
import GuideLangSwitch from '@/components/guides/GuideLangSwitch'
import GuideCta from '@/components/guides/GuideCta'
import RelatedGuides from '@/components/guides/RelatedGuides'
import { assertGuidesAccess } from '@/lib/guides/access'
import { guidesPublic } from '@/lib/guides/config'
import { getGuide, localeKey } from '@/lib/guides/data'
import { buildGuideGraph } from '@/lib/guides/structuredData'
import { pageAlternates, SITE_URL } from '@/lib/seo/site'
import { safeJsonLd } from '@/lib/seo/jsonLd'

// Admin-only until GUIDES_PUBLIC (lib/guides/config.ts) is switched on; the gate runs on the server.
export const dynamic = 'force-dynamic'

const FONTS =
  'https://fonts.googleapis.com/css2?family=Michroma&family=Noto+Sans+TC:wght@400;500;700;900&family=Noto+Sans+SC:wght@400;500;700;900&display=swap'
const OG_LOCALE: Record<string, string> = { 'zh-HK': 'zh_HK', 'zh-CN': 'zh_CN', en: 'en_US' }

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params
  const g = await getGuide(slug)
  if (!g) return { title: '404 | SPACE8', robots: { index: false, follow: false } }
  const c = g.locales[localeKey(locale)]
  const title = `${c.title}｜SPACE8`
  const alt = pageAlternates(locale, `/blog/${slug}`)
  const image = g.hero ? `${SITE_URL}${g.hero.src}` : undefined
  return {
    title,
    description: c.description,
    keywords: g.keywords,
    authors: [{ name: 'SPACE8', url: SITE_URL }],
    alternates: alt,
    openGraph: {
      title,
      description: c.description,
      url: alt.canonical,
      siteName: 'SPACE8',
      locale: OG_LOCALE[locale] ?? 'en_US',
      type: 'article',
      publishedTime: g.datePublished,
      modifiedTime: g.dateModified,
      section: g.group,
      tags: g.keywords,
      images: image && g.hero ? [{ url: image, width: g.hero.w, height: g.hero.h, alt: g.hero.alt || c.title }] : undefined,
    },
    twitter: { card: 'summary_large_image', title, description: c.description, images: image ? [image] : undefined },
    robots: guidesPublic() ? { ...indexingMeta(locale), 'max-image-preview': 'large', 'max-snippet': -1 } : { index: false, follow: false },
  }
}

export default async function GuidePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  await assertGuidesAccess()
  const g = await getGuide(slug)
  if (!g) notFound()
  const k = localeKey(locale)
  const c = g.locales[k]
  const t = await getTranslations({ locale, namespace: 'guides' })
  const jsonLd = buildGuideGraph(g, k, locale)
  const cssProps = { precedence: 'default' }

  return (
    <main className="relative bg-black">
      <Nav />
      <script type="application/ld+json">{safeJsonLd(jsonLd)}</script>
      <link rel="stylesheet" href={FONTS} {...cssProps} />
      <link rel="stylesheet" href={`/blog-assets/css/${g.css}.css`} {...cssProps} />
      <div className="mx-auto flex w-full max-w-[1100px] flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-24 md:px-8 md:pt-28">
        <nav aria-label="breadcrumb" className="text-sm text-white/55">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-white">{t('breadcrumb_home')}</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/blog" className="hover:text-white">{t('breadcrumb_guides')}</Link></li>
          </ol>
        </nav>
        <GuideLangSwitch />
      </div>
      <div className="guide-root" lang={c.lang}>
        <div dangerouslySetInnerHTML={{ __html: c.heroHtml }} />
        <div dangerouslySetInnerHTML={{ __html: c.bodyHtml }} />
      </div>
      <GuideWidgets />
      <GuideCta cta={c.cta} locale={locale} />
      <RelatedGuides slug={slug} locale={locale} />
      <Footer />
    </main>
  )
}
