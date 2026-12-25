import type { Metadata } from "next";
import { indexingMeta } from "@/lib/env/app-env";
import { getTranslations } from "next-intl/server";
import { pageAlternates } from "@/lib/seo/site";
import { RememberLocale } from "@/components/booking/remember-locale";

// /book/page.tsx is a Client Component and cannot export metadata, so the
// route's title, description and canonical live here. Checkout/confirm steps
// override robots with noindex in their own segments.
export async function generateMetadata(
  props: {
    params: Promise<{ locale: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  const t = await getTranslations({ locale: params.locale, namespace: "book" });
  const title = t("meta_title");
  const description = t("meta_description");
  const alternates = pageAlternates(params.locale, "/book");
  return {
    title,
    description,
    alternates,
    openGraph: { title, description, url: alternates.canonical, siteName: "SPACE8", type: "website", locale: params.locale === "en" ? "en_HK" : params.locale.replace("-", "_"), images: ["/images/og-image-中八桌球-香港新蒲崗.png"] },
    twitter: { card: "summary_large_image", title, description, images: ["/images/og-image-中八桌球-香港新蒲崗.png"] },
    robots: indexingMeta(params.locale),
  };
}

export default function BookLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RememberLocale />
      {children}
    </>
  );
}
