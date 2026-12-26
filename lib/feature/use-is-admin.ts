'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { createAdminPreviewLookup } from './admin-preview-lookup'

// This only controls optional preview links. The API and protected routes
// still verify active admin status on the server.
const lookup = createAdminPreviewLookup(async () => {
  const res = await fetch('/api/member/check-admin', { cache: 'no-store' })
  if (!res.ok) return false
  const result: unknown = await res.json()
  return typeof result === 'object' && result !== null &&
    'isAdmin' in result && result.isAdmin === true
})

export function useIsAdmin(): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => {
    let alive = true
    let currentUser: string | null = null
    let revision = 0
    const supabase = createClient()
    // INITIAL_SESSION is emitted with the locally stored session. The hook
    // never calls the admin API for a visitor without a session.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const userId = session?.user.id ?? null
      if (currentUser !== userId) setOn(false)
      currentUser = userId
      const run = ++revision
      void lookup(userId).then(value => {
        if (alive && run === revision) setOn(value)
      })
    })
    return () => {
      alive = false
      subscription.unsubscribe()
    }
  }, [])
  return on
}
