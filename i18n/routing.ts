import { defineRouting } from 'next-intl/routing'
import { ALL_LOCALES, DEFAULT_LOCALE, type EnabledLocale } from './enabled-locales'

export const routing = defineRouting({
  // All locales are routable so admins can preview closed ones (zh-CN, en) with the
  // new wording. middleware.ts redirects non-admins from closed locales to zh-HK.
  // zh-HK = no prefix (space8.com.hk/)
  locales: ALL_LOCALES as unknown as string[],
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: 'as-needed',
  // Keep canonical routes independent of cookies and Accept-Language. The
  // client homepage chooses device language once, preserving explicit locale
  // links and server responses for crawlers.
  localeDetection: false,
})

export type Locale = EnabledLocale
