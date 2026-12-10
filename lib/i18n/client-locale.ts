'use client'

import { useEffect, useState } from 'react'

export type UiLocale = 'zh-HK' | 'zh-CN' | 'en'

export function readCookieLocale(): UiLocale {
  if (typeof document === 'undefined') return 'zh-HK'
  const m = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=([^;]+)/)
  const v = m ? decodeURIComponent(m[1]) : ''
  return v === 'en' || v === 'zh-CN' ? v : 'zh-HK'
}

/** Locale from the NEXT_LOCALE cookie, for pages outside [locale]. Starts as zh-HK to match SSR, then updates. */
export function useCookieLocale(): UiLocale {
  const [locale, setLocale] = useState<UiLocale>('zh-HK')
  useEffect(() => {
    setLocale(readCookieLocale())
  }, [])
  return locale
}

export type Copy<T extends string> = Record<UiLocale, Record<T, string>>

/** BCP-47 tag for Intl/toLocaleDateString from an app locale (zh-HK, zh-CN, en). */
export function intlTag(locale: string): string {
  return locale === 'en' ? 'en-HK' : locale === 'zh-CN' ? 'zh-CN' : 'zh-HK'
}
