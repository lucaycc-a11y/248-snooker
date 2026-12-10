import { getTranslations } from 'next-intl/server'
import { routing } from '@/i18n/routing'
import { EasterEgg404 } from './easter-egg-404'
import { PILOT_LABEL_KEYS, PILOT_PLAYER_KEYS, type PilotDemoLabels, type PilotPlayerText } from './label-keys'

/** The 404 page with its hidden scoreboard, shared by every public not-found route. */
export async function NotFoundEgg({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'pilot404' })
  const page = await getTranslations({ locale, namespace: '404' })
  const tryText = await getTranslations({ locale, namespace: 'pilotTry' })
  const player = Object.fromEntries(PILOT_PLAYER_KEYS.map((key) => [key, tryText(key)])) as PilotPlayerText
  const labels = Object.fromEntries(PILOT_LABEL_KEYS.map((key) => [key, t(key)])) as PilotDemoLabels

  return (
    <EasterEgg404
      base={locale === routing.defaultLocale ? '' : `/${locale}`}
      intro={{ title: t('title'), tagline: t('tagline'), hint: t('hint') }}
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
