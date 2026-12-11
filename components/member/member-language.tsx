'use client'

import { useRouter } from 'next/navigation'
import { useLocale } from 'next-intl'
import { LanguageList } from '@/components/layout/language-menu'
import { useIsAdmin } from '@/lib/feature/use-is-admin'

/** Language choice on the account pages. /member has one URL, so the choice is a cookie. Admin-only for now. */
export function MemberLanguage({ className = '' }: { className?: string }) {
  const locale = useLocale()
  const router = useRouter()
  const isAdmin = useIsAdmin()
  if (!isAdmin) return null

  return (
    <LanguageList
      current={locale}
      className={className}
      onSelect={(next) => {
        document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; samesite=lax`
        router.refresh()
      }}
    />
  )
}
