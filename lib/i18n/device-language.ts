import { DEFAULT_LOCALE, isLocaleEnabled, type Locale } from '@/i18n/enabled-locales'

const PREFERENCE_KEY = 'space8-language-preference'

/** Map the primary browser language to a supported locale; unsupported = zh-HK. */
export function deviceLocale(language: string): Locale {
  const tag = language.toLowerCase().replaceAll('_', '-')
  const parts = tag.split('-')
  let locale: Locale = DEFAULT_LOCALE
  if (parts[0] === 'en') locale = 'en'
  if (parts[0] === 'zh' && (parts.includes('hans') || (!parts.includes('hant') && ['cn', 'sg', 'my'].some(region => parts.includes(region))))) {
    locale = 'zh-CN'
  }
  return isLocaleEnabled(locale) ? locale : DEFAULT_LOCALE
}

export function rememberLanguage(locale: string): void {
  if (!isLocaleEnabled(locale) || typeof window === 'undefined') return
  try { window.localStorage.setItem(PREFERENCE_KEY, locale) } catch { /* unavailable storage */ }
}

export function preferredLanguage(): Locale {
  try {
    const saved = window.localStorage.getItem(PREFERENCE_KEY)
    if (saved && isLocaleEnabled(saved)) return saved
    const locale = deviceLocale(navigator.languages?.[0] || navigator.language || '')
    rememberLanguage(locale)
    return locale
  } catch {
    return DEFAULT_LOCALE
  }
}
