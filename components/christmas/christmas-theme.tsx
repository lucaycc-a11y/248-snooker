'use client'

// Christmas preview for chosen admins only. Asks /api/christmas once after load;
// anonymous visitors never trigger the request (no Supabase session cookie).
// When enabled: soft falling snow, Christmas wording swapped in the browser, and
// a small "preview" badge. Nothing is rendered or stored for anyone else.

import { useEffect, useState } from 'react'
import { useLocale } from 'next-intl'
import { usePathname } from 'next/navigation'
import { startSnow } from './snow-field'

type Pair = readonly [string, string]

function parse(json: unknown): Pair[] | null {
  if (typeof json !== 'object' || json === null) return null
  const rec = json as { enabled?: unknown; pairs?: unknown }
  if (rec.enabled !== true) return null
  if (!Array.isArray(rec.pairs)) return []
  return rec.pairs.filter(
    (p): p is Pair => Array.isArray(p) && p.length === 2 && typeof p[0] === 'string' && typeof p[1] === 'string',
  )
}

function swapText(root: Node, pairs: Pair[]): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let node = walker.nextNode()
  while (node) {
    const text = node.nodeValue ?? ''
    const trimmed = text.trim()
    for (const [from, to] of pairs) {
      if (trimmed === from) {
        node.nodeValue = text.replace(from, to)
        break
      }
    }
    node = walker.nextNode()
  }
}


// Christmas colours, applied only while the theme is on (html[data-xmas="on"]).
// Apple holiday palette: forest #284B44, teal #4E898F, sage #A7CCAD, butter #F8F3A2,
// lime #D5E449, mint cream #F8FEE2. Scoped by selector so nothing changes for anyone else.
const XMAS_CSS = `
html[data-xmas="on"]{
  --brand:#D5E449;--brand-hover:#c3d33a;--brand-dim:rgba(213,228,73,.16);--brand-text:#284B44;
  --link:#A7CCAD;
  --primary:64 69% 58%;--primary-foreground:166 27% 22%;
}
/* Hero headline: same words, Apple holiday gradient (butter, mint cream, sage, teal) */
html[data-xmas="on"] h1[data-anime-hero-item]{
  background-image:linear-gradient(100deg,#F8F3A2 5%,#F8FEE2 30%,#A7CCAD 62%,#4E898F 100%)!important;
}
/* Primary buttons: butter to lime, forest text */
html[data-xmas="on"] a[href$="/book"].rounded-full.font-bold,
html[data-xmas="on"] .pricing-section .apple-button--primary,
html[data-xmas="on"] .pilot-cta{
  background:linear-gradient(180deg,#F8F3A2,#D5E449)!important;color:#284B44!important;
}
/* Space Pilot hero: forest base, teal and butter glows instead of violet and green */
html[data-xmas="on"] .pilot-base{background:#0d1f1d!important}
html[data-xmas="on"] .pilot-glow-a{
  background:radial-gradient(circle,rgba(248,243,162,.42) 0%,rgba(213,228,73,.12) 40%,rgba(213,228,73,0) 65%)!important;
}
html[data-xmas="on"] .pilot-glow-b{
  background:radial-gradient(circle,rgba(78,137,143,.6) 0%,rgba(40,75,68,.28) 42%,rgba(40,75,68,0) 66%)!important;
}
html[data-xmas="on"] .pilot-accent{color:#F8F3A2!important;border-color:#F8F3A2!important}
/* Pricing section */
html[data-xmas="on"] .pricing-section{background:#F8FEE2!important}
html[data-xmas="on"] .pricing-title,
html[data-xmas="on"] .pricing-eyebrow{color:#284B44!important}
html[data-xmas="on"] .pricing-card{border-color:rgba(40,75,68,.18)!important}
html[data-xmas="on"] .pricing-card--featured{border-color:#284B44!important}
html[data-xmas="on"] .pricing-badge{background:#284B44!important;color:#F8FEE2!important}
html[data-xmas="on"] .pricing-icon-wrap{background:rgba(78,137,143,.16)!important}
html[data-xmas="on"] .pricing-icon-wrap svg{color:#284B44!important}
html[data-xmas="on"] .pricing-combo{color:#4E898F!important}
/* Booking / payment pages: snow cap on main action buttons only */
html[data-xmas="on"] .xmas-snowcap{position:relative}
html[data-xmas="on"] .xmas-snowcap::before{
  content:"";position:absolute;top:-4px;left:10%;width:80%;height:8px;pointer-events:none;z-index:1;
  background:radial-gradient(circle at 12% 70%,#fff 0 3px,transparent 3.5px),
             radial-gradient(circle at 38% 60%,#fff 0 4px,transparent 4.5px),
             radial-gradient(circle at 66% 70%,#fff 0 3.5px,transparent 4px),
             radial-gradient(circle at 90% 65%,#fff 0 3px,transparent 3.5px),
             linear-gradient(#fff,#fff);
  background-size:100% 100%,100% 100%,100% 100%,100% 100%,100% 5px;
  background-repeat:no-repeat;background-position:0 0,0 0,0 0,0 0,0 3px;
  border-radius:6px 6px 2px 2px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.18));
}
@media (prefers-color-scheme:dark){
  html[data-xmas="on"] .pricing-section{background:#0d1f1d!important}
  html[data-xmas="on"] .pricing-title,
  html[data-xmas="on"] .pricing-eyebrow{color:#F8F3A2!important}
  html[data-xmas="on"] .pricing-combo{color:#A7CCAD!important}
  html[data-xmas="on"] .pricing-badge{background:#F8F3A2!important;color:#284B44!important}
}
`

export function ChristmasTheme() {
  const locale = useLocale()
  const pathname = usePathname()
  const onBooking = /(^|\/)(book|pay)(\/|$)/.test(pathname ?? '')
  const [pairs, setPairs] = useState<Pair[] | null>(null)

  useEffect(() => {
    if (!document.cookie.includes('sb-')) return
    let cancelled = false
    fetch(`/api/christmas?locale=${encodeURIComponent(locale)}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((j: unknown) => {
        if (!cancelled) setPairs(parse(j))
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [locale])

  // colours: mark <html> while the theme is on
  useEffect(() => {
    if (!pairs) return
    document.documentElement.setAttribute('data-xmas', 'on')
    return () => document.documentElement.removeAttribute('data-xmas')
  }, [pairs])

  // wording
  useEffect(() => {
    if (!pairs || pairs.length === 0) return
    swapText(document.body, pairs)
    const obs = new MutationObserver(() => swapText(document.body, pairs))
    obs.observe(document.body, { childList: true, subtree: true, characterData: true })
    return () => obs.disconnect()
  }, [pairs])

  // booking / payment pages: no falling snow, snow caps on main action buttons only
  useEffect(() => {
    if (!pairs || !onBooking) return
    const CTA = /預訂|確認|付款|支付|繼續|下一步|Book|Confirm|Pay|Continue|Next/i
    const mark = () => {
      document.querySelectorAll<HTMLElement>('button, a[role="button"]').forEach((el) => {
        const r = el.getBoundingClientRect()
        const label = (el.textContent ?? '').trim()
        const big = r.width >= 140 && r.height >= 40
        if (big && label.length <= 24 && CTA.test(label)) el.classList.add('xmas-snowcap')
      })
    }
    mark()
    const obs = new MutationObserver(mark)
    obs.observe(document.body, { childList: true, subtree: true })
    return () => {
      obs.disconnect()
      document.querySelectorAll('.xmas-snowcap').forEach((el) => el.classList.remove('xmas-snowcap'))
    }
  }, [pairs, onBooking])

  // snow
  useEffect(() => {
    if (!pairs || onBooking) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1'
    // Snow sits BEHIND the page UI (cards, nav, buttons). The page background moves
    // from <body> to <html> so a z-index:-1 canvas is not hidden by the body colour.
    const html = document.documentElement
    const bodyBg = getComputedStyle(document.body).backgroundColor
    const hasBodyBg = bodyBg !== 'rgba(0, 0, 0, 0)' && bodyBg !== 'transparent'
    if (hasBodyBg) {
      html.style.setProperty('background-color', bodyBg, 'important')
      document.body.style.setProperty('background-color', 'transparent', 'important')
    }
    document.body.appendChild(canvas)
    const stop = startSnow(canvas, 70)
    return () => {
      stop()
      canvas.remove()
      if (hasBodyBg) {
        html.style.removeProperty('background-color')
        document.body.style.removeProperty('background-color')
      }
    }
  }, [pairs, onBooking])

  if (!pairs) return null
  return (
    <>
    <style>{XMAS_CSS}</style>
    <div
      style={{ position: 'fixed', bottom: 16, right: 16, zIndex: 9999, pointerEvents: 'none', background: '#284B44', color: '#F8FEE2', font: '12px sans-serif', padding: '4px 10px', borderRadius: 999 }}
    >
      Christmas preview (admin only)
    </div>
    </>
  )
}
