'use client'

import { useRouter } from 'next/navigation'
import { useLocale } from 'next-intl'
import { LanguageList } from '@/components/layout/language-menu'
import { ENABLED_LOCALES } from '@/i18n/enabled-locales'
import { rememberLanguage } from '@/lib/i18n/device-language'

/** Language choice on the account pages. /member has one URL, so the choice is a cookie. Public when multiple locales are enabled. */
export function MemberLanguage({ className = '' }: { className?: string }) {
  const locale = useLocale()
  const router = useRouter()
  if (ENABLED_LOCALES.length < 2) return null

  return (
    <LanguageList
      current={locale}
      className={className}
      onSelect={(next) => {
        rememberLanguage(next)
        document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; samesite=lax`
        router.refresh()
      }}
    />
  )
}
