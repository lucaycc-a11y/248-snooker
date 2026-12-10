import { getTranslations } from 'next-intl/server'
import { PILOT_LABEL_KEYS, PILOT_PLAYER_KEYS, type PilotDemoLabels, type PilotPlayerText } from './label-keys'
import { PilotPlayer } from './pilot-player'

const REAL_FEATURES = ['real1', 'real2', 'real3', 'real4'] as const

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
      <h3 data-cms-key="pilotTry.real_title" className="mt-10 text-lg font-bold">{t('real_title')}</h3>
      <ul className="mx-auto mt-4 grid max-w-3xl gap-3 text-sm text-white/75 sm:grid-cols-2">
        {REAL_FEATURES.map((key) => (
          <li key={key} data-cms-key={`pilotTry.${key}`} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">{t(key)}</li>
        ))}
      </ul>
    </section>
  )
}
