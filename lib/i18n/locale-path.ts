// Unprefixed paths are always zh-HK (localeDetection is off), so a hardcoded "/book" drops an English or
// Simplified Chinese visitor back to Traditional Chinese.

const PREFIXED = /^\/(en|zh-CN)(?=\/|$)/

/** `path` in the given language. */
export function localePath(locale: string, path: string): string {
  return locale === 'en' || locale === 'zh-CN' ? `/${locale}${path}` : path
}

/** `path` in the language of the page the browser is on. For client code on pages under app/[locale]. */
export function keepLocale(path: string): string {
  if (typeof window === 'undefined') return path
  return `${window.location.pathname.match(PREFIXED)?.[0] ?? ''}${path}`
}
