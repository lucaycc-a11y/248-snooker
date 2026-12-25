import { indexingMeta } from '@/lib/env/app-env'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Nav from '@/components/layout/Nav'
import Footer from '@/components/layout/Footer'
import { PILOT_LABEL_KEYS, PILOT_PLAYER_KEYS, type PilotDemoLabels, type PilotPlayerText } from '@/components/pilot-demo/label-keys'
import { PilotPlayer } from '@/components/pilot-demo/pilot-player'
import { RoomFeatures } from '@/components/pilot-demo/room-features'
import { canSeeDemo } from '@/lib/feature/demo-access'
import { DEMO_ON_SPACE_PILOT, demoPublic } from '@/lib/feature/demo-release'
import { safeJsonLd } from '@/lib/seo/jsonLd'
import { pageAlternates } from '@/lib/seo/site'
import { SPACEPILOT_PUBLIC } from '@/lib/seo/spacepilot'

export const dynamic = 'force-dynamic'

const BASE = 'https://space8.com.hk'
const PATH = '/spacepilot/scoreboard'
const STEPS = [1, 2, 3] as const
const FAQ = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const
const RULES = [1, 2, 3, 4, 5] as const
const USES = [1, 2, 3, 4] as const
const SHARE_IMAGE = '/pilot-intro/scoreboard-share.jpg'

const KEYWORDS: Record<string, string[]> = {
  'zh-HK': ['網上桌球計分板', '桌球計分板', '免費桌球計分器', '中八計分', '桌球計分', '網上計分板', '手機桌球計分', '黑8計分', '搶局計分', '香港桌球', '新蒲崗桌球', '中八規則', '黑8規則', '桌球比賽計分', '電子計分板', '免下載計分器', '自助桌球室', 'SPACE8'],
  'zh-CN': ['在线台球计分板', '台球计分板', '免费台球计分器', '中八计分', '台球计分', '在线计分板', '手机台球计分', '黑8计分', '抢局计分', '香港台球', '中八规则', '黑8规则', '台球比赛计分', '电子计分板', '免下载计分器', '自助台球室', 'SPACE8'],
  en: ['online pool scoreboard', 'free pool scoreboard', '8-ball score keeper', 'billiards score counter', 'online scoreboard', 'pool score tracker', 'race to 5 scoreboard', 'Chinese eight-ball scoring', 'Hong Kong pool', '8-ball rules', 'pool match scorer', 'digital scoreboard', 'no download score keeper', 'billiards scoreboard app', 'SPACE8'],
}

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  // While admin-only, visitors must not see the scoreboard's title or description either.
  if (!DEMO_ON_SPACE_PILOT || !SPACEPILOT_PUBLIC || !(await canSeeDemo())) return { robots: { index: false, follow: false } }
  const t = await getTranslations({ locale, namespace: 'pilotBoard' })
  const title = t('meta_title')
  const description = t('meta_description')
  const url = `${BASE}${locale === 'zh-HK' ? '' : `/${locale}`}${PATH}`
  return {
    title,
    description,
    keywords: KEYWORDS[locale] ?? KEYWORDS['zh-HK'],
    alternates: pageAlternates(locale, PATH),
    openGraph: { title, description, url, siteName: 'Space8', type: 'website', images: [{ url: `${BASE}${SHARE_IMAGE}`, width: 1200, height: 630, alt: t('h1') }] },
    twitter: { card: 'summary_large_image', title, description, images: [`${BASE}${SHARE_IMAGE}`] },
    robots: SPACEPILOT_PUBLIC && demoPublic() ? indexingMeta(locale) : { index: false, follow: false },
  }
}

/** Search landing page for the free online pool scoreboard (the Space Pilot demo). */
export default async function ScoreboardPage({ params }: Params) {
  const { locale } = await params
  setRequestLocale(locale)
  if (!DEMO_ON_SPACE_PILOT || !SPACEPILOT_PUBLIC || !(await canSeeDemo())) notFound()

  const [t, demo, player] = await Promise.all([
    getTranslations({ locale, namespace: 'pilotBoard' }),
    getTranslations({ locale, namespace: 'pilot404' }),
    getTranslations({ locale, namespace: 'pilotTry' }),
  ])
  const labels = Object.fromEntries(PILOT_LABEL_KEYS.map((key) => [key, demo(key)])) as PilotDemoLabels
  const text = Object.fromEntries(PILOT_PLAYER_KEYS.map((key) => [key, player(key)])) as PilotPlayerText

  const prefix = locale === 'zh-HK' ? '' : `/${locale}`
  const url = `${BASE}${prefix}${PATH}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${url}#app`,
        name: t('h1'),
        description: t('meta_description'),
        url,
        applicationCategory: 'SportsApplication',
        operatingSystem: 'Web',
        browserRequirements: 'Requires JavaScript',
        inLanguage: locale,
        isAccessibleForFree: true,
        screenshot: `${BASE}${SHARE_IMAGE}`,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'HKD' },
        provider: { '@type': 'SportsActivityLocation', name: 'SPACE8', url: BASE },
      },
      {
        '@type': 'HowTo',
        '@id': `${url}#howto`,
        name: t('how_title'),
        inLanguage: locale,
        step: STEPS.map((n) => ({ '@type': 'HowToStep', position: n, name: t(`step${n}`), text: t(`step${n}_body`) })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: locale,
        mainEntity: FAQ.map((n) => ({ '@type': 'Question', name: t(`q${n}`), acceptedAnswer: { '@type': 'Answer', text: t(`a${n}`) } })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t('home'), item: `${BASE}${prefix}` },
          { '@type': 'ListItem', position: 2, name: 'Space Pilot', item: `${BASE}${prefix}/spacepilot` },
          { '@type': 'ListItem', position: 3, name: t('h1'), item: url },
        ],
      },
    ],
  }

  return (
    <main data-nav-theme="dark" className="relative overflow-x-clip bg-black text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <Nav />
      <div className="mx-auto max-w-[1120px] px-4 pb-24 pt-28 text-center">
        <h1 data-cms-key="pilotBoard.h1" className="text-balance text-3xl font-bold sm:text-5xl">{t('h1')}</h1>
        <p data-cms-key="pilotBoard.intro" className="mx-auto mt-4 max-w-2xl leading-relaxed text-white/65">{t('intro')}</p>
        <PilotPlayer labels={labels} text={text} className="mt-8" />

        <section aria-labelledby="how-heading" className="mt-20">
          <h2 id="how-heading" data-cms-key="pilotBoard.how_title" className="text-2xl font-bold sm:text-3xl">{t('how_title')}</h2>
          <ol className="mt-8 grid gap-4 text-left sm:grid-cols-3">
            {STEPS.map((n) => (
              <li key={n} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] font-bold text-black">{n}</span>
                <h3 data-cms-key={`pilotBoard.step${n}`} className="mt-4 text-lg font-bold">{t(`step${n}`)}</h3>
                <p data-cms-key={`pilotBoard.step${n}_body`} className="mt-2 text-sm leading-relaxed text-white/60">{t(`step${n}_body`)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="about-heading" className="mx-auto mt-20 max-w-3xl text-left">
          <h2 id="about-heading" data-cms-key="pilotBoard.about_title" className="text-2xl font-bold sm:text-3xl">{t('about_title')}</h2>
          <p data-cms-key="pilotBoard.about_body1" className="mt-5 leading-relaxed text-white/70">{t('about_body1')}</p>
          <p data-cms-key="pilotBoard.about_body2" className="mt-4 leading-relaxed text-white/70">{t('about_body2')}</p>
        </section>

        <section aria-labelledby="rules-heading" className="mx-auto mt-20 max-w-3xl text-left">
          <h2 id="rules-heading" data-cms-key="pilotBoard.rules_title" className="text-2xl font-bold sm:text-3xl">{t('rules_title')}</h2>
          <ul className="mt-5 list-disc space-y-3 pl-5 leading-relaxed text-white/70">
            {RULES.map((n) => (
              <li key={n} data-cms-key={`pilotBoard.rule${n}`}>{t(`rule${n}`)}</li>
            ))}
          </ul>
          <p data-cms-key="pilotBoard.rules_note" className="mt-4 text-sm text-white/45">{t('rules_note')}</p>
        </section>

        <section aria-labelledby="uses-heading" className="mt-20">
          <h2 id="uses-heading" data-cms-key="pilotBoard.uses_title" className="text-2xl font-bold sm:text-3xl">{t('uses_title')}</h2>
          <div className="mt-8 grid gap-4 text-left sm:grid-cols-2">
            {USES.map((n) => (
              <article key={n} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                <h3 data-cms-key={`pilotBoard.use${n}`} className="text-lg font-bold">{t(`use${n}`)}</h3>
                <p data-cms-key={`pilotBoard.use${n}_body`} className="mt-2 text-sm leading-relaxed text-white/60">{t(`use${n}_body`)}</p>
              </article>
            ))}
          </div>
        </section>

        <RoomFeatures locale={locale} />

        <section aria-labelledby="faq-heading" className="mx-auto mt-20 max-w-3xl text-left">
          <h2 id="faq-heading" data-cms-key="pilotBoard.faq_title" className="text-center text-2xl font-bold sm:text-3xl">{t('faq_title')}</h2>
          <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {FAQ.map((n) => (
              <details key={n} className="group py-4">
                <summary data-cms-key={`pilotBoard.q${n}`} className="cursor-pointer list-none text-base font-bold">{t(`q${n}`)}</summary>
                <p data-cms-key={`pilotBoard.a${n}`} className="mt-3 text-sm leading-relaxed text-white/65">{t(`a${n}`)}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </main>
  )
}
