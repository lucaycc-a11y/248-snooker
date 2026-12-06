import { getAdminData } from '@/lib/data/getAdmin'
import WalletBetaManager from '@/components/admin/WalletBetaManager'

export const dynamic = 'force-dynamic'

export default async function AdminWalletBetaPage() {
  const admin = await getAdminData()
  const canManage = admin?.role === 'super_admin'

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <header>
        <p className="mt-1 text-sm" style={{ color: 'var(--admin-text-tertiary)' }} data-cms-key="admin.wallet_beta.subtitle">
          名單內的會員可喺會員頁同預訂確認電郵加入 Apple Wallet。超級管理員永遠可以用。
        </p>
      </header>
      <WalletBetaManager canManage={canManage} />
    </div>
  )
}
