import { getLegacyRouteHandlerClient } from '@/lib/supabase/legacy'

import { type MemberDashboardData } from './memberRedesignTypes'

// ════════════════════════════════════════════════════════════════════════════
// getMemberDashboardData — Fetch member profile for redesigned /member page
// Returns null if unauthenticated
// ════════════════════════════════════════════════════════════════════════════

export async function getMemberDashboardData(
  { includeUnread = true }: { includeUnread?: boolean } = {},
): Promise<MemberDashboardData | null> {
  const supabase = await getLegacyRouteHandlerClient()

  // SECURITY: Use getUser() not getSession() for server-side auth decisions
  // getSession() reads cookies which can be forged; getUser() validates with auth server
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return null
  }

  // Fetch profile with points, tier, member_code
  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('id, display_name, email, phone, tier, points, member_code, gender, birthday_set')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    throw new Error(`Profile fetch failed: ${profileError?.message ?? 'no profile'}`)
  }

  // Count unread notifications (inbox)
  // Graceful degradation: if the admin_notifications table doesn't exist yet,
  // default to 0 unread notifications rather than crashing the page
  let unreadCount = 0
  if (includeUnread) {
    try {
      const { count, error: notifError } = await supabase
        .from('admin_notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('read', false)

      if (notifError) {
        console.warn('[getMemberRedesign] admin_notifications query failed:', notifError.message)
      } else {
        unreadCount = count ?? 0
      }
    } catch (err) {
      // Table doesn't exist or query failed — graceful degradation to 0 unread
      console.warn('[getMemberRedesign] admin_notifications query threw:', err)
    }
  }

  return {
    profile: {
      id: profile.id,
      display_name: profile.display_name,
      email: profile.email,
      phone: profile.phone,
      tier: profile.tier ?? 'amateur',
      points: profile.points ?? 0,
      member_code: profile.member_code ?? '',
      unread_notifications: unreadCount ?? 0,
      gender: profile.gender,
      birthday_set: profile.birthday_set ?? false,
    },
  }
}
