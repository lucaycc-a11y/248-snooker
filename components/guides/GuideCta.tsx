import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import type { GuideCtaContent } from '@/lib/guides/types'

const btn = 'inline-flex min-h-[48px] items-center justify-center rounded-full px-6 text-sm font-bold transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

export default async function GuideCta({ cta, locale }: { cta: GuideCtaContent | null; locale: string }) {
  const t = await getTranslations({ locale, namespace: 'guides' })
  return (
    <aside aria-label="SPACE8" className="mx-auto w-full max-w-[860px] px-5 pb-14 md:px-8">
      <div className="rounded-[28px] border border-white/10 bg-gradient-to-br from-[#12351f] via-[#0d1a14] to-[#0a0d12] p-7 md:p-10">
        {cta?.from ? <p className="text-sm text-emerald-200/80">{cta.from}</p> : null}
        <h2 className="mt-2 text-2xl font-black leading-snug text-white md:text-3xl">{cta?.title ?? 'SPACE8'}</h2>
        {cta?.text ? <p className="mt-3 text-base leading-relaxed text-white/75">{cta.text}</p> : null}
        {cta && cta.perks.length > 0 ? (
          <ul className="mt-6 grid gap-3 md:grid-cols-3">
            {cta.perks.map((p) => (
              <li key={p.b} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm leading-relaxed text-white/70">
                <b className="mb-1 block text-white">{p.b}</b>
                {p.t}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/book" className={`${btn} bg-[#25d366] text-black`}>{t('cta_book')}</Link>
          <Link href="/member" className={`${btn} border border-white/25 text-white hover:bg-white/10`}>{t('cta_member')}</Link>
          <Link href="/spacepilot" className={`${btn} border border-white/25 text-white hover:bg-white/10`}>{t('cta_pilot')}</Link>
        </div>
        <p className="mt-4 text-xs text-white/50">{t('cta_note')}</p>
        {cta && cta.facts.length > 0 ? (
          <dl className="mt-6 grid gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-sm text-white/65 md:grid-cols-[auto_1fr]">
            {cta.facts.map((f) => (
              <div key={f.k} className="contents">
                <dt className="font-bold text-white/85">{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </aside>
  )
}
