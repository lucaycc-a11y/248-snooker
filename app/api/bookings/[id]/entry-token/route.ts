import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getServiceSupabase } from '@/lib/supabase/service'
import { rateLimit } from '@/lib/rate-limit'
import { BOOKING_QR_ENTRY_LEAD_MINUTES } from '@/lib/door/access-window'
import { ENTRY_TOKEN_TTL_SECONDS, signEntryToken } from '@/lib/qr/entry-token'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// GET /api/bookings/[id]/entry-token
// Issues a short-lived signed door token (S8T1.…) for the signed-in owner of a
// confirmed booking, only around its entry window. The client re-fetches it
// before `expiresIn` runs out and renders it as the QR.
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  if (!UUID_RE.test(id)) return NextResponse.json({ error: 'not_found' }, { status: 404 })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  if (!(await rateLimit('entry_token', `user:${user.id}`, 30, 60))) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 })
  }

  const { data: booking } = await getServiceSupabase()
    .from('bookings')
    .select('id, user_id, status, start_time, end_time')
    .eq('id', id)
    .maybeSingle()

  // Same 404 for "not yours" and "does not exist", so ids cannot be probed.
  if (!booking || booking.user_id !== user.id) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  if (booking.status !== 'confirmed') return NextResponse.json({ error: 'not_confirmed' }, { status: 409 })

  const now = Date.now()
  const opens = new Date(booking.start_time).getTime() - BOOKING_QR_ENTRY_LEAD_MINUTES * 60 * 1000
  const closes = new Date(booking.end_time).getTime()
  if (now < opens || now > closes) {
    return NextResponse.json({ error: 'outside_entry_window', opensAt: new Date(opens).toISOString() }, { status: 409 })
  }

  try {
    const token = signEntryToken(booking.id, user.id)
    return NextResponse.json(
      { token, expiresIn: ENTRY_TOKEN_TTL_SECONDS },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch {
    console.error('[entry-token] QR_SECRET missing or too short')
    return NextResponse.json({ error: 'unavailable' }, { status: 503 })
  }
}
