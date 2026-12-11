/** The Space Pilot customer guide: a page of its own, pinned to the top of the Blog. */
export const PILOT_GUIDE_PATH = '/blog/space-pilot-guide'

/** Locales that have a guide file in content/pilot-guide. */
export const PILOT_GUIDE_LOCALES = ['zh-HK', 'zh-CN', 'en']

export const pilotGuideHref = (locale: string): string => (locale === 'zh-HK' ? PILOT_GUIDE_PATH : `/${locale}${PILOT_GUIDE_PATH}`)
