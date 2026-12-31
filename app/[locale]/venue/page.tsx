import type { Metadata } from "next";
import { indexingMeta } from "@/lib/env/app-env";
import { pageAlternates } from "@/lib/seo/site";
import { setRequestLocale, getTranslations } from "next-intl/server";
import dynamic from "next/dynamic";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import { buildSportsClubJsonLd, safeJsonLd } from "@/lib/seo/jsonLd";
import { getConfig } from "@/lib/data";

// ── Heavy scroll animation components (lazy load) ───────────────────────────
const VenueContent = dynamic(
  () => import("./VenueContent"),
  { ssr: true }
);

import WhatsAppButton from "@/components/shared/WhatsAppButtonLazy";

const BASE = "https://space8.com.hk";

const META: Record<string, { title: string; description: string }> = {
  "zh-HK": {
    title: "新蒲崗私人桌球室｜中八球枱、設施及交通｜SPACE8",
    description: "睇清楚兩間獨立球房嘅環境、星牌中式八球枱、球桿同燈光設備。球室位於九龍新蒲崗大有街 32 號泰力工業中心，可由鑽石山站或啟德站前往。",
  },
  "zh-CN": {
    title: "香港新蒲岗台球包间｜中八球台、设施与交通｜SPACE8",
    description: "查看两间独立球房的实景、星牌中式八球台、球杆和照明设备。球室位于九龙新蒲岗大有街 32 号泰力工业中心，靠近钻石山站和启德站。",
  },
  en: {
    title: "Private Pool Rooms in San Po Kong, Kowloon | SPACE8",
    description: "See the Star Chinese 8-ball tables, cues and lighting in our two smoke-free rooms. Find directions to 32 Tai Yau Street from Diamond Hill or Kai Tak MTR.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const m = META[locale] ?? META["zh-HK"];
  const description = m.description;
  const path = locale === "zh-HK" ? "/venue" : `/${locale}/venue`;
  const t = await getTranslations({ locale, namespace: "venuePage" });

  return {
    title: m.title,
    description,
    alternates: pageAlternates(locale, "/venue"),
    openGraph: {
      title: m.title,
      description,
      url: `${BASE}${path}`,
      siteName: "Space8",
      locale: locale === "en" ? "en_HK" : locale.replace("-", "_"),
      type: "website",
      images: [
        {
          url: `${BASE}/images/og-image-中八桌球-香港新蒲崗.png`,
          width: 1200,
          height: 630,
          alt: t('og_alt'),
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: m.title,
      description,
      images: [`${BASE}/images/og-image-中八桌球-香港新蒲崗.png`],
    },
    robots: indexingMeta(locale),
  };
}

export default async function VenuePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const config = await getConfig();
  const jsonLd = buildSportsClubJsonLd(locale, "/venue", {
    periods: config.periods,
    openHour: config.openHour,
    closeHour: config.closeHour,
  });

  return (
    <main className="relative bg-black">
      <Nav />
      <script type="application/ld+json">{safeJsonLd(jsonLd)}</script>
      <VenueContent />
      <Footer />
      <WhatsAppButton />
    </main>
  );
}
