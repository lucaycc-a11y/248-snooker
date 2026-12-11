'use client'

import { useTranslations } from 'next-intl'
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

            {/* Mobile/tablet: venue address + arrival guide at the very bottom */}
            <section className="px-4 pb-4 lg:hidden">
              <MemberVenueAddress />
            </section>

            <MemberLanguage className="px-4 pb-8" />
          </div>

        </div>
      </div>
    </div>
  )
}
