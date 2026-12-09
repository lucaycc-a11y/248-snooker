import { SITE_URL, absoluteUrl } from '@/lib/seo/site'
import type { Guide, GuideLocaleKey, GuideSummary } from './types'

const GROUP_NAME: Record<GuideLocaleKey, Record<string, string>> = {
  hk: { learn: '新手入門', skills: '技巧進階', life: '生活與活動' },
  cn: { learn: '新手入门', skills: '技巧进阶', life: '生活与活动' },
  en: { learn: 'Getting started', skills: 'Skills', life: 'Life and events' },
}
const INDEX_NAME: Record<GuideLocaleKey, string> = { hk: '桌球指南', cn: '台球指南', en: 'Pool guides' }
const ABS = (src: string) => (src.startsWith('http') ? src : `${SITE_URL}${src}`)
const BCP47: Record<GuideLocaleKey, string> = { hk: 'zh-Hant-HK', cn: 'zh-Hans', en: 'en' }

export function guideGroupName(k: GuideLocaleKey, group: string): string {
  return GROUP_NAME[k][group] ?? group
}

/** Article + BreadcrumbList + FAQPage (only for visible Q&A) as one @graph. */
export function buildGuideGraph(g: Guide, k: GuideLocaleKey, locale: string) {
  const c = g.locales[k]
  const url = absoluteUrl(locale, `/guides/${g.slug}`)
  const indexUrl = absoluteUrl(locale, '/guides')
  const image = g.hero ? [ABS(g.hero.src)] : undefined
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: c.title,
      description: c.description,
      abstract: c.lede,
      image,
      datePublished: g.datePublished,
      dateModified: g.dateModified,
      inLanguage: BCP47[k],
      wordCount: c.words,
      keywords: g.keywords.join(', '),
      articleSection: guideGroupName(k, g.group),
      author: { '@id': `${SITE_URL}/#organization` },
      publisher: { '@id': `${SITE_URL}/#organization` },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      isPartOf: { '@id': `${indexUrl}#collection` },
      about: { '@type': 'Thing', name: g.keywords[0] },
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.hero h1', '.hero .lede'] },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'SPACE8', item: absoluteUrl(locale, '/') },
        { '@type': 'ListItem', position: 2, name: INDEX_NAME[k], item: indexUrl },
        { '@type': 'ListItem', position: 3, name: c.title, item: url },
      ],
    },
  ]
  if (c.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: c.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    })
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}

/** CollectionPage + ItemList + WebSite SearchAction for the index. */
export function buildGuidesIndexGraph(items: GuideSummary[], k: GuideLocaleKey, locale: string) {
  const url = absoluteUrl(locale, '/guides')
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#collection`,
        url,
        name: INDEX_NAME[k],
        inLanguage: BCP47[k],
        isPartOf: { '@id': `${SITE_URL}/#website` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: `${url}?q={search_term_string}` },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'ItemList',
        itemListElement: items.map((g, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: absoluteUrl(locale, `/guides/${g.slug}`),
          name: g.locales[k].title,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'SPACE8', item: absoluteUrl(locale, '/') },
          { '@type': 'ListItem', position: 2, name: INDEX_NAME[k], item: url },
        ],
      },
    ],
  }
}
