import { getLocale } from 'next-intl/server'
import { NotFoundEgg } from '@/components/pilot-demo/not-found-egg'
import { resolveLocaleFromCookie } from '@/lib/i18n/serverLocale'

// not-found.tsx is a Next.js special file that runs outside the normal layout
// render tree during prerender, so the next-intl middleware context is never
// seeded. We must not call getLocale() here — it throws when there is no
// request context, which crashes the entire [locale] segment during static
// generation (same digest 2260559448 on every locale page).
export const dynamic = 'force-dynamic'

export default async function NotFound() {
  // Prefer the URL locale (set by the intl middleware); fall back to the cookie if there is no request context.
  let locale: string
  try {
    locale = await getLocale()
  } catch {
    locale = await resolveLocaleFromCookie()
  }

  return <NotFoundEgg locale={locale} />
}
