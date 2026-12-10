import { createClient } from '@/lib/supabase/server'
import { requireActiveAdmin } from '@/lib/uat/admin-auth'
import { demoPublic } from './demo-release'

/** Server-side check: everyone once released, active admins before that. Fails closed. */
export async function canSeeDemo(): Promise<boolean> {
  if (demoPublic()) return true
  try {
    return (await requireActiveAdmin(await createClient())).isAdmin
  } catch {
    return false
  }
}
