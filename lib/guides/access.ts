import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { guidesPublic } from './config'

async function isActiveAdmin(): Promise<boolean> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return false
  const { data } = await supabase
    .from('admin_users')
    .select('is_active')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .maybeSingle()
  return !!data
}

/** Server-side gate: while the Guides are not public, non-admins get a real 404. */
export async function assertGuidesAccess(): Promise<void> {
  if (guidesPublic()) return
  if (!(await isActiveAdmin())) notFound()
}
