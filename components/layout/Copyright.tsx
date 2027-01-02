'use client'

import { useEffect, useState } from 'react'
import { copyrightNotice, copyrightYear } from '@/lib/site/copyright'

export default function Copyright() {
  const [notice, setNotice] = useState(() => copyrightNotice())
  useEffect(() => {
    let timer: number
    function refresh() {
      window.clearTimeout(timer)
      const now = new Date()
      setNotice(copyrightNotice(now))
      const rollover = Date.UTC(Number(copyrightYear(now)), 11, 31, 16)
      timer = window.setTimeout(refresh, Math.min(rollover - now.getTime() + 100, 86400000))
    }
    refresh()
    window.addEventListener('pageshow', refresh)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])
  return <span suppressHydrationWarning>{notice}</span>
}
