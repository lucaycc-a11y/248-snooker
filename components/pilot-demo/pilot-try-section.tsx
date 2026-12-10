import { getTranslations } from 'next-intl/server'
import { PILOT_LABEL_KEYS, PILOT_PLAYER_KEYS, type PilotDemoLabels, type PilotPlayerText } from './label-keys'
import { PilotPlayer } from './pilot-player'
import { RoomFeatures } from './room-features'

/** "Try it online" block on /spacepilot. Rendered on the server so search engines read the copy. */
export async function PilotTrySection({ locale }: { locale: string }) {
  const [demo, t] = await Promise.all([
    getTranslations({ locale, namespace: 'pilot404' }),
    getTranslations({ locale, namespace: 'pilotTry' }),
  ])
  const labels = Object.fromEntries(PILOT_LABEL_KEYS.map((key) => [key, demo(key)])) as PilotDemoLabels
  const text = Object.fromEntries(PILOT_PLAYER_KEYS.map((key) => [key, t(key)])) as PilotPlayerText

  return (
    <section id="try" aria-labelledby="try-heading" className="mx-auto w-full max-w-[1120px] scroll-mt-24 px-4 pt-20 text-center text-white">
      <h2 id="try-heading" data-cms-key="pilotTry.title" className="text-balance text-3xl font-bold sm:text-5xl">{t('title')}</h2>
      <p data-cms-key="pilotTry.intro" className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/65">{t('intro')}</p>
      <PilotPlayer labels={labels} text={text} className="mt-8" />
      <a href={`${locale === 'zh-HK' ? '' : `/${locale}`}/spacepilot/scoreboard`} data-cms-key="pilotTry.open_board" className="mt-6 inline-block text-sm text-[#8ee03a] underline underline-offset-4">
        {t('open_board')}
      </a>
      <RoomFeatures locale={locale} />
    </section>
  )
}
