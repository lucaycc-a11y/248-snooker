import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { resolveLocaleFromCookie } from '@/lib/i18n/serverLocale'
import { PILOT_LABEL_KEYS, PILOT_PLAYER_KEYS, type PilotDemoLabels, type PilotPlayerText } from '@/components/pilot-demo/label-keys'
import { EasterEgg404 } from './easter-egg-404'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: '404 · SPACE8', robots: { index: false, follow: false } }

export default async function Pilot404TestPage() {
  const locale = await resolveLocaleFromCookie()
  const t = await getTranslations({ locale, namespace: 'pilot404' })
  const page = await getTranslations({ locale, namespace: '404' })
  const tryText = await getTranslations({ locale, namespace: 'pilotTry' })
  const player = Object.fromEntries(PILOT_PLAYER_KEYS.map((key) => [key, tryText(key)])) as PilotPlayerText
  const labels = Object.fromEntries(PILOT_LABEL_KEYS.map((key) => [key, t(key)])) as PilotDemoLabels

  const intro = { title: t('title'), tagline: t('tagline'), hint: t('hint') }

  return (
    <EasterEgg404
      intro={intro}
      labels={labels}
      player={player}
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
