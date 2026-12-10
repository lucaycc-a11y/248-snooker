'use client'

import { useLocale, useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { ALL_LOCALES } from '@/i18n/enabled-locales'

const LABEL: Record<string, string> = { 'zh-HK': '繁', 'zh-CN': '简', en: 'EN' }
const LANG: Record<string, string> = { 'zh-HK': 'zh-Hant-HK', 'zh-CN': 'zh-Hans', en: 'en' }

// Language switch through next-intl routing (same locale prefixes as the rest of the site).
export default function GuideLangSwitch() {
  const locale = useLocale()
  const pathname = usePathname()
  const t = useTranslations('guides')
  return (
    <div role="group" aria-label={t('language')} className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1">
      {ALL_LOCALES.map((l) => (
        <Link
          key={l}
          href={pathname}
          locale={l}
          lang={LANG[l]}
          hrefLang={LANG[l]}
          aria-current={l === locale ? 'true' : undefined}
          className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
            l === locale ? 'bg-[#25d366] text-black' : 'text-white/70 hover:bg-white/10 hover:text-white'
          }`}
        >
          {LABEL[l]}
        </Link>
      ))}
    </div>
  )
}
