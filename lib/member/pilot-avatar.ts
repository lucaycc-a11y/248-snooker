import type { SupabaseClient } from '@supabase/supabase-js'

// A member's Space Pilot portrait is their newest live kind='avatar' photo in
// pilot_photos, whether the iPad took it (source 'ipad') or the member uploaded
// it on the website (source 'web'). users.avatar_url points at the same photo
// (set by member_set_avatar), so the website and the iPad show the same picture.

export const AVATAR_BUCKET = 'pilot-photos'

export async function currentAvatarPath(service: SupabaseClient, userId: string): Promise<string | null> {
  const photo = await service
    .from('pilot_photos')
    .select('storage_path')
    .eq('owner_user_id', userId)
    .eq('kind', 'avatar')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (photo.error) console.error('[pilot-avatar] photo lookup failed', photo.error.message)
  const row = photo.data as { storage_path?: unknown } | null
  return typeof row?.storage_path === 'string' ? row.storage_path : null
}
