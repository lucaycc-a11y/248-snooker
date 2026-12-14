'use client'

import { useEffect } from 'react'
import { useIsAdmin } from '@/lib/feature/use-is-admin'

/** Admin-only test flag: turns on the polish rules in app/styles/polish.css. */
export function PolishFlag(): null {
  const isAdmin = useIsAdmin()
  useEffect(() => {
    const root = document.documentElement
    if (isAdmin) root.setAttribute('data-polish', '1')
    else root.removeAttribute('data-polish')
    return () => root.removeAttribute('data-polish')
  }, [isAdmin])
  return null
}
