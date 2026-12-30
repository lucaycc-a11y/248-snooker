'use client'

import { createElement } from 'react'
import Script from 'next/script'

export default function BookingChangePage() {
  return <>
    {createElement('space8-booking-editor', { 'data-cms-key': 'admin.booking.change_calendar' }, '正在載入預約時間表…')}
    <Script src="/booking-editor/editor.js?v=8.1.38" strategy="afterInteractive" />
  </>
}
