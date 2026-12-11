import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Nav from '@/components/layout/Nav'
import Footer from '@/components/layout/Footer'
import { PilotGuideBehaviour } from '@/components/guides/pilot-guide-behaviour'
import { assertGuidesAccess } from '@/lib/guides/access'
import { guidesPublic } from '@/lib/guides/config'
import { PILOT_GUIDE_LOCALES, PILOT_GUIDE_PATH } from '@/lib/guides/pilot-guide'
import { pageAlternates } from '@/lib/seo/site'
import '@/components/guides/pilot-guide.css'

// Admin-only together with the rest of the Blog (GUIDES_PUBLIC).
export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!guidesPublic()) return { robots: { index: false, follow: false } }
  const t = await getTranslations({ locale, namespace: 'pilotGuide' })
  return { title: `${t('title')}｜SPACE8`, description: t('description'), alternates: pageAlternates(locale, PILOT_GUIDE_PATH) }
}

export default async function PilotGuidePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  await assertGuidesAccess()
  const file = PILOT_GUIDE_LOCALES.includes(locale) ? locale : 'zh-HK'
  // Our own file from the repo (no visitor input reaches this markup).
  const html = await readFile(path.join(process.cwd(), 'content', 'pilot-guide', `${file}.html`), 'utf8')

  return (
    <div className="relative bg-[#07090d]">
      <Nav />
      <div className="spg" id="pilot-guide">
        <div dangerouslySetInnerHTML={{ __html: html }} />
        <div className="lb"><img alt="" /></div>
      </div>
      <PilotGuideBehaviour rootId="pilot-guide" />
      <Footer />
    </div>
  )
}
