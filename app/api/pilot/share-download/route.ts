import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const TOKEN = /^[0-9a-f]{64}$/i

// GET /api/pilot/share-download?t=<share token>&media=photo|video
// Streams a shared Space Pilot file from this domain as an attachment, so the phone saves it
// directly instead of navigating to the storage host. The share token is the only credential,
// exactly as on the share page.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const token = params.get('t') ?? ''
  const media = params.get('media') === 'video' ? 'video' : 'photo'
  if (!TOKEN.test(token)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!base) {
    return NextResponse.json({ error: 'internal' }, { status: 500 })
  }

  const upstream = await fetch(
    `${base}/functions/v1/pilot-photo?t=${token}&raw=1&download=1${media === 'video' ? '&media=video' : ''}`,
    { cache: 'no-store' },
  ).catch(() => null)

  if (!upstream) return NextResponse.json({ error: 'upstream' }, { status: 502 })
  if (upstream.status === 404 || upstream.status === 410) {
    return NextResponse.json({ error: 'gone' }, { status: upstream.status })
  }
  if (!upstream.ok || !upstream.body) {
    return NextResponse.json({ error: 'upstream' }, { status: 502 })
  }

  const type = upstream.headers.get('content-type') ?? (media === 'video' ? 'video/mp4' : 'image/jpeg')
  const ext = media === 'video' ? 'mp4' : type.includes('png') ? 'png' : 'jpg'
  const headers = new Headers({
    'Content-Type': type,
    'Content-Disposition': `attachment; filename="space8-${media}.${ext}"`,
    'Cache-Control': 'private, no-store',
  })
  const length = upstream.headers.get('content-length')
  if (length) headers.set('Content-Length', length)
  return new Response(upstream.body, { status: 200, headers })
}
