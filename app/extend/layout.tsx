import { NextIntlClientProvider } from 'next-intl'
import { resolveLocaleFromCookie, loadMessages } from '@/lib/i18n/serverLocale'

// This route sits outside the [locale] segment, so nothing provides next-intl context.
// AuthCard (login / register) calls useTranslations, which throws without a provider —
// the page then shows only "Error". Provide the default locale (zh-HK) explicitly, as
// app/member/layout.tsx does.
export default async function Layout({ children }: { children: React.ReactNode }) {
  const locale = await resolveLocaleFromCookie()
  const messages = await loadMessages(locale)
  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  )
}
