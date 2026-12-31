import { getTranslations } from 'next-intl/server'
import { getFaqJsonLd } from '@/components/landing/faqData'
import { safeJsonLd } from '@/lib/seo/jsonLd'
import { Metadata } from 'next'
import { pageAlternates, SITE_URL } from '@/lib/seo/site'
import { indexingMeta } from '@/lib/env/app-env'
import FAQClient from './FAQClient'
import PricingV2FaqHint from '@/components/pricing/PricingV2FaqHint'

type Props = {
  params: Promise<{ locale: string }>
}

const META: Record<string, { title: string; description: string }> = {
  'zh-HK': { title: '中八桌球常見問題｜球房時租、預約及入場｜SPACE8', description: '新手點玩中八？可唔可以一個人租枱？了解香港新蒲崗私人球房嘅時租、預訂、QR Code 入場、計分同交通安排。' },
  'zh-CN': { title: '中式八球常见问题｜包间时租、预约与入场｜SPACE8', description: '新手怎么玩中八？能一个人租球台吗？了解香港新蒲岗独立球房的时租、预约、扫码入场、计分和交通安排。' },
  en: { title: '8-Ball Pool FAQs | Hourly Rates, Booking and Entry | SPACE8', description: 'Can I practise alone? How do I keep score? Find answers about Chinese 8-ball, booking a private table in Kowloon, hourly rates, QR entry and directions.' },
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const { locale } = params
  const { title, description } = META[locale] ?? META['zh-HK']

  return {
    title,
    description,
    alternates: pageAlternates(locale, '/faq'),
    openGraph: {
      // og:title must match the title text exactly (SEO fix, post-launch).
      title,
      description,
      url: `${SITE_URL}${locale === 'zh-HK' ? '/faq' : `/${locale}/faq`}`,
      siteName: 'SPACE8',
      locale: locale === "en" ? "en_HK" : locale.replace("-", "_"),
      type: 'website',
      images: ["/images/og-image-中八桌球-香港新蒲崗.png"],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    robots: indexingMeta(locale),
  }
}

export default async function FaqPage({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'faq' })
  const faq = getFaqJsonLd(key => t(key))
  return (
    <>
      <div style={{ background: '#e8e8e8' }}>
        <PricingV2FaqHint />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faq) }} />
      <FAQClient />
    </>
  )
}
