import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getLegacyServiceSupabase } from '@/lib/supabase/legacy'
import { looseRpc, parseMatches, parsePhotos } from '@/lib/member/pilot-rpc'
import { AVATAR_BUCKET, AVATAR_FILE, currentAvatarPath } from '@/lib/member/pilot-avatar'
import { avatarAllowed } from '@/lib/member/avatar-gate'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BYTES = 1024 * 1024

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
export async function POST(request: Request) {
  const member = await signedInMember()
  if (!member) return unauthorized()
  if (!(await avatarAllowed(member.supabase, member.userId))) return forbidden()
  if (!(await rateLimit('pilot_avatar', `user:${member.userId}`, 10, 60))) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 })
  }
  const access = await looseRpc(member.supabase)('pilot_my_matches', { p_limit: 1 })
  if (access.error) return failed()
  if (!parseMatches(access.data).enabled) return NextResponse.json({ error: 'forbidden' }, { status: 403 })

  const bytes = new Uint8Array(await request.arrayBuffer())
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) {
    return NextResponse.json({ error: 'bad_size' }, { status: 413 })
  }
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return NextResponse.json({ error: 'bad_image' }, { status: 415 })

  const { error } = await getLegacyServiceSupabase()
    .storage.from(AVATAR_BUCKET)
    .upload(`${member.userId}/${AVATAR_FILE}`, bytes, { contentType: 'image/jpeg', upsert: true, cacheControl: '0' })
  if (error) {
    console.error('[member/pilot/avatar] upload failed', error.message)
    return failed()
  }

  // Point users.avatar_url at the same-origin image route. ?v= only busts caches.
  const set = await looseRpc(member.supabase)('member_set_avatar', {
    p_avatar_url: `/api/member/pilot/avatar/image?v=${Date.now()}`,
  })
  if (set.error) {
    console.error('[member/pilot/avatar] member_set_avatar failed', set.error.message)
    return failed()
  }
  return NextResponse.json({ ok: true })
}

// Removes the website portrait and every portrait saved from an iPad.
export async function DELETE() {
  const member = await signedInMember()
  if (!member) return unauthorized()
  if (!(await avatarAllowed(member.supabase, member.userId))) return forbidden()
  const rpc = looseRpc(member.supabase)
  const list = await rpc('pilot_my_photos', { p_limit: 200 })
  if (list.error) return failed()
  const portraits = parsePhotos(list.data).photos.filter((p) => p.kind === 'avatar')

  const removed = await getLegacyServiceSupabase()
    .storage.from(AVATAR_BUCKET)
    .remove([`${member.userId}/${AVATAR_FILE}`, ...portraits.map((p) => p.path)])
  if (removed.error) {
    console.error('[member/pilot/avatar] remove failed', removed.error.message)
    return failed()
  }
  // Clears users.avatar_url (back to the Google picture, if any) and soft-deletes the iPad portraits.
  const cleared = await rpc('member_clear_avatar')
  if (cleared.error) {
    console.error('[member/pilot/avatar] member_clear_avatar failed', cleared.error.message)
    return failed()
  }
  return NextResponse.json({ ok: true })
}
