'use client'

import { useEffect, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'

const BADGE_SRC = '/wallet/add-to-apple-wallet-zh-hk.svg'

/** "Add to Apple Wallet" (beta) under the member card. Admins only; the pass itself installs on iPhone. */
export function AppleWalletButton({ className = '' }: { className?: string }) {
  const t = useTranslations('memberPage')
  const english = useLocale() === 'en'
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
    <div className={`flex flex-col items-center gap-1.5 ${className}`}>
      {/* Plain anchor keeps the session cookie. */}
      <a href="/api/wallet/apple-pass" data-cms-key="memberPage.add_apple_wallet" className="inline-flex min-h-[44px] items-center">
        {english ? (
          // The Apple badge artwork we hold is Chinese.
          <span className="rounded-[10px] border border-white/40 bg-black px-6 py-3 text-sm font-semibold text-white">{t('add_apple_wallet')}</span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={BADGE_SRC} alt={t('add_apple_wallet')} className="h-12 w-auto" />
        )}
      </a>
      <span className="text-[10px] font-bold tracking-[0.2em] text-white/50">BETA</span>
    </div>
  )
}
