import type { SupabaseClient } from '@supabase/supabase-js'
import { getServiceSupabase } from '@/lib/supabase/service'

const db = () => getServiceSupabase() as unknown as SupabaseClient

/** True when this user is an active super_admin. */
export async function isWalletSuperAdmin(userId: string | null | undefined): Promise<boolean> {
  if (!userId) return false
  try {
    const { data } = await db()
      .from('admin_users')
      .select('role, invite_status')
      .eq('user_id', userId)
      .maybeSingle()
    return data?.role === 'super_admin' && data?.invite_status === 'active'
  } catch (err) {
    console.error('[wallet/apple-gate] admin lookup failed:', err)
    return false
  }
}

/** Apple Wallet is open to super_admins and members on the wallet beta list (public.wallet_beta_users). */
export async function isWalletEnabled(userId: string | null | undefined): Promise<boolean> {
  if (!userId) return false
  if (await isWalletSuperAdmin(userId)) return true
  try {
    const { data, error } = await db().from('wallet_beta_users').select('user_id').eq('user_id', userId).maybeSingle()
    if (error) {
      // Table missing (migration not run yet) or any failure: stay closed.
      console.error('[wallet/apple-gate] beta lookup failed:', error.message)
      return false
    }
    return Boolean(data)
  } catch (err) {
    console.error('[wallet/apple-gate] beta lookup failed:', err)
    return false
  }
}
