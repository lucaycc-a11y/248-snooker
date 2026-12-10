'use client'

import { useMemo, useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Search, X } from 'lucide-react'
import type { GuideCard, GuideGroup, GuideTopic } from '@/lib/guides/types'
import GuideCardLink from './GuideCardLink'

const GROUPS: GuideGroup[] = ['learn', 'skills', 'life']
const TOPICS: GuideTopic[] = ['basics', 'rules', 'technique', 'strategy', 'practice', 'equipment', 'groups', 'dates', 'family', 'health', 'venue', 'spacepilot']

type Props = { cards: GuideCard[]; startHere: string[]; popular: string[] }

const norm = (s: string): string => s.toLowerCase().normalize('NFKC')

export default function GuidesIndex({ cards, startHere, popular }: Props) {
  const t = useTranslations('guides')
  const params = useSearchParams()
  const [q, setQ] = useState<string>(params.get('q') ?? '')
  const [topic, setTopic] = useState<GuideTopic | null>(null)

  const setQuery = useCallback((value: string) => {
    setQ(value)
    const url = new URL(window.location.href)
    if (value) url.searchParams.set('q', value)
    else url.searchParams.delete('q')
    window.history.replaceState(null, '', url.toString())
  }, [])

  useEffect(() => {
    setQ(params.get('q') ?? '')
  }, [params])

  const index = useMemo(
    () => cards.map((c) => ({ c, hay: norm(`${c.title} ${c.description} ${c.keywords.join(' ')}`) })),
    [cards],
  )
  const terms = norm(q).split(/\s+/).filter(Boolean)
  const filtering = terms.length > 0 || topic !== null
  const results = useMemo(
    () =>
      index
        .filter(({ c, hay }) => (topic === null || c.topic === topic) && terms.every((w) => hay.includes(w)))
        .map(({ c }) => c),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [index, topic, q],
  )
  const featured = startHere.map((s) => cards.find((c) => c.slug === s)).filter((c): c is GuideCard => !!c)

  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 pb-24 md:px-8">
      <div className="sticky top-[72px] z-20 -mx-5 border-b border-white/5 bg-black/85 px-5 py-4 backdrop-blur-xl md:-mx-8 md:px-8">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
          <label htmlFor="guide-search" className="sr-only">{t('search_label')}</label>
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/45" />
          <input
            id="guide-search"
            type="search"
            value={q}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search_placeholder')}
            autoComplete="off"
            enterKeyHint="search"
            className="h-12 w-full rounded-full border border-white/15 bg-white/[0.06] pl-12 pr-12 text-base text-white placeholder:text-white/40 focus:border-[#25d366] focus:outline-none"
          />
          {q ? (
            <button type="button" onClick={() => setQuery('')} aria-label={t('clear')} className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </form>
        <div role="group" aria-label={t('topics_label')} className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          <button type="button" aria-pressed={topic === null} onClick={() => setTopic(null)} className={chip(topic === null)}>{t('all')}</button>
          {TOPICS.map((k) => (
            <button key={k} type="button" aria-pressed={topic === k} onClick={() => setTopic(topic === k ? null : k)} className={chip(topic === k)}>
              {t(`topic_${k}`)}
            </button>
          ))}
        </div>
      </div>

      {filtering ? (
        <section aria-live="polite" className="pt-8">
          <p className="mb-5 text-sm text-white/55">{t('results', { count: results.length })}</p>
          {results.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((c) => <GuideCardLink key={c.slug} card={c} badge={c.interactive ? t('interactive') : undefined} />)}
            </div>
          ) : (
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center">
              <p className="text-lg font-bold text-white">{t('no_results')}</p>
              <p className="mt-2 text-sm text-white/55">{t('no_results_hint')}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {popular.map((w) => (
                  <button key={w} type="button" onClick={() => { setTopic(null); setQuery(w) }} className={chip(false)}>{w}</button>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : (
        <>
          <section aria-labelledby="start-h" className="pt-10">
            <h2 id="start-h" className="text-xl font-black text-white md:text-2xl">{t('start_here')}</h2>
            <p className="mb-5 mt-1 text-sm text-white/55">{t('start_here_sub')}</p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((c, i) => <GuideCardLink key={c.slug} card={c} priority={i < 2} badge={c.interactive ? t('interactive') : undefined} />)}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="text-xs text-white/45">{t('popular')}</span>
              {popular.map((w) => (
                <button key={w} type="button" onClick={() => setQuery(w)} className={chip(false)}>{w}</button>
              ))}
            </div>
          </section>
          {GROUPS.map((g) => {
            const list = cards.filter((c) => c.group === g)
            return (
              <section key={g} aria-labelledby={`g-${g}`} className="pt-14">
                <h2 id={`g-${g}`} className="text-xl font-black text-white md:text-2xl">{t(`group_${g}`)}</h2>
                <p className="mb-5 mt-1 text-sm text-white/55">{t(`group_${g}_desc`)}　·　{list.length}</p>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((c) => <GuideCardLink key={c.slug} card={c} badge={c.interactive ? t('interactive') : undefined} />)}
                </div>
              </section>
            )
          })}
        </>
      )}
    </div>
  )
}

function chip(active: boolean): string {
  return `shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#25d366] ${
    active ? 'border-[#25d366] bg-[#25d366] text-black' : 'border-white/15 bg-white/[0.04] text-white/75 hover:bg-white/10 hover:text-white'
  }`
}
