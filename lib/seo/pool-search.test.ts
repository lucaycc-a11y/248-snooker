import { describe, it, expect } from 'vitest'
import { getFaqJsonLd, HOMEPAGE_FAQ_IDS } from '@/components/landing/faqData'
import { getGuideIndex, getGuide, localeKey, toCard } from '@/lib/guides/data'
import hk from '@/messages/zh-HK.json'
import cn from '@/messages/zh-CN.json'
import en from '@/messages/en.json'

describe.each([['zh-HK', hk], ['zh-CN', cn], ['en', en]] as const)('%s pool search', (locale, messages) => {
  it('keeps home answers linked to published guides and strips Markdown from schema', () => {
    const faq: Record<string, string> = messages.faq
    const data = getFaqJsonLd(key => faq[key], HOMEPAGE_FAQ_IDS)
    expect(data.mainEntity.length).toBe(HOMEPAGE_FAQ_IDS.length)
    for (const item of data.mainEntity) {
      expect(item.name).toBeTruthy()
      expect(item.acceptedAnswer.text).not.toContain('](')
    }
    const slugs = getGuideIndex().map(g => g.slug)
    for (const match of Object.values(faq).join(' ').matchAll(/\]\(\/blog\/([^)]+)\)/g)) {
      expect([...slugs, 'space-pilot-guide']).toContain(match[1])
    }
    expect(faq.faq_pricing_a).toContain('/#pricing-title')
  })

  it('matches 8 pool searches and keeps article headings in sync with cards', async () => {
    const results = getGuideIndex().filter(g => g.keywords.includes('8 pool'))
    expect(results.length).toBeGreaterThanOrEqual(3)
    for (const summary of results) {
      const card = toCard(summary, locale)
      const article = await getGuide(card.slug)
      const copy = article?.locales[localeKey(locale)]
      expect(copy?.heroHtml).toContain('<h1>' + card.title + '</h1>')
      expect(copy?.description).toBe(card.description)
      expect(article?.dateModified).toBe(summary.dateModified)
    }
  })
})
