import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getLegacyServiceSupabase } from '@/lib/supabase/legacy'
import { AVATAR_BUCKET, currentAvatarPath } from '@/lib/member/pilot-avatar'
import { avatarAllowed } from '@/lib/member/avatar-gate'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Same-origin portrait image. users.avatar_url points here after a website upload,
// so the bucket can stay private. The ?v= value only busts the browser cache.
export async function GET() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) return new NextResponse(null, { status: 401 })
  if (!(await avatarAllowed(supabase, user.id))) return new NextResponse(null, { status: 403 })

  const service = getLegacyServiceSupabase()
  const path = await currentAvatarPath(service, user.id)
  if (!path) return new NextResponse(null, { status: 404 })

  const file = await service.storage.from(AVATAR_BUCKET).download(path)
  if (file.error || !file.data) return new NextResponse(null, { status: 404 })

  return new NextResponse(await file.data.arrayBuffer(), {
    headers: {
      'Content-Type': file.data.type || 'image/jpeg',
      'Cache-Control': 'private, max-age=300',
    },
  })
}
