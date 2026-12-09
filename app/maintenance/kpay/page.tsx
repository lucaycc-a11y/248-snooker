import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { NextIntlClientProvider } from 'next-intl'
import { resolveLocaleFromCookie, loadMessages } from '@/lib/i18n/serverLocale'
import KpayMaintenanceContent from './KpayMaintenanceContent'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await resolveLocaleFromCookie()
  const t = await getTranslations({ locale, namespace: 'kpayMaintenanceMeta' })
  return { title: t('title'), description: t('description'), robots: { index: false, follow: false } }
}

export const dynamic = 'force-dynamic'

export default async function KpayMaintenancePage() {
  const locale = await resolveLocaleFromCookie()
  const messages = await loadMessages(locale)
  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <KpayMaintenanceContent />
    </NextIntlClientProvider>
  )
}
