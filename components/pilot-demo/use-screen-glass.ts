'use client'

import { useEffect, useRef, type RefObject } from 'react'

// The screen's CSS background redrawn for the glass to sample (bottom layer first).
const BLOBS = [
  { x: 1180, y: 820, r: 1006, color: '26,0,104' },
  { x: 0, y: 820, r: 934, color: '92,0,136' },
  { x: 1180, y: 0, r: 862, color: '0,92,18' },
]

function paint(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  for (const blob of BLOBS) {
    const gradient = ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.r)
    gradient.addColorStop(0, `rgb(${blob.color})`)
    gradient.addColorStop(1, `rgba(${blob.color},0)`)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
}

/**
 * Liquid glass for every `[data-glass]` direct child of the iPad screen.
 * `screen` re-runs it when the panels change.
 */
export function useScreenGlass(rootRef: RefObject<HTMLDivElement>, screen: string): RefObject<HTMLCanvasElement> {
  const backdropRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const backdrop = backdropRef.current
    if (!root || !backdrop) return
    paint(backdrop)

    const panels = Array.from(root.querySelectorAll<HTMLElement>(':scope > [data-glass]'))
    if (!panels.length) return

    // The iPad is CSS-scaled (and turned on phones), which the library can't handle.
    // Report untransformed layout boxes so it works in the screen's own pixels.
    const measured = [root, backdrop, ...(Array.from(root.children) as HTMLElement[]).filter((el) => el !== backdrop)]
    for (const el of measured) {
      el.getBoundingClientRect = () =>
        el === root
          ? new DOMRect(0, 0, el.offsetWidth, el.offsetHeight)
          : new DOMRect(el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight)
    }

    let cancelled = false
    let destroy: (() => void) | undefined
    import('@ybouane/liquidglass')
      .then(async ({ LiquidGlass }) => {
        if (cancelled) return
        const instance = await LiquidGlass.init({
          root,
          glassElements: panels,
          defaults: { refraction: 0.9, chromAberration: 0.08, edgeHighlight: 0.22, specular: 0.15, zRadius: 36, blurAmount: 0.12, brightness: 0.06, shadowOpacity: 0.35 },
        })
        if (cancelled) instance.destroy()
        else destroy = () => instance.destroy()
      })
      // Without WebGL the panels keep their plain CSS glass.
      .catch((error: unknown) => console.warn('Liquid glass unavailable:', error))

    return () => {
      cancelled = true
      destroy?.()
      for (const el of measured) Reflect.deleteProperty(el, 'getBoundingClientRect')
    }
  }, [rootRef, screen])

  return backdropRef
}
