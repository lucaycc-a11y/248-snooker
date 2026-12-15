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
  return {
    title: t("meta_title"),
    description: t("meta_description"),
    alternates: pageAlternates(params.locale, "/book"),
    robots: indexingMeta(),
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
