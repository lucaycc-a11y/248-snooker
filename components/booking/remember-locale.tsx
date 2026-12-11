'use client'

import { useEffect } from 'react'
import { useLocale } from 'next-intl'
import { createClient } from '@/lib/supabase/client'

/** Saves the language a member books in, so the confirmation e-mail uses it. */
export function RememberLocale() {
  const locale = useLocale()

  useEffect(() => {
    const supabase = createClient()
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session || session.user.user_metadata?.locale === locale) return
      // Deferred: calling auth inside this callback can deadlock the client.
      setTimeout(() => { void supabase.auth.updateUser({ data: { locale } }) }, 0)
    })
    return () => data.subscription.unsubscribe()
  }, [locale])

  return null
}
