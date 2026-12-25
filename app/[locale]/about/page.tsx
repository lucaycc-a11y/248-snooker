import type { Metadata } from "next";
import { indexingMeta } from "@/lib/env/app-env";
import { pageAlternates } from "@/lib/seo/site";
import { setRequestLocale } from "next-intl/server";
import dynamic from "next/dynamic";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import { buildSportsClubJsonLd, safeJsonLd } from "@/lib/seo/jsonLd";
import { getConfig } from "@/lib/data";

// ── Main content (lazy load) ────────────────────────────────────────────────
const AboutContent = dynamic(
  () => import("./AboutContent"),
  { ssr: true }
);

import WhatsAppButton from "@/components/shared/WhatsAppButtonLazy";

const BASE = "https://space8.com.hk";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const path = locale === "zh-HK" ? "/about" : `/${locale}/about`;

  const meta: Record<string, { title: string; description: string }> = {
    "zh-HK": {
      title: "關於我們｜SPACE8 香港新蒲崗無煙中式桌球室",
      description:
        "SPACE8 是香港新蒲崗的自助無煙中式桌球獨立球室，全預約制，網上預訂、QR碼自助入場，全程不需人手協助。近鑽石山、啟德港鐵站。",
    },
    "zh-CN": {
      title: "关于我们｜SPACE8 香港新蒲岗无烟中式八球室",
      description:
        "SPACE8 是香港新蒲岗的自助无烟中式八球独立球室，全预约制，网上预订、QR码自助入场，全程不需人手协助。近钻石山、启德地铁站。",
    },
    en: {
      title: "About｜SPACE8 Smoke-Free Chinese Eight-Ball, San Po Kong",
      description:
        "SPACE8 is a self-service, smoke-free Chinese eight-ball club in San Po Kong, Kowloon. Reservation-based — book online, self check-in via QR code, no staff required. Near MTR Diamond Hill and Kai Tak.",
    },
  };
  const m = meta[locale] ?? meta["zh-HK"];

  return {
    title: m.title,
    description: m.description,
    alternates: pageAlternates(locale, "/about"),
    openGraph: {
      title: m.title,
      description: m.description,
      url: `${BASE}${path}`,
      siteName: "Space8",
      locale: locale === "en" ? "en_HK" : locale.replace("-", "_"),
      type: "website",
      images: ["/images/og-image-中八桌球-香港新蒲崗.png"],
    },
    twitter: { card: "summary_large_image", title: m.title, description: m.description, images: ["/images/og-image-中八桌球-香港新蒲崗.png"] },
    robots: indexingMeta(locale),
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // LocalBusiness (SportsClub) structured data — shared builder, was previously
  // a diverging inline copy (different priceRange/closes time from the homepage's).
  const config = await getConfig();
  const jsonLd = buildSportsClubJsonLd(locale, "/about", {
    periods: config.periods,
    openHour: config.openHour,
    closeHour: config.closeHour,
  });

  return (
    <main className="relative bg-black">
      <Nav />
      <script type="application/ld+json">{safeJsonLd(jsonLd)}</script>
      <AboutContent />
      <Footer />
      <WhatsAppButton />
    </main>
  );
}
