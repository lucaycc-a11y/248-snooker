import { Metadata } from 'next'
import { pageAlternates, SITE_URL } from '@/lib/seo/site'
import { indexingMeta } from '@/lib/env/app-env'
import FAQClient from './FAQClient'
import PricingV2FaqHint from '@/components/pricing/PricingV2FaqHint'

type Props = {
  params: Promise<{ locale: string }>
}

const META: Record<string, { title: string; description: string }> = {
  'zh-HK': { title: '常見問題｜SPACE8 香港新蒲崗中式桌球室', description: 'SPACE8 香港新蒲崗自助中式桌球室常見問題：預訂、會員、場地使用規則及更多資訊。' },
  'zh-CN': { title: '常见问题｜SPACE8 香港新蒲岗中式台球室', description: 'SPACE8 香港新蒲岗自助中式台球室常见问题：预约、会员、场地使用规则及更多信息。' },
  en: { title: 'FAQs | SPACE8 Private Pool Rooms, Hong Kong', description: 'Find answers about booking, QR code entry, membership and venue rules at SPACE8 private Chinese eight-ball pool rooms in San Po Kong.' },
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

export default async function FaqPage() {
  return (
    <>
      <div style={{ background: '#e8e8e8' }}>
        <PricingV2FaqHint />
      </div>
      <FAQClient />
    </>
  )
}
