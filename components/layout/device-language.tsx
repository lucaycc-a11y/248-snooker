'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { DEFAULT_LOCALE } from '@/i18n/enabled-locales'
import { preferredLanguage } from '@/lib/i18n/device-language'

/**
 * Browser-only language selection on the unprefixed homepage.
 * Explicit locale URLs and deep links are never redirected; server HTML
 * and canonical URLs remain deterministic for search engines.
 */
export function DeviceLanguage() {
  const pathname = usePathname()
  useEffect(() => {
    if (pathname !== '/') return
    const locale = preferredLanguage()
    if (locale !== DEFAULT_LOCALE) {
      window.location.replace('/' + locale + window.location.search + window.location.hash)
    }
  }, [pathname])
  return null
}
