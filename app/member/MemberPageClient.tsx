'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowUpRight, CalendarPlus, ChevronRight, CircleHelp, Coins, Inbox, Settings, Trophy, Wallet, type LucideIcon } from 'lucide-react'
import { useIsSuperAdmin } from '@/lib/feature/use-is-admin'
import type { PointsSummary, WalletApiResponse, InboxUnreadCountResponse } from '@/lib/member-contracts'
import dynamic from 'next/dynamic'
import { type MemberDashboardData } from '@/lib/data/memberRedesignTypes'
import { AppleWalletButton } from './components/apple-wallet-button'
import { MemberCardPremier } from './components/MemberCardPremier'
import { MemberVenueAddress } from './components/MemberVenueAddress'
import { HorizontalActionTiles } from './components/HorizontalActionTiles'
import { PilotGuideCta } from '@/components/guides/pilot-guide-cta'
import { MemberLanguage } from '@/components/member/member-language'

// Lazy load below-fold components
const UpcomingBookingCard = dynamic(
  () => import('./components/UpcomingBookingCard').then(mod => ({ default: mod.UpcomingBookingCard })),
  { ssr: false }
)
const PastBookingsList = dynamic(
  () => import('./components/PastBookingsList').then(mod => ({ default: mod.PastBookingsList })),
  { ssr: false }
)
const BottomLinks = dynamic(
  () => import('./components/BottomLinks').then(mod => ({ default: mod.BottomLinks })),
  { ssr: false }
)

// ════════════════════════════════════════════════════════════════════════════
// MemberPageClient — Uber Account-style layout
// Mobile (<md): single column stack
// Tablet (md–lg): card capped at 480px, centered; content below
// Desktop (lg+): left = member card (sticky), right = actions + bookings
// ════════════════════════════════════════════════════════════════════════════

type Props = {
  initialData: MemberDashboardData
}

export function MemberPageClient({ initialData }: Props) {
    const tx = useTranslations()
  const t = useTranslations('member')
  const { profile } = initialData
  const isSuperAdmin = useIsSuperAdmin()

  // UI-only preview: the authenticated super_admin role must be verified.
  // Ordinary members retain the original page and never mount preview fetches.
  if (isSuperAdmin) return <AdminAccountPreview initialData={initialData} />

  return (
    <div className="lg-page relative min-h-screen overflow-x-clip bg-gradient-to-br from-[#05070C] via-[#0A0D12] to-[#0F131C]">
      {/* Ambient light taken from the member card, refracted by the glass below */}
      <div className="lg-ambient" aria-hidden="true">
        <i className="a" />
        <i className="b" />
        <i className="c" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0A0D12]/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex items-center justify-between">
            <a
              href="/"
              className="text-white/60 transition-colors hover:text-white"
              aria-label={tx("memberExtra.back_home")}
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </a>
            <h1 className="text-lg font-medium text-white">
              {t('dashboard.greeting', { name: profile.display_name ?? tx("memberExtra.member_word") })}
            </h1>
            <div className="w-6" />
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="relative z-[1] mx-auto max-w-7xl pb-8">
        {/* Two-column layout on lg+; centered card on md; single column below md */}
        <div className="lg:grid lg:grid-cols-[minmax(0,440px)_1fr] lg:items-start lg:gap-8 lg:px-8 lg:pt-8">

          {/* LEFT — Member card (sticky on desktop, centered+capped on tablet) */}
          <div className="lg:sticky lg:top-[73px]">
            <div className="px-4 pt-4 sm:pt-6 md:mx-auto md:max-w-[480px] lg:mx-0 lg:max-w-none lg:px-0 lg:pt-0">
              <MemberCardPremier profile={profile} />
              <AppleWalletButton className="mt-3" />
              {/* Desktop: under the card (sticky left column). Mobile: at the very bottom, see below. */}
              <MemberVenueAddress className="hidden lg:block" />
              {/* Phone/tablet: one-line address above the quick actions. */}
              <MemberVenueAddress compact className="lg:hidden" />
            </div>
          </div>

          {/* RIGHT — Actions + bookings */}
          <div className="mt-6 space-y-6 md:mx-auto md:max-w-[480px] lg:mx-0 lg:mt-0 lg:max-w-none">
            {/* Action tiles — no section heading */}
            <section>
              <HorizontalActionTiles />
              <PilotGuideCta variant="row" className="mx-4 mt-3" />
            </section>

            {/* Upcoming Booking - Hidden */}
            {/* <section>
              <div className="mb-3 px-4">
                <h2 className="text-sm font-medium uppercase tracking-wide text-white/60">{t('dashboard.upcoming')}</h2>
              </div>
              <div className="px-4">
                <UpcomingBookingCard userId={profile.id} profile={profile} />
              </div>
            </section> */}

            {/* Past Bookings */}
            <section>
              <div className="mb-3 px-4">
                <h2 className="text-sm font-medium uppercase tracking-wide text-white/60">{t('dashboard.history')}</h2>
              </div>
              <div className="px-4">
                <PastBookingsList userId={profile.id} />
              </div>
            </section>

            {/* Bottom Links */}
            <section className="px-4 pt-4">
              <BottomLinks />
            </section>

            <MemberLanguage className="px-4 pb-8" />
          </div>

        </div>
      </div>
    </div>
  )
}


// SPACE8 account preview — original brand palette, real member data, no
// changes to membership tiers, wallet rules, booking permissions or public UI.
function AdminAccountPreview({ initialData }: Props) {
  const tx = useTranslations()
  const locale = useLocale()
  const { profile } = initialData
  const [summary, setSummary] = useState<PointsSummary | null>(null)
  const [wallet, setWallet] = useState<number | null>(null)
  const [unread, setUnread] = useState<number | null>(null)

  useEffect(() => {
    let controller: AbortController | undefined
    async function refresh() {
      controller?.abort()
      const request = new AbortController()
      controller = request
      const get = async <T,>(url: string): Promise<T | null> => {
        try {
          const res = await fetch(url, { cache: 'no-store', signal: request.signal })
          return res.ok ? await res.json() as T : null
        } catch {
          return null
        }
      }
      const [points, balance, inbox] = await Promise.all([
        get<PointsSummary>('/api/member/points'),
        get<WalletApiResponse>('/api/member/wallet'),
        get<InboxUnreadCountResponse & { unreadCount?: number }>('/api/member/inbox/unread-count'),
      ])
      if (request.signal.aborted) return
      setSummary(points && Number.isFinite(points.redeemable) ? points : null)
      setWallet(balance && Number.isFinite(balance.available) ? balance.available : null)
      const count = inbox?.unreadCount ?? inbox?.count
      setUnread(typeof count === 'number' && Number.isFinite(count) && count >= 0 ? count : null)
    }
    void refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener('credit-notice', refresh)
    return () => {
      controller?.abort()
      window.removeEventListener('focus', refresh)
      window.removeEventListener('credit-notice', refresh)
    }
  }, [profile.id])

  const number = (n: number) => new Intl.NumberFormat(locale).format(n)
  const money = (n: number) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'HKD', currencyDisplay: 'code' }).format(n)
  const actions: { href: string; icon: LucideIcon; title: string; badge?: string }[] = [
    { href: '/book', icon: CalendarPlus, title: tx('nav.book') },
    { href: '/member/points', icon: Coins, title: tx('member.actions.points.title') },
    { href: '/member/wallet', icon: Wallet, title: tx('member.actions.wallet.title') },
    { href: '/member/inbox', icon: Inbox, title: tx('member.actions.inbox.title'), badge: unread && unread > 0 ? (unread > 99 ? '99+' : number(unread)) : undefined },
    { href: '/member/pilot', icon: Trophy, title: 'Space Pilot' },
    { href: '/member/help', icon: CircleHelp, title: tx('member.actions.help.title') },
  ]

  return (
    <main data-testid="admin-account-preview" className="min-h-[100svh] bg-[#090b0d] text-white">
      <div className="mx-auto max-w-5xl px-4 pb-12 pt-5 sm:px-6 sm:pt-8">
        <header className="mb-6 flex items-center gap-3">
          <a href="/" aria-label={tx('memberExtra.back_home')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/80 hover:bg-white/10">
            <ArrowLeft size={21} aria-hidden />
          </a>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#45db87]">SPACE8 · (test)</p>
            <h1 className="break-words text-2xl font-semibold tracking-tight">{profile.display_name || tx('memberExtra.member_word')}</h1>
            {profile.member_code && <p className="mt-1 break-all text-xs text-white/55">{tx('member.member_id_label')}: {profile.member_code}</p>}
          </div>
          <a href="/member/settings" aria-label={tx('nav.settings')} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#191e20] text-white hover:bg-white/10">
            <Settings size={22} strokeWidth={1.7} aria-hidden />
          </a>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-start">
          <div className="min-w-0 space-y-4 lg:sticky lg:top-6">
            <MemberCardPremier profile={profile} />
            <AppleWalletButton />
            <section aria-label="Space Pts" className="overflow-hidden rounded-[24px] border border-white/10 bg-[#131917]">
              <div className="grid grid-cols-2 divide-x divide-white/10">
                <a href="/member/points" className="group min-w-0 p-4 hover:bg-white/5 sm:p-5">
                  <div className="flex items-center justify-between gap-1 text-xs text-white/65">
                    <span>{tx('member.stats.available_points')}</span><ArrowUpRight size={15} aria-hidden />
                  </div>
                  <p className="mt-3 break-words text-2xl font-semibold tabular-nums text-[#65ed9e]">{summary ? number(summary.redeemable) : '—'}</p>
                  <p className="mt-1 text-xs text-white/50" style={{ fontFamily: "'Good Times', sans-serif" }}>Space Pts</p>
                </a>
                <a href="/member/wallet" className="group min-w-0 p-4 hover:bg-white/5 sm:p-5">
                  <div className="flex items-center justify-between gap-1 text-xs text-white/65">
                    <span>{tx('wallet.balance_label')}</span><ArrowUpRight size={15} aria-hidden />
                  </div>
                  <p className="mt-3 break-words text-xl font-semibold tabular-nums">{wallet !== null ? money(wallet) : '—'}</p>
                  <p className="mt-1 text-xs text-white/50">Wallet</p>
                </a>
              </div>
              <a href="/member/points" className="flex min-h-[48px] items-center justify-between gap-3 border-t border-white/10 px-4 text-sm text-white/70 hover:bg-white/5">
                <span>{tx('member.stats.lifetime_points')}</span>
                <span className="flex items-center gap-2 tabular-nums text-white">{number(profile.points)} <ChevronRight size={16} aria-hidden /></span>
              </a>
            </section>
            <MemberVenueAddress compact />
          </div>
          <div className="min-w-0 space-y-6">
            <section aria-label={tx('member.dashboard.quick_actions')} className="grid grid-cols-3 gap-2 sm:gap-3">
              {actions.map(({ href, icon: Icon, title, badge }) => (
                <a key={href} href={href} className="group flex min-h-[112px] min-w-0 flex-col items-center justify-center gap-2 rounded-[20px] border border-white/10 bg-[#15191b] p-2 text-center transition-colors hover:border-[#45db87]/40 hover:bg-[#19251e]">
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-[#202c26] text-[#65ed9e]">
                    <Icon size={24} strokeWidth={1.65} aria-hidden />
                    {badge && <span className="absolute -right-2 -top-2 min-w-[22px] rounded-full bg-[#f04452] px-1.5 py-0.5 text-xs font-semibold text-white">{badge}</span>}
                  </span>
                  <span className="break-words text-xs font-medium leading-snug sm:text-sm">{title}</span>
                </a>
              ))}
            </section>
            <PilotGuideCta variant="row" />
            <section>
              <h2 className="mb-3 text-lg font-semibold tracking-tight">{tx('member.dashboard.history')}</h2>
              <PastBookingsList userId={profile.id} />
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
