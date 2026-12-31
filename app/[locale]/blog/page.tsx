import { indexingMeta } from '@/lib/env/app-env'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Nav from '@/components/layout/Nav'
import Footer from '@/components/layout/Footer'
import GuidesIndex from '@/components/guides/GuidesIndex'
import GuideLangSwitch from '@/components/guides/GuideLangSwitch'
import { PilotGuideCta } from '@/components/guides/pilot-guide-cta'
import { assertGuidesAccess } from '@/lib/guides/access'
import { guidesPublic } from '@/lib/guides/config'
import { getGuideIndex, localeKey, toCard } from '@/lib/guides/data'
import { buildGuidesIndexGraph } from '@/lib/guides/structuredData'
import { pageAlternates } from '@/lib/seo/site'
import { safeJsonLd } from '@/lib/seo/jsonLd'

// Admin-only until GUIDES_PUBLIC (lib/guides/config.ts) is switched on; the gate runs on the server.
export const dynamic = 'force-dynamic'

const START_HERE = ['learn-01-beginner-guide', 'learn-03-chinese-8-ball-rules', 'skills-02-position-play', 'life-01-group-games']
const POPULAR: Record<string, string[]> = {
  'zh-HK': ['中八', '開球', '走位', '黑 8', '團建', '戰績'],
  'zh-CN': ['中八', '开球', '走位', '黑 8', '团建', '战绩'],
  en: ['8 ball pool', 'break', 'position', 'black 8', 'team building', 'records'],
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'guides' })
  const alt = pageAlternates(locale, '/blog')
  return {
    title: t('meta_title'),
    description: t('meta_description'),
    alternates: alt,
    openGraph: {
      title: t('meta_title'),
      description: t('meta_description'),
      url: alt.canonical,
      siteName: 'SPACE8',
      type: 'website',
    },
    robots: guidesPublic() ? indexingMeta(locale) : { index: false, follow: false },
  }
}

export default async function GuidesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  await assertGuidesAccess()
  const t = await getTranslations({ locale, namespace: 'guides' })
  const index = getGuideIndex()
  const k = localeKey(locale)
  const cards = index.map((g) => toCard(g, locale))
  const jsonLd = buildGuidesIndexGraph(index, k, locale)

  return (
    <main className="relative bg-black">
      <Nav />
      <script type="application/ld+json">{safeJsonLd(jsonLd)}</script>
      <header className="mx-auto w-full max-w-[1100px] px-5 pb-6 pt-32 md:px-8 md:pt-40">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs tracking-[0.2em] text-[#9be24a]" style={{ fontFamily: "'Good Times', sans-serif" }}>{t('eyebrow')}</p>
          <GuideLangSwitch />
        </div>
        <h1 className="mt-4 text-4xl font-black leading-tight text-white md:text-6xl">{t('title')}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/65 md:text-lg">{t('subtitle')}</p>
      </header>
      <section className="mx-auto w-full max-w-[1100px] px-5 pb-10 md:px-8">
        <PilotGuideCta />
      </section>
      <Suspense fallback={null}>
        <GuidesIndex cards={cards} startHere={START_HERE} popular={POPULAR[locale] ?? POPULAR.en} />
      </Suspense>
      <Footer />
    </main>
  )
}
