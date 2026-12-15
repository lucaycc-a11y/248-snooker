import { Metadata } from 'next';
import { pageAlternates } from "@/lib/seo/site";
import { getTranslations } from 'next-intl/server';
import ValueSection4 from '@/components/value/ValueSection4';

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const params = await props.params;
  const t = await getTranslations('valuePage');
  return {
    title: t('meta_title'),
    description: t('meta_description'),
    alternates: pageAlternates(params.locale, '/value'),
  };
}

export default function ValuePage() {
  return (
    <main className="min-h-screen bg-black">
      <ValueSection4 />
    </main>
  );
}
