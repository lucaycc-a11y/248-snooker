import { getLegacyServiceSupabase } from '@/lib/supabase/legacy'
import { str, type Row } from '@/lib/data/adminReadHelpers'
import { writeAdminActionLog } from '@/lib/admin/audit'

// Apple Wallet beta list (public.wallet_beta_users). Reads: any admin. Changes: super_admin only, audited.

export type WalletBetaActor = { userId: string; email: string; role: 'super_admin' | 'admin' }
export type WalletBetaReply = { status: number; body: Record<string, unknown> }
export type WalletBetaRow = {
  userId: string
  email: string | null
  displayName: string | null
  memberCode: string | null
  createdAt: string | null
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export async function listWalletBeta(): Promise<WalletBetaReply> {
  try {
    const service = getLegacyServiceSupabase()
    const { data, error } = await service
      .from('wallet_beta_users')
      .select('user_id, created_at')
      .order('created_at', { ascending: false })
    if (error) {
      console.error('[admin/wallet-beta] list failed', error)
      return { status: 500, body: { error: '測試名單載入失敗（資料表可能未建立，請先執行 8.0.74 migration）' } }
    }
    const rows = (data ?? []) as Row[]
    const ids = rows.map((r) => String(r.user_id))
    const byId = new Map<string, Row>()
    if (ids.length > 0) {
      const { data: users } = await service.from('users').select('id, email, display_name, member_code').in('id', ids)
      for (const u of (users ?? []) as Row[]) byId.set(String(u.id), u)
    }
    const list: WalletBetaRow[] = rows.map((r) => {
      const id = String(r.user_id)
      const u = byId.get(id)
      return {
        userId: id,
        email: u ? str(u, ['email']) : null,
        displayName: u ? str(u, ['display_name']) : null,
        memberCode: u ? str(u, ['member_code']) : null,
        createdAt: str(r, ['created_at']),
      }
    })
    return { status: 200, body: { success: true, members: list } }
  } catch (err) {
    console.error('[admin/wallet-beta] GET failed', err)
    return { status: 500, body: { error: '測試名單載入失敗' } }
  }
}

export async function mutateWalletBeta(admin: WalletBetaActor, body: unknown): Promise<WalletBetaReply> {
  try {
    if (admin.role !== 'super_admin') return { status: 403, body: { error: '只有超級管理員可管理測試名單' } }
    if (!isRecord(body) || (body.action !== 'add' && body.action !== 'remove')) {
      return { status: 400, body: { error: 'Invalid body' } }
    }
    const userId = typeof body.userId === 'string' ? body.userId.trim() : ''
    if (!UUID_RE.test(userId)) return { status: 400, body: { error: 'userId 必須是 uuid' } }

    const service = getLegacyServiceSupabase()
    if (body.action === 'add') {
      const { data: existing } = await service.from('users').select('id').eq('id', userId).maybeSingle()
      if (!existing) return { status: 404, body: { error: '找不到該會員' } }
      const { error } = await service.from('wallet_beta_users').insert({ user_id: userId, created_by: admin.userId })
      if (error) {
        if (error.code === '23505') return { status: 409, body: { error: '該會員已在測試名單' } }
        console.error('[admin/wallet-beta] insert failed', error)
        return { status: 500, body: { error: '加入測試名單失敗' } }
      }
    } else {
      const { error } = await service.from('wallet_beta_users').delete().eq('user_id', userId)
      if (error) {
        console.error('[admin/wallet-beta] delete failed', error)
        return { status: 500, body: { error: '移出測試名單失敗' } }
      }
    }

    await writeAdminActionLog({
      adminUserId: admin.userId,
      adminEmail: admin.email,
      actionType: body.action === 'add' ? 'wallet_beta_add' : 'wallet_beta_remove',
      targetTable: 'wallet_beta_users',
      targetId: userId,
      beforeJsonb: null,
      afterJsonb: { user_id: userId, action: body.action },
      riskLevel: 'low',
    })
    return { status: 200, body: { success: true, userId } }
  } catch (err) {
    console.error('[admin/wallet-beta] POST failed', err)
    return { status: 500, body: { error: '測試名單變更失敗' } }
  }
}
