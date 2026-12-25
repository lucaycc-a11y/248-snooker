import type { Metadata } from "next";
import { indexingMeta } from "@/lib/env/app-env";
import { pageAlternates } from "@/lib/seo/site";
import { getTranslations, setRequestLocale } from "next-intl/server";
import dynamic from "next/dynamic";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";

// ── Main content (lazy load) ────────────────────────────────────────────────
const MembershipContent = dynamic(
  () => import("./MembershipContent"),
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
  const t = await getTranslations({ locale, namespace: "memberIntro" });

  const title = t("meta.title");
  const description = t("meta.description");
  const path = locale === "zh-HK" ? "/membership" : `/${locale}/membership`;

  return {
    title,
    description,
    alternates: pageAlternates(locale, "/membership"),
    openGraph: {
      title,
      description,
      url: `${BASE}${path}`,
      siteName: "Space8",
      locale: locale === "en" ? "en_HK" : locale.replace("-", "_"),
      type: "website",
      images: ["/images/og-image-中八桌球-香港新蒲崗.png"],
    },
    twitter: { card: "summary_large_image", title: title, description: description, images: ["/images/og-image-中八桌球-香港新蒲崗.png"] },
    robots: indexingMeta(locale),
  };
}

export default async function MembershipPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="relative bg-black overflow-x-hidden">
      <Nav />
      <MembershipContent />
      <Footer />
      <WhatsAppButton />
    </main>
  );
}
