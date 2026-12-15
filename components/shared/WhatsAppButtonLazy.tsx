'use client'

import dynamic from 'next/dynamic'

// Client-only: `ssr: false` is only allowed inside a Client Component.
export default dynamic(() => import('@/components/shared/WhatsAppButton'), { ssr: false })
