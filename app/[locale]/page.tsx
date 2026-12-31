import type { Metadata } from "next";
import { indexingMeta } from "@/lib/env/app-env";
import { pageAlternates } from "@/lib/seo/site";
import { setRequestLocale, getTranslations } from "next-intl/server";
import dynamic from "next/dynamic";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import { getConfig } from "@/lib/data/getConfig";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { AmbientGlow } from "@/components/shared/AmbientGlow";
import { getFaqJsonLd, HOMEPAGE_FAQ_IDS } from "@/components/landing/faqData";
import { buildSiteNavJsonLd, buildSportsClubJsonLd, buildWebSiteJsonLd, safeJsonLd } from "@/lib/seo/jsonLd";
import { periodsToSlots } from "@/lib/ui/pricing-adapter";
import { applyPricingV2 } from "@/lib/pricing-v2";
import { MAP_QUERY } from "@/lib/site/nap";

// ── Critical above-the-fold components (eager load) ─────────────────────────
import Hero from "@/components/landing/Hero";
import HomeFacilitiesNew from "@/components/landing/HomeFacilitiesNew";

// ── Heavy animation components (lazy load with priority) ────────────────────
// SpacePilotScoreboardExperience uses framer-motion scroll animations
const SpacePilotScoreboardExperience = dynamic(
  () => import("@/components/landing/SpacePilotScoreboardExperience"),
  {
    ssr: true,
    loading: () => <div className="h-screen" /> // Preserve layout while loading
  }
);

// ── Below-the-fold components (lazy load) ───────────────────────────────────
const Section5BookingNew = dynamic(
  () => import("@/components/landing/Section5BookingNew"),
  { ssr: true }
);

const PricingCards = dynamic(
  () => import("@/components/ui/pricing-cards"),
  { ssr: true }
);

const MembershipNew = dynamic(
  () => import("@/components/landing/MembershipNew"),
  { ssr: true }
);

const HomeFAQ = dynamic(
  () => import("@/components/landing/HomeFAQ"),
  { ssr: true }
);

const HowToGo = dynamic(
  () => import("@/components/landing/HowToGo"),
  { ssr: true }
);

import ContactButton from "@/components/shared/ContactButtonLazy";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const meta: Record<string, { title: string; description: string; keywords: string[]; ogDesc: string; canonical: string; ogLocale: string }> = {
    'zh-HK': {
      title: "香港中八桌球室｜新蒲崗私人球房・一房一枱｜SPACE8",
      description: "想喺九龍打中式八球？SPACE8 位於新蒲崗大有街，鄰近鑽石山及啟德站。兩間無煙私人桌球室，每房一張中八枱。每日 06:00 至 24:00，可網上查看時租、預訂球房及用 QR Code 自助入場。",
      keywords: ['中八', '中式八球', '中式桌球', '香港中八', '新蒲崗桌球', '鑽石山桌球', '九龍桌球', '自助桌球', '無煙桌球室'],
      ogDesc: "想喺九龍打中式八球？SPACE8 位於新蒲崗大有街，鄰近鑽石山及啟德站。兩間無煙私人桌球室，每房一張中八枱。每日 06:00 至 24:00，可網上查看時租、預訂球房及用 QR Code 自助入場。",
      canonical: 'https://space8.com.hk',
      ogLocale: 'zh_HK',
    },
    'zh-CN': {
      title: "香港中式八球台球室｜新蒲岗自助台球包间｜SPACE8",
      description: "在香港九龙找中八球房？SPACE8 位于新蒲岗大有街，靠近钻石山和启德站。两间无烟台球包间，每间一张中式八球台。每天 06:00 至 24:00 营业，可在线查看时租、预约并扫码入场。",
      keywords: ['中式八球', '中八', '中式台球', '香港中式八球', '新蒲岗台球', '钻石山台球', '九龙台球', '自助台球', '无烟台球室'],
      ogDesc: "在香港九龙找中八球房？SPACE8 位于新蒲岗大有街，靠近钻石山和启德站。两间无烟台球包间，每间一张中式八球台。每天 06:00 至 24:00 营业，可在线查看时租、预约并扫码入场。",
      canonical: 'https://space8.com.hk/zh-CN',
      ogLocale: 'zh_CN',
    },
    en: {
      title: "Chinese 8-Ball Pool in Hong Kong | Private Rooms at SPACE8",
      description: "Book a private pool room in San Po Kong, Kowloon, near Diamond Hill and Kai Tak MTR. One Chinese 8-ball table per room. Open daily from 6 am to midnight.",
      keywords: ['Chinese eight-ball', 'Chinese 8-ball pool', 'Chinese eight-ball Hong Kong', 'San Po Kong pool', 'Kowloon pool', 'self service pool', 'smoke-free pool room'],
      ogDesc: "Book a private pool room in San Po Kong, Kowloon, near Diamond Hill and Kai Tak MTR. One Chinese 8-ball table per room. Open daily from 6 am to midnight.",
      canonical: 'https://space8.com.hk/en',
      ogLocale: 'en_HK',
    },
  }

  const m = meta[locale] ?? meta['zh-HK']
  const description = m.description

  return {
    title: m.title,
    description,
    keywords: m.keywords,
    openGraph: {
      // og:title must match the title text exactly — a bare brand name here
      // is what produced "No information is available for this page" on GSC.
      title: m.title,
      description: m.ogDesc,
      url: m.canonical,
      siteName: 'Space8',
      locale: m.ogLocale,
      type: 'website',
      images: [
        {
          url: 'https://space8.com.hk/images/og-image-中八桌球-香港新蒲崗.png',
          width: 1200,
          height: 630,
          alt: 'SPACE8 Club Hong Kong',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: m.title,
      description: m.ogDesc,
      images: ['https://space8.com.hk/images/og-image-中八桌球-香港新蒲崗.png'],
    },
    alternates: pageAlternates(locale, "/"),
    robots: indexingMeta(locale),
  };
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("pricingPage");
  const config = await getConfig();

  // Reorder periods: morning → afternoon → evening (explicit display order)
  const PERIOD_ORDER = ['morning', 'afternoon', 'evening'] as const;
  const orderedPeriods = PERIOD_ORDER
    .map(id => config.periods.find(p => p.id === id))
    .filter((p): p is NonNullable<typeof p> => p !== undefined);

  // 連訂 rates attach only when pricing v2 applies to the caller (see getActivePricingV2).
  const tCombo = await getTranslations("combo");
  const slots = periodsToSlots(
    await applyPricingV2(orderedPeriods),
    (key: string) => t(key),
    (key: string, values?: Record<string, string | number>) => tCombo(key, values),
  );
  // Same gate for the 連訂 copy (title swap, tagline, footnote): before go-live
  // the public keeps the plain pricing heading with no combo mention.
  const hasCombo = slots.some((s) => s.comboLabel != null);
  const sportsClubJsonLd = buildSportsClubJsonLd(locale, "/", {
    periods: config.periods,
    openHour: config.openHour,
    closeHour: config.closeHour,
  });
  // FAQPage schema mirrors exactly the HomeFAQ subset rendered below.
  const tFaq = await getTranslations("faq");
  const faqJsonLd = getFaqJsonLd((key: string) => tFaq(key), HOMEPAGE_FAQ_IDS);

  const tNav = await getTranslations("nav");
  const siteNavJsonLd = buildSiteNavJsonLd(locale, [
    { name: tNav("book"), path: "/book" },
    { name: tNav("venue"), path: "/venue" },
    { name: tNav("membership"), path: "/membership" },
    { name: tNav("about"), path: "/about" },
    { name: tNav("faq"), path: "/faq" },
    { name: tNav("blog"), path: "/blog" },
  ]);

  const EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&t=&z=17&ie=UTF8&iwloc=&output=embed`;

  return (
    <main className="relative bg-black" style={{ isolation: "isolate" }}>
      {/* SEO-only venue description: keep detailed search copy out of the visible hero. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(sportsClubJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(buildWebSiteJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(siteNavJsonLd) }}
      />
      <AmbientGlow />
      <Nav />
      <Hero />
      <section
        aria-labelledby="home-facilities-title"
        data-nav-theme="dark"
        className="overflow-x-clip bg-black px-0 py-24 md:py-32 pt-[calc(var(--nav-h,4rem)+3rem)] min-h-[100svh] flex flex-col justify-center"
      >
        <HomeFacilitiesNew />
      </section>
      <SpacePilotScoreboardExperience />
      <Section5BookingNew />

      <PricingCards
        theme="light"
        heading={hasCombo ? tCombo("title") : t("periods_title")}
        subheading={hasCombo ? tCombo("note_tagline") : t("periods_subtitle")}
        slots={slots}
        footnote={hasCombo ? tCombo("footnote") : undefined}
      />

      {/* Learn More scroll target - zero-height anchor, sections flow directly */}
      <div id="social-proof" aria-hidden="true" />

      {/* Membership - last section before footer */}
      <ErrorBoundary sectionName="會員制度">
        <MembershipNew />
      </ErrorBoundary>

      {/* FAQ — above the footer. Homepage shows a curated subset with
          a "了解更多" link to the full /faq page. */}
      <HomeFAQ ids={HOMEPAGE_FAQ_IDS} moreHref="/faq" />

      <HowToGo theme="light" map={{ embedUrl: EMBED_URL }} />

      <Footer />

      {/* Floating contact CTA — mobile only. AI chat by default; becomes an
          AI-edit entry point when an admin has edit-mode on. */}
      <ContactButton />
    </main>
  );
}
