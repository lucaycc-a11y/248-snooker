import { NextRequest, NextResponse } from 'next/server'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { createClient } from '@/lib/supabase/server'
import { getWalletMember, TIER_DISPLAY } from '@/lib/wallet/shared'
import { buildPkpass, certIdentity, loadSigner } from '@/lib/wallet/pkpass'
import { isWalletEnabled, isWalletSuperAdmin } from '@/lib/wallet/apple-gate'
import { roomName } from '@/lib/member-format'
import { ADDRESS } from '@/lib/site/nap'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Booking = { date: string; start_time: string; end_time: string; table_number: number; status: string }

const day = new Intl.DateTimeFormat('zh-HK', { timeZone: 'Asia/Hong_Kong', month: 'numeric', day: 'numeric' })
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Hong_Kong', hour: '2-digit', minute: '2-digit', hour12: false })
// bookings keeps a date and Hong Kong clock times in separate columns.
const at = (date: string, time: string) => new Date(`${date}T${time}+08:00`)
const startOf = (b: Booking) => at(b.date, b.start_time)
const endOf = (b: Booking) => {
  const end = at(b.date, b.end_time)
  return end > startOf(b) ? end : new Date(end.getTime() + 86_400_000) // runs past midnight
}
const when = (b: Booking) => `${day.format(startOf(b))} ${clock.format(startOf(b))}–${clock.format(endOf(b))}`
const line = (b: Booking) => `${when(b)} · ${roomName(b.table_number, 'zh-HK')}`

async function loadBookings(userId: string): Promise<{ upcoming: Booking[]; past: Booking[] }> {
  const supabase = await createClient()
  const now = new Date()
  const hkDate = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong' }).format(d)
  const base = () =>
    supabase.from('bookings').select('date, start_time, end_time, table_number, status').eq('user_id', userId)
  const [next, last] = await Promise.all([
    // From yesterday, so a booking that runs past midnight still counts.
    base().eq('status', 'confirmed').gte('date', hkDate(new Date(now.getTime() - 86_400_000)))
      .order('date', { ascending: true }).order('start_time', { ascending: true }).limit(10),
    base().in('status', ['confirmed', 'completed']).lte('date', hkDate(now))
      .order('date', { ascending: false }).order('start_time', { ascending: false }).limit(10),
  ])
  if (next.error || last.error) console.error('[wallet/apple-pass] bookings:', next.error ?? last.error)
  return {
    upcoming: ((next.data ?? []) as Booking[]).filter((b) => endOf(b) >= now).slice(0, 2),
    past: ((last.data ?? []) as Booking[]).filter((b) => endOf(b) < now).slice(0, 1),
  }
}

async function templateFiles(tierId: string): Promise<Record<string, Buffer>> {
  const root = path.join(process.cwd(), 'pass-templates', 'membership.pass')
  const files: Record<string, Buffer> = {}
  for (const name of await readdir(root)) {
    if (name.endsWith('.png') && !name.startsWith('artwork-')) files[name] = await readFile(path.join(root, name))
    if (name.endsWith('.lproj')) files[`${name}/pass.strings`] = await readFile(path.join(root, name, 'pass.strings'))
  }
  for (const [scale, suffix] of [['', ''], ['@2x', '@2x'], ['@3x', '@3x']]) {
    const art = await readFile(path.join(root, `artwork-${tierId}${scale}.png`))
    files[`artwork${suffix}.png`] = art
    files[`background${suffix}.png`] = art
  }
  return files
}

/**
 * GET /api/wallet/apple-pass — signed .pkpass for the signed-in member.
 * `?check=1` only reports whether the button should be shown.
 *
 * Env: APPLE_PASS_CERT (PEM with certificate + private key), APPLE_PASS_CERT_PASSWORD,
 * APPLE_WWDR_CERT, APPLE_TEAM_ID. APPLE_PASS_TYPE_ID is read from the certificate when unset.
 */
export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const enabled = user ? await isWalletEnabled(user.id) : false
    if (req.nextUrl.searchParams.get('check') === '1') {
      return NextResponse.json({ enabled, admin: user ? await isWalletSuperAdmin(user.id) : false })
    }
    if (!user) {
      // Opened from an email link: send the browser to sign in, then back here.
      if (req.headers.get('accept')?.includes('text/html')) {
        const login = new URL('/login', req.nextUrl.origin)
        login.searchParams.set('returnUrl', '/api/wallet/apple-pass')
        return NextResponse.redirect(login)
      }
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (!enabled) return NextResponse.json({ error: 'Not available' }, { status: 403 })

    const member = await getWalletMember()
    if (!member?.memberCode) return NextResponse.json({ error: 'Member code not found' }, { status: 404 })

    const { APPLE_PASS_CERT, APPLE_WWDR_CERT, APPLE_PASS_CERT_PASSWORD } = process.env
    if (!APPLE_PASS_CERT || !APPLE_WWDR_CERT) {
      console.error('[wallet/apple-pass] Missing APPLE_PASS_CERT or APPLE_WWDR_CERT')
      return NextResponse.json({ error: 'wallet_not_configured' }, { status: 500 })
    }
    let signer
    try {
      signer = loadSigner(APPLE_PASS_CERT, APPLE_WWDR_CERT, APPLE_PASS_CERT_PASSWORD)
    } catch (err) {
      console.error('[wallet/apple-pass] Certificate error:', err instanceof Error ? err.message : err)
      return NextResponse.json({ error: 'wallet_cert_invalid' }, { status: 500 })
    }
    const identity = certIdentity(signer.cert)
    const passTypeIdentifier = identity.passTypeId ?? process.env.APPLE_PASS_TYPE_ID
    const teamIdentifier = identity.teamId ?? process.env.APPLE_TEAM_ID
    if (!passTypeIdentifier || !teamIdentifier) {
      return NextResponse.json({ error: 'wallet_not_configured' }, { status: 500 })
    }

    const { upcoming, past } = await loadBookings(user.id)
    const [next, after] = upcoming
    const none = 'NONE_VALUE'
    const header = [{ key: 'member', label: 'MEMBER_LABEL', value: member.displayName }]
    const nextField = { key: 'next', label: 'NEXT_LABEL', value: next ? when(next) : none, changeMessage: '%@' }
    const roomField = { key: 'room', label: 'ROOM_LABEL', value: next ? roomName(next.table_number, 'zh-HK') : '—' }
    const afterField = { key: 'after', label: 'AFTER_LABEL', value: after ? when(after) : '—' }
    const lastField = { key: 'last', label: 'LAST_LABEL', value: past[0] ? line(past[0]) : '—' }
    const backFields = [
      { key: 'upcoming', label: 'UPCOMING_LABEL', value: upcoming.length ? upcoming.map(line).join('\n') : none },
      { key: 'recent', label: 'LAST_LABEL', value: past[0] ? line(past[0]) : none },
      { key: 'code', label: 'CODE_LABEL', value: member.memberCode },
      { key: 'points', label: 'POINTS_LABEL', value: String(member.points) },
      { key: 'address', label: 'ADDRESS_LABEL', value: `${ADDRESS.publicZh} ${ADDRESS.unitZh}` },
      { key: 'website', label: 'WEBSITE_LABEL', value: 'https://space8.com.hk' },
    ]
    const barcode = {
      format: 'PKBarcodeFormatQR',
      message: member.memberCode,
      messageEncoding: 'iso-8859-1',
      altText: member.memberCode,
    }

    const passJson = {
      formatVersion: 1,
      passTypeIdentifier,
      teamIdentifier,
      serialNumber: member.memberCode,
      organizationName: 'SPACE8',
      description: 'SPACE8 Member Card',
      backgroundColor: 'rgb(29,15,94)',
      foregroundColor: 'rgb(255,255,255)',
      labelColor: 'rgb(200,190,232)',
      barcodes: [barcode],
      // iOS 27+: full-bleed artwork. Older iOS falls back to `generic`.
      posterGeneric: { headerFields: header, primaryFields: [nextField, roomField], backFields },
      generic: {
        headerFields: header,
        primaryFields: [{ key: 'tier', label: 'TIER_LABEL', value: TIER_DISPLAY[member.tierId].zhHK }],
        secondaryFields: [nextField, roomField],
        auxiliaryFields: [afterField, lastField],
        backFields,
      },
    }

    const files = await templateFiles(member.tierId)
    files['pass.json'] = Buffer.from(JSON.stringify(passJson))
    const buffer = buildPkpass(files, signer)

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.apple.pkpass',
        'Content-Disposition': 'attachment; filename="SPACE8_Member.pkpass"',
        'Content-Length': String(buffer.length),
        'Cache-Control': 'no-store',
      },
    })
  } catch (err) {
    console.error('[wallet/apple-pass] Failed:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
