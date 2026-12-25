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

// Separate role-specific lookup: do not broaden or change the existing admin gate.
// whoami resolves the authenticated user with getAdminData(), including active invite status.
const lookupSuperAdmin = async (userId: string | null): Promise<boolean> => {
  if (!userId) return false
  try {
    const res = await fetch('/api/admin/whoami', { cache: 'no-store' })
    if (!res.ok) return false
    const result: unknown = await res.json()
    return typeof result === 'object' && result !== null &&
      'isAdmin' in result && result.isAdmin === true &&
      'role' in result && result.role === 'super_admin'
  } catch {
    return false
  }
}

export function useIsAdmin(): boolean {
  return useAdminPreview(lookup)
}

export function useIsSuperAdmin(): boolean {
  return useAdminPreview(lookupSuperAdmin)
}

function useAdminPreview(check: (userId: string | null) => Promise<boolean>): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => {
    let alive = true
    let currentUser: string | null = null
    let revision = 0
    const supabase = createClient()
    // INITIAL_SESSION is emitted with the locally stored session. The hook
    // never calls the admin API for a visitor without a session.
    const refresh = () => {
      const run = ++revision
      void check(currentUser).then(value => {
        if (alive && run === revision) setOn(value)
      })
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const userId = session?.user.id ?? null
      if (currentUser !== userId) setOn(false)
      currentUser = userId
      refresh()
    })
    // A role may have been changed while the tab was in the background.
    if (check === lookupSuperAdmin) window.addEventListener('focus', refresh)
    return () => {
      alive = false
      subscription.unsubscribe()
      if (check === lookupSuperAdmin) window.removeEventListener('focus', refresh)
    }
  }, [check])
  return on
}
