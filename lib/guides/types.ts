export type GuideLocaleKey = 'hk' | 'cn' | 'en'
export type GuideGroup = 'learn' | 'skills' | 'life'
export type GuideTopic =
  | 'basics' | 'rules' | 'technique' | 'strategy' | 'practice' | 'equipment'
  | 'groups' | 'dates' | 'family' | 'health' | 'venue' | 'spacepilot'

export type GuideHero = { src: string; w: number; h: number; alt: string }
export type GuideCtaContent = {
  from: string
  title: string
  text: string
  perks: { b: string; t: string }[]
  facts: { k: string; v: string }[]
}
export type GuideFaq = { q: string; a: string }

export type GuideLocaleContent = {
  title: string
  lede: string
  meta: string
  description: string
  heroHtml: string
  bodyHtml: string
  faqs: GuideFaq[]
  h2s: { id: string; t: string }[]
  words: number
  cta: GuideCtaContent | null
  lang: string
}

export type Guide = {
  slug: string
  key: string
  group: GuideGroup
  topic: GuideTopic
  keywords: string[]
  hero: GuideHero | null
  css: string
  datePublished: string
  dateModified: string
  locales: Record<GuideLocaleKey, GuideLocaleContent>
}

export type GuideSummary = {
  slug: string
  group: GuideGroup
  topic: GuideTopic
  keywords: string[]
  hero: GuideHero | null
  related: string[]
  interactive: boolean
  datePublished: string
  dateModified: string
  locales: Record<GuideLocaleKey, { title: string; description: string; meta: string; words: number }>
}

/** Card data passed to the client list (already reduced to one locale). */
export type GuideCard = {
  slug: string
  group: GuideGroup
  topic: GuideTopic
  title: string
  description: string
  meta: string
  keywords: string[]
  heroSrc: string | null
  interactive: boolean
}
