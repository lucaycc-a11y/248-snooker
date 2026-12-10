'use client'

import { useEffect, useState } from 'react'

/** True on an iPad or another tablet-sized touch screen. False during server rendering. */
export function useIsTablet(): boolean {
  const [tablet, setTablet] = useState(false)
  useEffect(() => {
    const ua = navigator.userAgent
    // iPadOS Safari calls itself a Mac; the touch points give it away.
    const iPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
    const bigTouch = window.matchMedia('(pointer: coarse)').matches && Math.min(window.screen.width, window.screen.height) >= 600
    setTablet(iPad || bigTouch)
  }, [])
  return tablet
}
