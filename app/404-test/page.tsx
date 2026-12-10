import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { resolveLocaleFromCookie } from '@/lib/i18n/serverLocale'
import { Pilot404, type Pilot404Labels } from './pilot-404'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: '404 · SPACE8', robots: { index: false, follow: false } }

const LABEL_KEYS = [
  'scan', 'new_match', 'race_to', 'start', 'back', 'red', 'blue', 'win', 'racks',
  'undo', 'end', 'match_log', 'won_rack', 'winner', 'beat', 'next_match', 'done',
] as const

export default async function Pilot404TestPage() {
  const locale = await resolveLocaleFromCookie()
  const t = await getTranslations({ locale, namespace: 'pilot404' })
  const page = await getTranslations({ locale, namespace: '404' })
  const labels = Object.fromEntries(LABEL_KEYS.map((key) => [key, t(key)])) as Pilot404Labels

  return (
    <main
      data-nav-theme="dark"
      className="flex h-[100dvh] flex-col items-center gap-3 overflow-hidden bg-black px-3 py-4 text-white"
    >
      <p data-cms-key="404.subtitle" className="text-center text-sm text-white/70">
        <span className="mr-2 text-[#5ab400]">{page('code')}</span>
        {page('subtitle')}
      </p>
      <Pilot404 labels={labels} />
      <nav className="flex gap-3">
        <a href="/book" data-cms-key="404.cta_book" className="flex min-h-11 items-center rounded-[14px] bg-[#25D366] px-6 text-sm font-bold text-black">
          {page('cta_book')}
        </a>
        <a href="/" data-cms-key="404.cta_home" className="flex min-h-11 items-center rounded-[14px] border border-white/25 px-6 text-sm">
          {page('cta_home')}
        </a>
      </nav>
    </main>
  )
}
