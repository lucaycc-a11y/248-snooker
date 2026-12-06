import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isWalletSuperAdmin } from '@/lib/wallet/apple-gate'
import { getResend } from '@/lib/resend/client'
import { renderEmailLayout } from '@/lib/resend/layout'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** POST — super_admin only. Emails the Apple Wallet button to the signed-in user's own address. */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!(await isWalletSuperAdmin(user.id))) return NextResponse.json({ error: 'Not available' }, { status: 403 })
    if (!user.email) return NextResponse.json({ error: 'No email on account' }, { status: 400 })

    // The link points at the deployment that sent it, so preview tests stay on preview.
    const origin = req.nextUrl.origin
    const passUrl = `${origin}/api/wallet/apple-pass`
    const html = renderEmailLayout({
      locale: 'zh-HK',
      title: '你的 SPACE8 會員卡',
      preheader: '加入 Apple Wallet',
      bodyHtml: `<p style="margin:0 0 20px;text-align:center;color:#ffffff;">用 iPhone 撳下面個掣，將會員卡加入 Apple Wallet。<br>如果未登入，會先叫你登入。</p>
<p style="margin:0;text-align:center;"><a href="${passUrl}"><img src="${origin}/wallet/add-to-apple-wallet-zh-hk.png" alt="加入 Apple Wallet" height="48" style="height:48px;width:auto;border:0;"></a></p>
<p style="margin:20px 0 0;text-align:center;font-size:12px;"><a href="${passUrl}" style="color:#9ca3af;">加入 Apple Wallet</a></p>`,
      footerHtml: '測試電郵，只寄給你本人',
    })

    const { error } = await getResend().emails.send({
      from: 'Space8 <no-reply@space8.com.hk>',
      to: user.email,
      subject: '【測試】SPACE8 會員卡 — 加入 Apple Wallet',
      html,
    })
    if (error) {
      console.error('[wallet/test-email] send failed:', error.message)
      return NextResponse.json({ error: 'send_failed' }, { status: 502 })
    }
    return NextResponse.json({ ok: true, to: user.email })
  } catch (err) {
    console.error('[wallet/test-email] Failed:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
