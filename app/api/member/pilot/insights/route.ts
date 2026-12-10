import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { MATCH_LIMIT, rackStats } from '@/lib/member/pilot-racks'
import { looseRpc, parseInsights, parseMatches } from '@/lib/member/pilot-rpc'

export const dynamic = 'force-dynamic'

// GET /api/member/pilot/insights — rivals, monthly progress and yearly recap for the signed-in member.
// Admin-only beta: returns { enabled: false } for everyone else.
export async function GET() {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const rpc = looseRpc(supabase)
  const [{ data, error }, matchesRes] = await Promise.all([rpc('pilot_my_insights'), rpc('pilot_my_matches', { p_limit: MATCH_LIMIT })])
  if (error) {
    console.error('[member/pilot/insights] rpc failed', error.message)
    return NextResponse.json({ error: 'internal' }, { status: 500 })
  }
  const insights = parseInsights(data)
  if (!insights) return NextResponse.json({ enabled: false })
  // Rack numbers are an extra: without them the match figures still show.
  const racks = matchesRes.error ? null : rackStats(parseMatches(matchesRes.data).matches, insights.year)
  return NextResponse.json({ ...insights, racks })
}
