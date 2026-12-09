import type { Guide, GuideCard, GuideLocaleKey, GuideSummary } from './types'
import indexJson from '@/content/guides/index.json'

const INDEX = indexJson as unknown as GuideSummary[]

export function localeKey(locale: string): GuideLocaleKey {
  if (locale === 'zh-HK') return 'hk'
  if (locale === 'zh-CN') return 'cn'
  return 'en'
}

export function getGuideIndex(): GuideSummary[] {
  return INDEX
}

export function getGuideSummary(slug: string): GuideSummary | null {
  return INDEX.find((g) => g.slug === slug) ?? null
}

export async function getGuide(slug: string): Promise<Guide | null> {
  if (!/^(learn|skills|life)-\d{2}-[a-z0-9-]+$/.test(slug)) return null
  if (!getGuideSummary(slug)) return null
  const mod = (await import(`@/content/guides/${slug}.json`)) as { default: unknown }
  return mod.default as Guide
}

export function toCard(g: GuideSummary, locale: string): GuideCard {
  const k = localeKey(locale)
  return {
    slug: g.slug,
    group: g.group,
    topic: g.topic,
    title: g.locales[k].title,
    description: g.locales[k].description,
    meta: g.locales[k].meta,
    keywords: g.keywords,
    heroSrc: g.hero?.src ?? null,
    interactive: g.interactive,
  }
}

/** Previous / next guide inside the same group, in reading order. */
export function neighbours(slug: string): { prev: GuideSummary | null; next: GuideSummary | null } {
  const me = getGuideSummary(slug)
  if (!me) return { prev: null, next: null }
  const sameGroup = INDEX.filter((g) => g.group === me.group)
  const i = sameGroup.findIndex((g) => g.slug === slug)
  return { prev: i > 0 ? sameGroup[i - 1] : null, next: i >= 0 && i < sameGroup.length - 1 ? sameGroup[i + 1] : null }
}
