import { NextResponse } from 'next/server'
import { getAdminData } from '@/lib/data/getAdmin'
import { listWalletBeta, mutateWalletBeta } from '@/lib/admin/wallet-beta'

// Apple Wallet beta list. Reads: any admin. Changes: super_admin only (enforced in the lib).

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const admin = await getAdminData()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const r = await listWalletBeta()
  return NextResponse.json(r.body, { status: r.status })
}

export async function POST(req: Request) {
  const admin = await getAdminData()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body: unknown = await req.json().catch(() => null)
  const r = await mutateWalletBeta(admin, body)
  return NextResponse.json(r.body, { status: r.status })
}
