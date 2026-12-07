'use client'

// Soft, layered snowfall (Apple holiday feel): three depth layers, near flakes are larger,
// slower to fade and drift more; far flakes are tiny and faint. Flakes are pre-rendered
// soft sprites (no per-frame blur/shadow), capped at 2x DPR, and paused while off screen.

import { useEffect, useRef, useState } from 'react'

type Flake = { x: number; y: number; z: number; d: number; sway: number }

// z: 0 far, 1 mid, 2 near
const LAYERS = [
  { size: 1.5, speed: 0.22, alpha: 0.38, share: 0.5 },
  { size: 2.8, speed: 0.4, alpha: 0.55, share: 0.33 },
  { size: 5.5, speed: 0.68, alpha: 0.7, share: 0.17 },
] as const

function makeSprite(): HTMLCanvasElement {
  const s = document.createElement('canvas')
  s.width = s.height = 64
  const c = s.getContext('2d')
  if (c) {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.45, 'rgba(255,255,255,0.85)')
    g.addColorStop(0.72, 'rgba(167,204,173,0.5)') // sage rim keeps flakes visible on light sections
    g.addColorStop(1, 'rgba(167,204,173,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  }
  return s
}

type SnowOpts = { dpr?: number; scale?: number; alpha?: number }

export function startSnow(canvas: HTMLCanvasElement, maxFlakes = 90, opts: SnowOpts = {}): () => void {
  const scale = opts.scale ?? 1
  const fade = opts.alpha ?? 1
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => undefined
  const sprite = makeSprite()
  const flakes: Flake[] = []
  let w = 0
  let h = 0
  let raf = 0
  let visible = true
  const layerOf = (i: number, n: number) => {
    const p = i / n
    return p < LAYERS[0].share ? 0 : p < LAYERS[0].share + LAYERS[1].share ? 1 : 2
  }
  const make = (z: number, anywhere: boolean): Flake => ({
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : -20,
    z,
    d: Math.random() * Math.PI * 2,
    sway: 0.25 + Math.random() * 0.5,
  })
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, opts.dpr ?? 2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = Math.max(1, Math.floor(w * dpr))
    canvas.height = Math.max(1, Math.floor(h * dpr))
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const n = Math.max(24, Math.min(maxFlakes, Math.floor(w / 9)))
    flakes.length = 0
    for (let i = 0; i < n; i++) flakes.push(make(layerOf(i, n), true))
  }
  const tick = () => {
    if (visible) {
      ctx.clearRect(0, 0, w, h)
      for (const f of flakes) {
        const L = LAYERS[f.z]
        f.d += 0.008 + f.z * 0.004
        f.y += L.speed
        f.x += Math.sin(f.d) * f.sway * (0.6 + f.z * 0.5)
        if (f.y > h + 20) Object.assign(f, make(f.z, false))
        if (f.x < -20) f.x = w + 20
        else if (f.x > w + 20) f.x = -20
        const r = L.size * scale
        ctx.globalAlpha = L.alpha * fade
        ctx.drawImage(sprite, f.x - r, f.y - r, r * 2, r * 2)
      }
      ctx.globalAlpha = 1
    }
    raf = requestAnimationFrame(tick)
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
  })
  io.observe(canvas)
  tick()
  return () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
  }
}

// Local snow layer: put it inside a positioned parent, UNDER the parent's UI content.
// Renders nothing unless the Christmas preview is on (html[data-xmas="on"]).
export function SnowField() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const html = document.documentElement
    const read = () => setOn(html.getAttribute('data-xmas') === 'on')
    read()
    const obs = new MutationObserver(read)
    obs.observe(html, { attributes: true, attributeFilter: ['data-xmas'] })
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (!on || !ref.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    return startSnow(ref.current)
  }, [on])

  if (!on) return null
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
    />
  )
}
