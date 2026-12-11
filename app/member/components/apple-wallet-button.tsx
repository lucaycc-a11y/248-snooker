'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'

const BADGE_SRC = '/wallet/add-to-apple-wallet-zh-hk.svg'

/** "Add to Apple Wallet" on the member page. Admins only; the pass itself installs on iPhone. */
export function AppleWalletButton({ className = '' }: { className?: string }) {
  const t = useTranslations('memberPage')
  const [admin, setAdmin] = useState(false)

  useEffect(() => {
    let alive = true
    fetch('/api/wallet/apple-pass?check=1', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: unknown) => {
        if (alive && typeof j === 'object' && j !== null) setAdmin('admin' in j && j.admin === true)
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  if (!admin) return null
  return (
    <div className={`flex justify-center ${className}`}>
      {/* Plain anchor keeps the session cookie. */}
      <a href="/api/wallet/apple-pass" data-cms-key="memberPage.add_apple_wallet" className="inline-flex min-h-[44px] items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={BADGE_SRC} alt={t('add_apple_wallet')} className="h-12 w-auto" />
      </a>
    </div>
  )
}
