'use client'

import { useEffect, useRef } from 'react'
import { MapPin } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { ADDRESS, MAPS_URL } from '@/lib/site/nap'
import { venueMapSrc } from '@/lib/site/map-image'

// Full venue address incl. floor/unit. Shown ONLY here (logged-in member page,
// below the member card) and in the booking confirmation email — public pages
// show the area line only. The website uses one dark map (with unit); the
// confirmation email shows the same map without the unit pin.

export function MemberVenueAddress({ className, compact = false }: { className?: string; compact?: boolean }) {
    const tx = useTranslations()
  const locale = useLocale()
  const en = locale === 'en'
  const map = (
    <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" style={{ display: 'block', marginTop: 12 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={venueMapSrc(locale, 'member')}
        alt={en ? 'Map to SPACE8: main entrance, side entrance, Unit 05, 3/F' : tx("memberExtra.map_alt")}
        loading="lazy"
        width={1200}
        height={858}
        style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 12 }}
      />
    </a>
  )
  // /member#venue-address (the confirmation page link) opens and scrolls to the visible block.
  const ref = useRef<HTMLDetailsElement & HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (window.location.hash !== '#venue-address' || !el || el.offsetParent === null) return
    if (compact) el.open = true
    el.scrollIntoView({ block: 'center' })
  }, [compact])
  // One small row with the floor; tapping it opens the full address and map.
  if (compact) {
    return (
      <details
        ref={ref}
        data-testid="member-venue-address"
        className={`group ${className ?? ''}`}
        style={{ marginTop: 12, padding: '10px 14px', borderRadius: 14, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
      >
        <summary className="flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden" style={{ fontSize: 13, minHeight: 24 }}>
          <MapPin size={16} aria-hidden style={{ color: '#3DDC84', flexShrink: 0 }} />
          <span style={{ fontWeight: 700 }}>{en ? ADDRESS.unitEn : ADDRESS.unitZh}</span>
          <span style={{ marginLeft: 'auto', color: '#3DDC84' }}>{en ? 'Address' : tx("emailBooking.venue_address")}</span>
          <span aria-hidden className="transition-transform group-open:rotate-180" style={{ color: '#3DDC84' }}>⌄</span>
        </summary>
        <div style={{ fontSize: 14, lineHeight: 1.5, marginTop: 8 }}>{en ? ADDRESS.venuePageEn : ADDRESS.venuePageZh}</div>
        {map}
      </details>
    )
  }
  return (
    <section
      ref={ref}
      data-testid="member-venue-address"
      className={className}
      style={{
        marginTop: 16,
        padding: '14px 16px',
        borderRadius: 16,
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.1)',
        color: '#fff',
      }}
    >
      <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>
        {en ? 'Venue address' : tx("emailBooking.venue_address")}
      </div>
      <div style={{ fontSize: 14, lineHeight: 1.5 }}>{en ? ADDRESS.venuePageEn : ADDRESS.venuePageZh}</div>
      <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.3, margin: '2px 0 6px' }}>
        {en ? ADDRESS.unitEn : ADDRESS.unitZh}
      </div>
      <a
        href={MAPS_URL}
        target="_blank"
        rel="noopener noreferrer"
        style={{ fontSize: 13, color: '#3DDC84', textDecoration: 'none' }}
      >
        {en ? 'Open in Google Maps →' : tx("memberExtra.open_maps")}
      </a>
      <div style={{ marginTop: 4 }}>{map}</div>
    </section>
  )
}
