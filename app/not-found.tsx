import { NotFoundEgg } from '@/components/pilot-demo/not-found-egg'
import { resolveLocaleFromCookie } from '@/lib/i18n/serverLocale'

export const dynamic = 'force-dynamic'

export default async function NotFound() {
  return <NotFoundEgg locale={await resolveLocaleFromCookie()} />
}
