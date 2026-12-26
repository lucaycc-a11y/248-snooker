import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getLegacyServiceSupabase } from '@/lib/supabase/legacy'
import { looseRpc, parseMatches, parsePhotos } from '@/lib/member/pilot-rpc'
import { AVATAR_BUCKET, currentAvatarPath } from '@/lib/member/pilot-avatar'
import { avatarAllowed } from '@/lib/member/avatar-gate'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BYTES = 1024 * 1024
// Saved photos never expire (same as the iPad's saved photos).
const NEVER = () => new Date(Date.now() + 100 * 365 * 24 * 3600 * 1000).toISOString()

async function signedInMember() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  return error || !user ? null : { supabase, userId: user.id }
}

const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
const forbidden = () => NextResponse.json({ error: 'forbidden' }, { status: 403 })
const failed = () => NextResponse.json({ error: 'internal' }, { status: 500 })

export async function GET() {
  const member = await signedInMember()
  if (!member) return unauthorized()
  if (!(await avatarAllowed(member.supabase, member.userId))) return forbidden()
  const service = getLegacyServiceSupabase()
  const path = await currentAvatarPath(service, member.userId)
  if (!path) return NextResponse.json({ url: null })
  const signed = await service.storage.from(AVATAR_BUCKET).createSignedUrl(path, 3600)
  if (signed.error) return failed()
  return NextResponse.json({ url: signed.data.signedUrl })
}

// POST body: the JPEG itself (the browser crops and shrinks it first).
// Stored like an iPad portrait (pilot_photos, kind 'avatar', saved) with source 'web',
// then member_set_avatar points users.avatar_url at it so the iPad shows it too.
export async function POST(request: Request) {
  const member = await signedInMember()
  if (!member) return unauthorized()
  if (!(await avatarAllowed(member.supabase, member.userId))) return forbidden()
  if (!(await rateLimit('pilot_avatar', `user:${member.userId}`, 10, 60))) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 })
  }
  const access = await looseRpc(member.supabase)('pilot_my_matches', { p_limit: 1 })
  if (access.error) return failed()
  if (!parseMatches(access.data).enabled) return forbidden()

  const bytes = new Uint8Array(await request.arrayBuffer())
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) {
    return NextResponse.json({ error: 'bad_size' }, { status: 413 })
  }
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return NextResponse.json({ error: 'bad_image' }, { status: 415 })

  const service = getLegacyServiceSupabase()
  const id = crypto.randomUUID()
  // The member's own folder, so storage RLS lets only them read it.
  const path = `${member.userId}/${id}.jpg`
  const uploaded = await service.storage.from(AVATAR_BUCKET).upload(path, bytes, { contentType: 'image/jpeg' })
  if (uploaded.error) {
    console.error('[member/pilot/avatar] upload failed', uploaded.error.message)
    return failed()
  }

  const inserted = await service.from('pilot_photos').insert({
    id,
    device_id: null,
    source: 'web',
    kind: 'avatar',
    storage_path: path,
    owner_user_id: member.userId,
    saved: true,
    expires_at: NEVER(),
  })
  if (inserted.error) {
    console.error('[member/pilot/avatar] photo row failed', inserted.error.message)
    await service.storage.from(AVATAR_BUCKET).remove([path])
    return failed()
  }

  // The iPad agent's function: checks the photo is the member's own saved avatar.
  const set = await looseRpc(member.supabase)('member_set_avatar', { p_photo_id: id })
  if (set.error) {
    console.error('[member/pilot/avatar] member_set_avatar failed', set.error.message)
    return failed()
  }
  return NextResponse.json({ ok: true })
}

// Removes every portrait (website and iPad) and restores the sign-in picture.
export async function DELETE() {
  const member = await signedInMember()
  if (!member) return unauthorized()
  if (!(await avatarAllowed(member.supabase, member.userId))) return forbidden()
  const rpc = looseRpc(member.supabase)
  const list = await rpc('pilot_my_photos', { p_limit: 200 })
  if (list.error) return failed()
  const portraits = parsePhotos(list.data).photos.filter((p) => p.kind === 'avatar')

  // Clear the database first: if storage removal fails later, no row points at a missing file.
  const cleared = await rpc('member_clear_avatar')
  if (cleared.error) {
    console.error('[member/pilot/avatar] member_clear_avatar failed', cleared.error.message)
    return failed()
  }
  if (portraits.length > 0) {
    const removed = await getLegacyServiceSupabase()
      .storage.from(AVATAR_BUCKET)
      .remove(portraits.map((p) => p.path))
    if (removed.error) console.error('[member/pilot/avatar] remove failed', removed.error.message)
  }
  return NextResponse.json({ ok: true })
}
