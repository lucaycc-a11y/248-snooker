import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { NotFoundEgg } from '@/components/pilot-demo/not-found-egg'
import { canSeeDemo } from '@/lib/feature/demo-access'
import { resolveLocaleFromCookie } from '@/lib/i18n/serverLocale'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: '404 · SPACE8', robots: { index: false, follow: false } }

export default async function Pilot404TestPage() {
  if (!(await canSeeDemo())) notFound()
  return <NotFoundEgg locale={await resolveLocaleFromCookie()} />
}
