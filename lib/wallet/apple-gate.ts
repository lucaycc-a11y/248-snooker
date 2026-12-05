import type { SupabaseClient } from '@supabase/supabase-js'
import { getServiceSupabase } from '@/lib/supabase/service'
import { isAdminUserId } from '@/lib/feature/v802'

/** Admins always; everyone once app version 8.0.73 is released from /admin/versions. */
export async function isWalletEnabled(userId: string): Promise<boolean> {
  if (await isAdminUserId(userId)) return true
  try {
    const { data } = await (getServiceSupabase() as unknown as SupabaseClient)
      .from('app_versions')
      .select('released_at')
      .eq('version', '8.0.73')
      .maybeSingle()
    return Boolean(data && new Date(data.released_at as string).getTime() <= Date.now())
  } catch {
    return false
  }
}
