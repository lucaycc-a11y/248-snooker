import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import GuideCardLink from './GuideCardLink'
import { getGuideIndex, getGuideSummary, neighbours, toCard, localeKey } from '@/lib/guides/data'
import { guideGroupName } from '@/lib/guides/structuredData'

export default async function RelatedGuides({ slug, locale }: { slug: string; locale: string }) {
  const t = await getTranslations({ locale, namespace: 'guides' })
  const me = getGuideSummary(slug)
  if (!me) return null
  const k = localeKey(locale)
  const related = me.related.map((s) => getGuideSummary(s)).filter((g): g is NonNullable<typeof g> => g !== null)
  const { prev, next } = neighbours(slug)
  const groupCount = getGuideIndex().filter((g) => g.group === me.group).length
  const nb = [prev, next].filter((g): g is NonNullable<typeof g> => g !== null)
  return (
    <section aria-labelledby="related-h" className="mx-auto w-full max-w-[1100px] px-5 pb-16 md:px-8">
      <h2 id="related-h" className="text-xl font-black text-white md:text-2xl">{t('related_title')}</h2>
      <p className="mb-6 mt-1 text-sm text-white/55">{t('related_sub')}</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((g) => (
          <GuideCardLink key={g.slug} card={toCard(g, locale)} badge={g.interactive ? t('interactive') : undefined} />
        ))}
      </div>
      {nb.length > 0 ? (
        <nav aria-label="Prev / next" className="mt-8 grid gap-3 md:grid-cols-2">
          {prev ? (
            <Link href={`/guides/${prev.slug}`} className="rounded-2xl border border-white/10 p-4 text-sm text-white/70 hover:bg-white/[0.06]">
              <span className="block text-xs text-white/45">← {t('prev')}</span>
              <b className="text-white">{prev.locales[k].title}</b>
            </Link>
          ) : <span />}
          {next ? (
            <Link href={`/guides/${next.slug}`} className="rounded-2xl border border-white/10 p-4 text-right text-sm text-white/70 hover:bg-white/[0.06]">
              <span className="block text-xs text-white/45">{t('next')} →</span>
              <b className="text-white">{next.locales[k].title}</b>
            </Link>
          ) : null}
        </nav>
      ) : null}
      <div className="mt-8 flex flex-wrap items-center gap-4 text-sm">
        <Link href="/guides" className="font-bold text-[#25d366] hover:underline">← {t('back')}</Link>
        <span className="text-white/40">{t('more_in_group', { group: guideGroupName(k, me.group) })} ({groupCount})</span>
      </div>
    </section>
  )
}
