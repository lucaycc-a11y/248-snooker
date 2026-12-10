import { ArrowRight, LineChart, QrCode, Target, Trophy } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

const FEATURES = [
  { key: 'real1', Icon: Target, glow: 'from-[#5ab400]/30 text-[#8ee03a]' },
  { key: 'real2', Icon: Trophy, glow: 'from-[#f5b941]/30 text-[#f5c869]' },
  { key: 'real3', Icon: QrCode, glow: 'from-[#9b6bff]/30 text-[#bb99ff]' },
  { key: 'real4', Icon: LineChart, glow: 'from-[#4477ee]/30 text-[#86a8ff]' },
] as const

/** What the in-room Space Pilot does that the online demo doesn't. */
export async function RoomFeatures({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'pilotTry' })
  const bookHref = locale === 'zh-HK' ? '/book' : `/${locale}/book`

  return (
    <div className="mt-20 text-left">
      <h3 data-cms-key="pilotTry.real_title" className="text-center text-2xl font-bold sm:text-4xl">{t('real_title')}</h3>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ key, Icon, glow }) => (
          <li key={key} className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6">
            <span aria-hidden className={`absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br to-transparent blur-2xl ${glow}`} />
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br to-transparent ${glow}`}>
              <Icon aria-hidden size={24} />
            </span>
            <h4 data-cms-key={`pilotTry.${key}`} className="mt-5 text-lg font-bold">{t(key)}</h4>
            <p data-cms-key={`pilotTry.${key}_body`} className="mt-2 text-sm leading-relaxed text-white/60">{t(`${key}_body`)}</p>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex justify-center">
        <a href={bookHref} className="flex min-h-12 items-center gap-2 rounded-full bg-[#25D366] px-7 font-bold text-black active:scale-95">
          <span data-cms-key="pilotTry.book">{t('book')}</span>
          <ArrowRight aria-hidden size={18} />
        </a>
      </div>
    </div>
  )
}
