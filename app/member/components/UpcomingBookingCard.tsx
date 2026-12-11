'use client'

import { localePath } from '@/lib/i18n/locale-path'
import { intlTag } from '@/lib/i18n/client-locale'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { Calendar, CircleDot } from 'lucide-react'
import { getTableName } from '@/lib/booking/constants'
import { useLocale, useTranslations } from 'next-intl'
import { type MemberProfile } from '@/lib/data/memberRedesignTypes'
import { BrandText } from '@/components/shared/brand-text'

// ════════════════════════════════════════════════════════════════════════════
// UpcomingBookingCard — Next booking with QR code
// Shows venue, date, time, price — fetches from /api/member/bookings
// QR displays member_code (same as member card), not booking.humanCode
// No self-service reschedule/cancel — contact support only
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
  profile: MemberProfile
}

export function UpcomingBookingCard({ userId, profile }: Props) {
  const locale = useLocale()
  const t = useTranslations('member')
  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [showQR, setShowQR] = useState(false)

  useEffect(() => {
    loadUpcoming()
  }, [])

  const loadUpcoming = async () => {
    try {
      const res = await fetch('/api/member/bookings')
      if (res.ok) {
        const data = await res.json()
        const bookings = data.bookings ?? []

        // Find next upcoming confirmed booking
        const now = new Date()
        now.setHours(0, 0, 0, 0) // Reset to start of day for date-only comparison

        const upcoming = bookings
          .filter((b: Booking) => {
            if (b.status !== 'confirmed' || !b.date) return false
            const bookingDate = new Date(b.date)
            bookingDate.setHours(0, 0, 0, 0) // Reset to start of day
            return bookingDate >= now
          })
          .sort((a: Booking, b: Booking) =>
            new Date(a.date!).getTime() - new Date(b.date!).getTime()
          )[0]

        setBooking(upcoming ?? null)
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

  if (!booking) {
    return (
      <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/5">
          <Calendar className="h-8 w-8 text-white/30" strokeWidth={1.5} />
        </div>
        <p className="mt-4 text-sm text-white/60">{t('upcoming_booking.no_booking')}</p>
        <a
          href={localePath(locale, '/book')}
          className="mt-4 inline-block rounded-full bg-[#22c55e] px-6 py-2.5 font-code text-sm font-medium text-white transition-all hover:bg-[#16a34a]"
        >
          {t('upcoming_booking.book_now')}
        </a>
      </div>
    )
  }

  const bookingDate = booking.date ? new Date(booking.date) : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl"
    >
      <div className="border-b border-white/10 bg-white/5 px-4 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-white/80">{t('upcoming_booking.title')}</h3>
          <button
            onClick={() => setShowQR(!showQR)}
            className="rounded-lg bg-white/10 px-3 py-1.5 font-code text-xs text-white transition-colors hover:bg-white/20"
          >
            {showQR ? t('upcoming_booking.hide_qr') : t('upcoming_booking.show_qr')}
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <CircleDot className="h-6 w-6 text-white" strokeWidth={1.5} />
              <h4 className="text-xl font-bold text-white">
                {booking.tableId ? <BrandText text={getTableName(parseInt(booking.tableId), locale)} /> : '--'}
              </h4>
            </div>
            {bookingDate && (
              <p className="mt-1 text-sm text-white/60">
                {bookingDate.toLocaleDateString(intlTag(locale), {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  weekday: 'short'
                })}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-white/40">{t('upcoming_booking.time')}</p>
            <p className="mt-1 font-code font-medium text-white">{booking.startTime ?? '--'}</p>
          </div>
          <div>
            <p className="text-xs text-white/40">{t('upcoming_booking.duration')}</p>
            <p className="mt-1 font-code font-medium text-white">{booking.durationHours}{t('upcoming_booking.hours')}</p>
          </div>
          <div>
            <p className="text-xs text-white/40">{t('upcoming_booking.amount')}</p>
            <p className="mt-1 font-code font-medium text-white">HK${booking.price.toLocaleString()}</p>
          </div>
        </div>

        {/* Contact Support */}
        <div className="mt-6 border-t border-white/10 pt-4 text-center">
          <p className="text-xs text-white/50">
            {t('upcoming_booking.contact_support')}
            <a
              href="https://wa.me/85261808022"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 text-[#22c55e] underline"
            >
              WhatsApp
            </a>
          </p>
        </div>

        {showQR && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="mt-6 flex flex-col items-center border-t border-white/10 pt-6"
          >
            <div className="rounded-2xl bg-white p-4">
              <QRCodeSVG value={profile.member_code} size={160} level="H" />
            </div>
            <p className="font-code mt-3 text-sm text-white">{profile.member_code}</p>
            <p className="mt-1 text-xs text-white/40">{t('upcoming_booking.scan_hint')}</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
