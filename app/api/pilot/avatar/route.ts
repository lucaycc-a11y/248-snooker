import { NextResponse } from 'next/server'
import { getLegacyServiceSupabase } from '@/lib/supabase/legacy'
import { AVATAR_BUCKET, currentAvatarPath } from '@/lib/member/pilot-avatar'
import { clientIp, rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// GET /api/pilot/avatar?user=<uuid> with x-pilot-token — a venue iPad fetches the
// portrait of a member who allowed photos, right after they check in.
export async function GET(request: Request) {
  if (!(await rateLimit('pilot_device_avatar', `ip:${clientIp(request)}`, 60, 60))) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 })
  }
  const token = request.headers.get('x-pilot-token') ?? ''
  const userId = (new URL(request.url).searchParams.get('user') ?? '').toLowerCase()
  if (!token || !UUID.test(userId)) return NextResponse.json({ error: 'bad_request' }, { status: 400 })

  const service = getLegacyServiceSupabase()
  const device = await service.rpc('pilot_device_id', { p_token: token })
  if (device.error || !device.data) return NextResponse.json({ error: 'BAD_DEVICE' }, { status: 401 })

  const consent = await service.from('pilot_consents').select('photo_consent').eq('user_id', userId).maybeSingle()
  const allowed = (consent.data as { photo_consent?: unknown } | null)?.photo_consent === true
  if (!allowed) return NextResponse.json({ error: 'NO_CONSENT' }, { status: 403 })

  const path = await currentAvatarPath(service, userId)
  if (!path) return new NextResponse(null, { status: 204 })
  const file = await service.storage.from(AVATAR_BUCKET).download(path)
  if (file.error) return NextResponse.json({ error: 'internal' }, { status: 500 })
  return new NextResponse(await file.data.arrayBuffer(), {
    headers: { 'Content-Type': file.data.type || 'image/jpeg', 'Cache-Control': 'no-store' },
  })
}
