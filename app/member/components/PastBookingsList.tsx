'use client'

import { intlTag } from '@/lib/i18n/client-locale'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FileText, CircleDot } from 'lucide-react'
import { getTableName } from '@/lib/booking/constants'
import { useLocale, useTranslations } from 'next-intl'
import { splitMemberBookings } from '@/lib/booking/member-booking-split'
import { BrandText } from '@/components/shared/brand-text'

// ════════════════════════════════════════════════════════════════════════════
// PastBookingsList — Upcoming + past bookings (read-only, no QR here — the
// member card already shows it; see 495f4b4 for why the QR card is hidden)
// No self-serve cancel/reschedule — per refund policy, direct to WhatsApp
// ════════════════════════════════════════════════════════════════════════════

type Booking = {
  id: string
  tableId: string | null
  date: string | null
  startTime: string | null
  durationHours: number
  price: number
  humanCode: string
  status: string
}

type Props = {
  userId: string
}

export function PastBookingsList({ userId }: Props) {
    const tx = useTranslations()
  const locale = useLocale()
  const t = useTranslations('member')
  const [bookings, setBookings] = useState<Booking[]>([])
  const [upcoming, setUpcoming] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPast()
  }, [])

  const loadPast = async () => {
    try {
      const res = await fetch('/api/member/bookings')
      if (res.ok) {
        const data = await res.json()
        const all = data.bookings ?? []

        // Upcoming = slot not yet ended (HKT); past = ended or completed
        const split = splitMemberBookings<Booking>(all)
        const past = split.past.slice(0, 5) // Show last 5

        setUpcoming(split.upcoming)
        setBookings(past)
      }
    } catch {
      // Silent fail
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-32 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-white" />
      </div>
    )
  }

  if (bookings.length === 0 && upcoming.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/5">
          <FileText className="h-8 w-8 text-white/30" strokeWidth={1.5} />
        </div>
        <p className="mt-4 text-sm text-white/60">{t('past_bookings.no_history')}</p>
      </div>
    )
  }

  const renderRow = (booking: Booking) => {
    const bookingDate = booking.date ? new Date(booking.date) : null

    return (
      <motion.div
        key={booking.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-4 transition-colors hover:bg-white/5"
      >
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <CircleDot className="h-5 w-5 text-white" strokeWidth={1.5} />
              <p className="font-medium text-white">
                {booking.tableId ? <BrandText text={getTableName(parseInt(booking.tableId), locale)} /> : '--'}
              </p>
            </div>
            {bookingDate && (
              <p className="mt-1 text-xs text-white/50">
                {bookingDate.toLocaleDateString(intlTag(locale), {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })}
                {' · '}
                {booking.startTime}
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="font-code text-sm font-medium text-white">
              HK${booking.price.toLocaleString()}
            </p>
            <p className="font-code text-xs text-white/40">{booking.durationHours}{tx("memberPage.stat_hours_unit")}</p>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="lg-glass rounded-2xl border border-white/10">
      <div className="border-b border-white/10 bg-white/5 px-4 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-white/80">
            {upcoming.length > 0 ? t('upcoming_booking.title') : t('past_bookings.title')}
          </h3>
          <a
            href="/member/bookings/history"
            className="-my-2 py-2 px-1 text-xs text-white/60 transition-colors hover:text-white"
          >
            {t('past_bookings.view_all')}<span aria-hidden className="ui-arrow"> →</span>
          </a>
        </div>
      </div>

      {upcoming.length > 0 && (
        <>
          <div className="divide-y divide-white/5 border-b border-white/10">
            {upcoming.map(renderRow)}
          </div>
        </>
      )}

      {upcoming.length > 0 && (
        <p className="border-b border-white/5 px-4 pb-2 pt-3 text-xs font-medium text-white/50">{t('past_bookings.title')}</p>
      )}
      {bookings.length > 0 ? (
        <div className="divide-y divide-white/5">
          {bookings.map(renderRow)}
        </div>
      ) : (
        <p className="p-4 text-center text-xs text-white/50">{t('past_bookings.no_history')}</p>
      )}

      <div className="border-t border-white/10 bg-white/5 p-4 text-center">
        <p className="text-xs text-white/50">
          {t('past_bookings.whatsapp_prompt')}
          <a
            href="https://wa.me/85261808022"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 text-[#22c55e] underline"
          >
            {t('past_bookings.whatsapp_cta')}
          </a>
        </p>
      </div>
    </div>
  )
}
