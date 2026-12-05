import { getAdminData } from '@/lib/data/getAdmin'

/** Apple Wallet is limited to the signed-in super_admin; releasing an app version does not open it. */
export async function isWalletEnabled(): Promise<boolean> {
  try {
    return (await getAdminData())?.role === 'super_admin'
  } catch (err) {
    console.error('[wallet/apple-gate] admin lookup failed:', err)
    return false
  }
}
