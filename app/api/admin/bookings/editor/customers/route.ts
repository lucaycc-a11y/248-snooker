import { NextResponse } from 'next/server'
import { withAdminSecurity } from '@/lib/security/admin-wrapper'
import { findCustomers } from '@/lib/cs/core'
import { getLegacyServiceSupabase } from '@/lib/supabase/legacy'

export const POST = withAdminSecurity(async req => {
  const body = await req.json().catch(() => null)
  const query = typeof body?.query === 'string' ? body.query.normalize('NFKC').trim() : ''
  const headers = { 'Cache-Control': 'private, no-store' }
  if (query.length < 2 || query.length > 80) return NextResponse.json({ customers: [] }, { headers })
  const matches = await findCustomers(query)
  if (!matches.length) return NextResponse.json({ customers: [] }, { headers })
  const { data, error } = await getLegacyServiceSupabase().from('users')
    .select('id,is_blacklisted,is_deleted').in('id', matches.map(c => c.id))
  if (error || !data) return NextResponse.json({ error: 'SEARCH_FAILED' }, { status: 503, headers })
  const eligible = new Set(data.filter(row => !row.is_blacklisted && !row.is_deleted).map(row => row.id))
  const customers = matches.filter(c => c.memberCode && eligible.has(c.id)).slice(0, 8)
    .map(({ displayName, memberCode, email, phone }) => ({ displayName, memberCode, email, phone }))
  return NextResponse.json({ customers }, { headers })
}, { rateLimit: { bucket: 'admin_booking_customer_search', max: 90, windowSeconds: 60, identifierType: 'user' } })
