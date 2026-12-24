import type { SupabaseClient } from '@supabase/supabase-js'

// A member's Space Pilot portrait is the newest of:
//  - <user id>/avatar.jpg, uploaded on the website, and
//  - the latest kind='avatar' photo saved from an iPad.

export const AVATAR_BUCKET = 'pilot-photos'
export const AVATAR_FILE = 'avatar.jpg'

export async function currentAvatarPath(service: SupabaseClient, userId: string): Promise<string | null> {
  const [files, photo] = await Promise.all([
    service.storage.from(AVATAR_BUCKET).list(userId, { search: AVATAR_FILE, limit: 1 }),
    service
      .from('pilot_photos')
      .select('storage_path, created_at')
      .eq('owner_user_id', userId)
      .eq('kind', 'avatar')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])
  if (files.error) console.error('[pilot-avatar] list failed', files.error.message)
  if (photo.error) console.error('[pilot-avatar] photo lookup failed', photo.error.message)

  const file = files.data?.find((f) => f.name === AVATAR_FILE)
  const fileAt = file ? Date.parse(file.updated_at ?? file.created_at ?? '') || 0 : -1
  const row = photo.data as { storage_path?: unknown; created_at?: unknown } | null
  const rowPath = typeof row?.storage_path === 'string' ? row.storage_path : null
  const rowAt = rowPath && typeof row?.created_at === 'string' ? Date.parse(row.created_at) : -1

  if (rowPath && rowAt > fileAt) return rowPath
  return file ? `${userId}/${AVATAR_FILE}` : null
}
