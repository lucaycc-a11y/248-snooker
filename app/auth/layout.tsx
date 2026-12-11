import { NextIntlClientProvider } from 'next-intl'
import { resolveLocaleFromCookie, loadMessages } from '@/lib/i18n/serverLocale'

// /auth is outside the [locale] segment (middleware BYPASS_PREFIXES), so these
// pages need their own provider: without it useTranslations (set-password,
// change-phone) throws and the member only sees the error page.
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const locale = await resolveLocaleFromCookie()
  const messages = await loadMessages(locale)

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  )
}
