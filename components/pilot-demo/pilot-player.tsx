'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Maximize2, Minimize2, Smartphone } from 'lucide-react'
import type { PilotDemoLabels, PilotPlayerText } from './label-keys'
import { PilotDemo } from './pilot-demo'

type LockableOrientation = ScreenOrientation & { lock?: (orientation: 'landscape') => Promise<void> }

const BUTTON = 'flex min-h-11 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 text-sm text-white active:scale-95'

/**
 * The demo scoreboard with its "not the real version" label and a full-screen mode.
 * `inlineRotate` turns the iPad on an upright phone before full screen; without it a tap opens full screen.
 */
export function PilotPlayer({
  labels,
  text,
  inlineRotate = false,
  className = '',
}: {
  labels: PilotDemoLabels
  text: PilotPlayerText
  inlineRotate?: boolean
  className?: string
}) {
  const [full, setFull] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  const exit = useCallback(() => {
    setFull(false)
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
  }, [])

  const enter = () => {
    setFull(true)
    // iPhone Safari has no element full screen; the fixed overlay covers the page there.
    const request = rootRef.current?.requestFullscreen?.()
    request
      ?.then(() => (screen.orientation as LockableOrientation).lock?.('landscape'))
      .catch(() => undefined)
  }

  useEffect(() => {
    if (!full) return
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && exit()
    // Leaving native full screen (Esc, back gesture) closes the overlay too.
    const onChange = () => !document.fullscreenElement && setFull(false)
    window.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onChange)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onChange)
    }
  }, [full, exit])

  return (
    <div
      ref={rootRef}
      className={
        full
          ? 'fixed inset-0 z-[2000] flex flex-col gap-2 bg-black p-2 text-white'
          : `flex w-full flex-col gap-3 text-white ${className}`
      }
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        <span data-cms-key="pilotTry.badge" className="rounded-full border border-[#f5b941]/60 bg-[#f5b941]/15 px-3 py-1 text-xs text-[#f5c869]">
          {text.badge}
        </span>
        <button type="button" onClick={full ? exit : enter} className={BUTTON}>
          {full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          <span data-cms-key={full ? 'pilotTry.exit' : 'pilotTry.full'}>{full ? text.exit : text.full}</span>
        </button>
      </div>

      <div className={`relative flex w-full flex-col ${full || inlineRotate ? 'min-h-0 flex-1' : 'aspect-[1241/884]'}`}>
        <PilotDemo labels={labels} rotate={full || inlineRotate} />
        {!full && !inlineRotate && (
          // Too small to play on a phone, so the whole iPad opens full screen.
          <button type="button" onClick={enter} className="absolute inset-0 flex items-center justify-center bg-black/30 sm:hidden">
            <span data-cms-key="pilotTry.tap" className="rounded-full bg-[#25D366] px-5 py-3 text-sm font-bold text-black shadow-lg">{text.tap}</span>
          </button>
        )}
      </div>

      {full ? (
        <p data-cms-key="pilotTry.rotate" className="hidden items-center justify-center gap-2 pb-1 text-sm text-white/70 max-sm:portrait:flex">
          <Smartphone size={18} className="rotate-90" />
          {text.rotate}
        </p>
      ) : null}
    </div>
  )
}
