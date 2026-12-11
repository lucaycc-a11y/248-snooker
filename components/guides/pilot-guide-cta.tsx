'use client'

import { useLocale, useTranslations } from 'next-intl'
import { GUIDES_PUBLIC } from '@/lib/guides/config'
import { pilotGuideHref } from '@/lib/guides/pilot-guide'
import { useIsAdmin } from '@/lib/feature/use-is-admin'

/**
 * Call to action leading to the Space Pilot guide. `card` is the large block (Blog, Space Pilot page),
 * `row` the slim one for the member pages. Hidden from the public while the Blog is admin-only.
 */
export function PilotGuideCta({ variant = 'card', className = '' }: { variant?: 'card' | 'row'; className?: string }) {
  const t = useTranslations('pilotGuide')
  const locale = useLocale()
  const isAdmin = useIsAdmin()
  if (!GUIDES_PUBLIC && !isAdmin) return null
  const href = pilotGuideHref(locale)

  if (variant === 'row') {
    return (
      <a href={href} className={`flex items-center justify-between gap-3 rounded-2xl border border-[#9be24a]/40 bg-[#9be24a]/10 px-5 py-4 text-white ${className}`}>
        <span data-cms-key="pilotGuide.link" className="text-sm font-semibold">{t('link')}</span>
        <span data-cms-key="pilotGuide.cta" className="shrink-0 rounded-full bg-[#5ea935] px-4 py-2 text-sm font-bold">{t('cta')}</span>
      </a>
    )
  }

  return (
    <a
      href={href}
      className={`group grid items-center gap-6 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(600px_320px_at_100%_0%,rgba(46,190,80,.4),transparent_62%),radial-gradient(600px_360px_at_0%_100%,rgba(120,46,235,.45),transparent_62%)] p-6 md:grid-cols-2 md:p-10 ${className}`}
    >
      <span className="block">
        <span data-cms-key="pilotGuide.eyebrow" className="block text-xs tracking-[0.2em] text-[#9be24a]" style={{ fontFamily: "'Good Times', 'Noto Sans TC', sans-serif" }}>{t('eyebrow')}</span>
        <span data-cms-key="pilotGuide.title" className="mt-3 block text-2xl font-black leading-tight text-white md:text-4xl">{t('title')}</span>
        <span data-cms-key="pilotGuide.description" className="mt-3 block text-sm leading-relaxed text-white/70 md:text-base">{t('description')}</span>
        <span data-cms-key="pilotGuide.cta" className="mt-5 inline-block rounded-full bg-[#5ea935] px-7 py-3 text-sm font-bold text-white transition-colors group-hover:bg-[#6cbd3e]">{t('cta')}</span>
      </span>
      <span className="relative block aspect-[1241/884] w-full">
        <span className="absolute left-[3.707%] top-[5.204%] block h-[89.819%] w-[92.748%] overflow-hidden rounded-[2.5%]">
          <img src="/images/pilot-guide/sb8.webp" alt="" loading="lazy" className="h-full w-full object-cover" />
        </span>
        <img src="/pilot-intro/ipad-frame.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full" />
      </span>
    </a>
  )
}
