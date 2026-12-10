import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { resolveLocaleFromCookie } from '@/lib/i18n/serverLocale'
import { EasterEgg404 } from './easter-egg-404'
import type { Pilot404Labels } from './pilot-404'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: '404 · SPACE8', robots: { index: false, follow: false } }

const LABEL_KEYS = [
  'scan', 'new_match', 'race_to', 'start', 'back', 'player_a', 'player_b', 'win', 'racks', 'game',
  'undo', 'end', 'match_log', 'won_rack', 'winner', 'beat', 'next_match', 'done', 'rename',
] as const

export default async function Pilot404TestPage() {
  const locale = await resolveLocaleFromCookie()
  const t = await getTranslations({ locale, namespace: 'pilot404' })
  const page = await getTranslations({ locale, namespace: '404' })
  const labels = Object.fromEntries(LABEL_KEYS.map((key) => [key, t(key)])) as Pilot404Labels

  const intro = { title: t('title'), tagline: t('tagline'), hint: t('hint') }

  return (
    <EasterEgg404
      intro={intro}
      labels={labels}
      page={{
        code: page('code'),
        subtitle: page('subtitle'),
        description: page('description'),
        cta_book: page('cta_book'),
        cta_home: page('cta_home'),
      }}
    />
  )
}
