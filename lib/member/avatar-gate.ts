import { createClient } from '@/lib/supabase/server'

// Website portrait change/delete is rolled out to admins first.
// To open it to every member, set AVATAR_ADMIN_ONLY to false (and nothing else).
export const AVATAR_ADMIN_ONLY = false

type ServerClient = Awaited<ReturnType<typeof createClient>>

/** True when the signed-in user may use the website portrait feature. */
export async function avatarAllowed(supabase: ServerClient, userId: string): Promise<boolean> {
  if (!AVATAR_ADMIN_ONLY) return true
  const { data } = await supabase
    .from('admin_users')
    .select('is_active')
    .eq('user_id', userId)
    .eq('is_active', true)
    .maybeSingle()
  return !!data
}
