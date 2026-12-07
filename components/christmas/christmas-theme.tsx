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
// Apple holiday palettes (forest, berry, blue), one picked at random per page load. Scoped by selector so nothing changes for anyone else.
const XMAS_CSS = `
/* Palette variables. Default = forest; the component swaps in a random palette on every load. */
html[data-xmas="on"]{
  --x-deep:#284B44;--x-base:#0d1f1d;--x-black:#0b1a18;--x-card:#12302b;
  --x-mid:#4E898F;--x-soft:#A7CCAD;--x-light:#F8F3A2;--x-accent:#D5E449;
  --x-cream:#F8FEE2;--x-tint:#E3F0DD;
  --x-deep-rgb:40,75,68;--x-mid-rgb:78,137,143;--x-light-rgb:248,243,162;--x-accent-rgb:213,228,73;
  --x-accent-hsl:64 69% 58%;--x-deep-hsl:166 27% 22%;
}
html[data-xmas="on"]{
  --brand:var(--x-accent);--brand-hover:var(--x-accent);--brand-dim:rgba(var(--x-accent-rgb),.16);--brand-text:var(--x-deep);
  --link:var(--x-soft);
  --primary:var(--x-accent-hsl);--primary-foreground:var(--x-deep-hsl);
}
/* Hero headline: same words, Apple holiday gradient (butter, mint cream, sage, teal) */
html[data-xmas="on"] h1[data-anime-hero-item]{
  background-image:linear-gradient(100deg,var(--x-light) 5%,var(--x-cream) 30%,var(--x-soft) 62%,var(--x-mid) 100%)!important;
}
/* Primary buttons: butter to lime, forest text */
html[data-xmas="on"] a[href$="/book"].rounded-full.font-bold,
html[data-xmas="on"] .pricing-section .apple-button--primary,
html[data-xmas="on"] .pilot-cta{
  background:linear-gradient(180deg,var(--x-light),var(--x-accent))!important;color:var(--x-deep)!important;
}
/* Space Pilot hero: forest base, teal and butter glows instead of violet and green */
html[data-xmas="on"] .pilot-base{background:var(--x-base)!important}
html[data-xmas="on"] .pilot-glow-a{
  background:radial-gradient(circle,rgba(var(--x-light-rgb),.42) 0%,rgba(var(--x-accent-rgb),.12) 40%,rgba(var(--x-accent-rgb),0) 65%)!important;
}
html[data-xmas="on"] .pilot-glow-b{
  background:radial-gradient(circle,rgba(var(--x-mid-rgb),.6) 0%,rgba(var(--x-deep-rgb),.28) 42%,rgba(var(--x-deep-rgb),0) 66%)!important;
}
html[data-xmas="on"] .pilot-accent{color:var(--x-light)!important;border-color:var(--x-light)!important}
/* Pricing section */
html[data-xmas="on"] .pricing-section{background:var(--x-cream)!important}
html[data-xmas="on"] .pricing-title,
html[data-xmas="on"] .pricing-eyebrow{color:var(--x-deep)!important}
html[data-xmas="on"] .pricing-card{border-color:rgba(var(--x-deep-rgb),.18)!important}
html[data-xmas="on"] .pricing-card--featured{border-color:var(--x-deep)!important}
html[data-xmas="on"] .pricing-badge{background:var(--x-deep)!important;color:var(--x-cream)!important}
html[data-xmas="on"] .pricing-icon-wrap{background:rgba(var(--x-mid-rgb),.16)!important}
html[data-xmas="on"] .pricing-icon-wrap svg{color:var(--x-deep)!important}
html[data-xmas="on"] .pricing-combo{color:var(--x-mid)!important}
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
/* String lights: red, green and butter bulbs. Two layers swap colours so the strand twinkles. */
html[data-xmas="on"] .footer-root,
html[data-xmas="on"] #home-faq,
html[data-xmas="on"] .faq-list{position:relative}
html[data-xmas="on"] .footer-root::before,
html[data-xmas="on"] .faq-list::before{
  content:"";position:absolute;left:0;right:0;top:-2px;height:34px;pointer-events:none;z-index:2;
  background:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='34' viewBox='0 0 120 34'><path d='M0 4 Q30 20 60 4 Q90 20 120 4' fill='none' stroke='%235b7f77' stroke-width='1.5'/><line x1='15' y1='10' x2='15' y2='14' stroke='%23284B44' stroke-width='2'/><circle cx='15' cy='19' r='9' fill='%23E5484D' fill-opacity='.22'/><ellipse cx='15' cy='19' rx='4' ry='5' fill='%23E5484D'/><line x1='45' y1='10' x2='45' y2='14' stroke='%23284B44' stroke-width='2'/><circle cx='45' cy='19' r='9' fill='%23F8F3A2' fill-opacity='.22'/><ellipse cx='45' cy='19' rx='4' ry='5' fill='%23F8F3A2'/><line x1='75' y1='10' x2='75' y2='14' stroke='%23284B44' stroke-width='2'/><circle cx='75' cy='19' r='9' fill='%233FAE6A' fill-opacity='.22'/><ellipse cx='75' cy='19' rx='4' ry='5' fill='%233FAE6A'/><line x1='105' y1='10' x2='105' y2='14' stroke='%23284B44' stroke-width='2'/><circle cx='105' cy='19' r='9' fill='%23F8F3A2' fill-opacity='.22'/><ellipse cx='105' cy='19' rx='4' ry='5' fill='%23F8F3A2'/></svg>") repeat-x 0 0/120px 34px;
  animation:xmas-twinkle 2.4s ease-in-out infinite alternate;
}
html[data-xmas="on"] .faq-list::before{top:-36px}
html[data-xmas="on"] .footer-root::after{
  content:"";position:absolute;left:0;right:0;top:-2px;height:34px;pointer-events:none;z-index:2;
  background:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='34' viewBox='0 0 120 34'><path d='M0 4 Q30 20 60 4 Q90 20 120 4' fill='none' stroke='%235b7f77' stroke-width='1.5'/><line x1='15' y1='10' x2='15' y2='14' stroke='%23284B44' stroke-width='2'/><circle cx='15' cy='19' r='9' fill='%233FAE6A' fill-opacity='.22'/><ellipse cx='15' cy='19' rx='4' ry='5' fill='%233FAE6A'/><line x1='45' y1='10' x2='45' y2='14' stroke='%23284B44' stroke-width='2'/><circle cx='45' cy='19' r='9' fill='%23F8F3A2' fill-opacity='.22'/><ellipse cx='45' cy='19' rx='4' ry='5' fill='%23F8F3A2'/><line x1='75' y1='10' x2='75' y2='14' stroke='%23284B44' stroke-width='2'/><circle cx='75' cy='19' r='9' fill='%23E5484D' fill-opacity='.22'/><ellipse cx='75' cy='19' rx='4' ry='5' fill='%23E5484D'/><line x1='105' y1='10' x2='105' y2='14' stroke='%23284B44' stroke-width='2'/><circle cx='105' cy='19' r='9' fill='%23F8F3A2' fill-opacity='.22'/><ellipse cx='105' cy='19' rx='4' ry='5' fill='%23F8F3A2'/></svg>") repeat-x 60px 0/120px 34px;
  animation:xmas-twinkle 2.4s ease-in-out infinite alternate-reverse;
}
@keyframes xmas-twinkle{from{opacity:1}to{opacity:.35}}
@media (prefers-reduced-motion:reduce){
  html[data-xmas="on"] .footer-root::before,html[data-xmas="on"] .footer-root::after,
  html[data-xmas="on"] .faq-list::before{animation:none}
}
html[data-xmas="on"] .footer-root{background-color:var(--x-base)!important}
/* FAQ: open question in Christmas red, hover in green */
html[data-xmas="on"] .faq-item.is-open .faq-q{color:#C8333F!important}
html[data-xmas="on"] .faq-q:hover{color:#3FAE6A!important}
html[data-xmas="on"] .faq-item.is-open{border-bottom-color:#3FAE6A!important}
/* Booking steps: each step is a bulb on a wire (red, butter, green), current one twinkles */
html[data-xmas="on"] .xmas-steps .ps-dot{width:14px!important;height:14px!important;border:none!important}
html[data-xmas="on"] .xmas-steps > div:nth-child(3n+1) .ps-dot{background:#E5484D!important;box-shadow:0 0 10px 2px rgba(229,72,77,.55)}
html[data-xmas="on"] .xmas-steps > div:nth-child(3n+2) .ps-dot{background:#F8F3A2!important;box-shadow:0 0 10px 2px rgba(248,243,162,.6)}
html[data-xmas="on"] .xmas-steps > div:nth-child(3n) .ps-dot{background:#3FAE6A!important;box-shadow:0 0 10px 2px rgba(63,174,106,.55)}
html[data-xmas="on"] .xmas-steps .ps-dot--todo{opacity:.38;box-shadow:none!important}
html[data-xmas="on"] .xmas-steps .ps-line{background-color:var(--x-soft)!important}
@media (prefers-reduced-motion:no-preference){
  html[data-xmas="on"] .xmas-steps .ps-dot:not(.ps-dot--todo){animation:xmas-twinkle 1.8s ease-in-out infinite alternate}
}
/* Section backgrounds in Christmas colours: light sections mint cream, alternate tint sage,
   dark sections deep forest. Only full-width <section> blocks, never cards or buttons. */
html[data-xmas="on"]{--bg:var(--x-base)}
html[data-xmas="on"],html[data-xmas="on"] body{background-color:var(--x-base)}
html[data-xmas="on"] section[style*="background:#fff" i],
html[data-xmas="on"] section[style*="background: #fff" i],
html[data-xmas="on"] section[style*="background-color:#fff" i],
html[data-xmas="on"] section[style*="background-color: #fff" i],
html[data-xmas="on"] section[style*="background:#f5f5f5" i],
html[data-xmas="on"] section[style*="background: #f5f5f5" i],
html[data-xmas="on"] section[style*="background-color:#f5f5f5" i],
html[data-xmas="on"] section[style*="background-color: #f5f5f5" i],
html[data-xmas="on"] section[style*="background:#f5f5f7" i],
html[data-xmas="on"] section[style*="background: #f5f5f7" i],
html[data-xmas="on"] section[style*="background-color:#f5f5f7" i],
html[data-xmas="on"] section[style*="background-color: #f5f5f7" i],
html[data-xmas="on"] section[style*="background:#fafafa" i],
html[data-xmas="on"] section[style*="background: #fafafa" i],
html[data-xmas="on"] section[style*="background-color:#fafafa" i],
html[data-xmas="on"] section[style*="background-color: #fafafa" i],
html[data-xmas="on"] section[style*="background: rgb(255, 255, 255)"],
html[data-xmas="on"] section[style*="background-color: rgb(255, 255, 255)"],
html[data-xmas="on"] section[style*="background: rgb(245, 245, 245)"],
html[data-xmas="on"] section[style*="background-color: rgb(245, 245, 245)"],
html[data-xmas="on"] section[style*="background: rgb(245, 245, 247)"],
html[data-xmas="on"] section[style*="background-color: rgb(245, 245, 247)"],
html[data-xmas="on"] section[style*="background: rgb(250, 250, 250)"],
html[data-xmas="on"] section[style*="background-color: rgb(250, 250, 250)"],
html[data-xmas="on"] section[class*="bg-[#f5f5f5]"],
html[data-xmas="on"] section[class*="bg-[#f5f5f7]"],
html[data-xmas="on"] section[class*="bg-white"]{background-color:var(--x-cream)!important}
html[data-xmas="on"] section[style*="background:#e8e8e8" i],
html[data-xmas="on"] section[style*="background: #e8e8e8" i],
html[data-xmas="on"] section[style*="background-color:#e8e8e8" i],
html[data-xmas="on"] section[style*="background-color: #e8e8e8" i],
html[data-xmas="on"] section[style*="background: rgb(232, 232, 232)"],
html[data-xmas="on"] section[style*="background-color: rgb(232, 232, 232)"],
html[data-xmas="on"] section[class*="bg-[#e8e8e8]"]{background-color:var(--x-tint)!important}
html[data-xmas="on"] section[style*="background:#000" i],
html[data-xmas="on"] section[style*="background: #000" i],
html[data-xmas="on"] section[style*="background-color:#000" i],
html[data-xmas="on"] section[style*="background-color: #000" i],
html[data-xmas="on"] section[style*="background:#0a0a0a" i],
html[data-xmas="on"] section[style*="background: #0a0a0a" i],
html[data-xmas="on"] section[style*="background-color:#0a0a0a" i],
html[data-xmas="on"] section[style*="background-color: #0a0a0a" i],
html[data-xmas="on"] section[style*="background: rgb(0, 0, 0)"],
html[data-xmas="on"] section[style*="background-color: rgb(0, 0, 0)"],
html[data-xmas="on"] section[style*="background: rgb(10, 10, 10)"],
html[data-xmas="on"] section[style*="background-color: rgb(10, 10, 10)"],
html[data-xmas="on"] section[class*="bg-black"]{background-color:var(--x-black)!important}
html[data-xmas="on"] section[style*="background:#111" i],
html[data-xmas="on"] section[style*="background: #111" i],
html[data-xmas="on"] section[style*="background-color:#111" i],
html[data-xmas="on"] section[style*="background-color: #111" i],
html[data-xmas="on"] section[style*="background:#1d1d1f" i],
html[data-xmas="on"] section[style*="background: #1d1d1f" i],
html[data-xmas="on"] section[style*="background-color:#1d1d1f" i],
html[data-xmas="on"] section[style*="background-color: #1d1d1f" i],
html[data-xmas="on"] section[style*="background: rgb(17, 17, 17)"],
html[data-xmas="on"] section[style*="background-color: rgb(17, 17, 17)"],
html[data-xmas="on"] section[style*="background: rgb(29, 29, 31)"],
html[data-xmas="on"] section[style*="background-color: rgb(29, 29, 31)"]{background-color:var(--x-card)!important}
/* Home hero: the square photo has pure-black edges; fade them into the palette colour so no box shows */
html[data-xmas="on"] .hero__bg{
  -webkit-mask-image:linear-gradient(to right,transparent 0,#000 14%,#000 86%,transparent 100%);
  mask-image:linear-gradient(to right,transparent 0,#000 14%,#000 86%,transparent 100%);
}
/* Illustrations with a baked-in light backdrop blend into the mint background */
html[data-xmas="on"] .pi-section img{mix-blend-mode:multiply}
@media (prefers-color-scheme:dark){
  html[data-xmas="on"] .pricing-section{background:var(--x-base)!important}
  html[data-xmas="on"] .pricing-title,
  html[data-xmas="on"] .pricing-eyebrow{color:var(--x-light)!important}
  html[data-xmas="on"] .pricing-combo{color:var(--x-soft)!important}
  html[data-xmas="on"] .pricing-badge{background:var(--x-light)!important;color:var(--x-deep)!important}
}
`

// Apple-style holiday palettes. One is chosen at random on every page load (refresh).
type Palette = Record<string, string>
const PALETTES: Palette[] = [
  { // forest
    '--x-deep': '#284B44', '--x-base': '#0d1f1d', '--x-black': '#0b1a18', '--x-card': '#12302b',
    '--x-mid': '#4E898F', '--x-soft': '#A7CCAD', '--x-light': '#F8F3A2', '--x-accent': '#D5E449',
    '--x-cream': '#F8FEE2', '--x-tint': '#E3F0DD',
    '--x-deep-rgb': '40,75,68', '--x-mid-rgb': '78,137,143', '--x-light-rgb': '248,243,162', '--x-accent-rgb': '213,228,73',
    '--x-accent-hsl': '64 69% 58%', '--x-deep-hsl': '166 27% 22%',
  },
  { // berry
    '--x-deep': '#54152D', '--x-base': '#2A0A17', '--x-black': '#200711', '--x-card': '#3F1224',
    '--x-mid': '#A03C80', '--x-soft': '#EDB8D2', '--x-light': '#F4C9B8', '--x-accent': '#E5543B',
    '--x-cream': '#FBEAF2', '--x-tint': '#F4D3E1',
    '--x-deep-rgb': '84,21,45', '--x-mid-rgb': '160,60,128', '--x-light-rgb': '244,201,184', '--x-accent-rgb': '229,84,59',
    '--x-accent-hsl': '8 77% 56%', '--x-deep-hsl': '340 60% 21%',
  },
  { // blue
    '--x-deep': '#0B2349', '--x-base': '#071833', '--x-black': '#051228', '--x-card': '#0F2E5C',
    '--x-mid': '#7968B4', '--x-soft': '#8CCBF9', '--x-light': '#CFE6F7', '--x-accent': '#4DA8DF',
    '--x-cream': '#E6F4FD', '--x-tint': '#CDE5F7',
    '--x-deep-rgb': '11,35,73', '--x-mid-rgb': '121,104,180', '--x-light-rgb': '207,230,247', '--x-accent-rgb': '77,168,223',
    '--x-accent-hsl': '204 71% 58%', '--x-deep-hsl': '217 74% 16%',
  },
]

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
    const html = document.documentElement
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)]
    for (const [k, v] of Object.entries(palette)) html.style.setProperty(k, v)
    html.setAttribute('data-xmas', 'on')
    return () => {
      html.removeAttribute('data-xmas')
      for (const k of Object.keys(palette)) html.style.removeProperty(k)
    }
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
      'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:45'
    document.body.appendChild(canvas)
    const stop = startSnow(canvas, 70)
    return () => {
      stop()
      canvas.remove()
    }
  }, [pairs, onBooking])

  // snow behind the UI: a soft canvas inside every section, painted above the section
  // background but below its content (isolation + z-index:-1). Together with the overlay
  // snow in front this gives depth. Not on booking / payment pages.
  useEffect(() => {
    if (!pairs || onBooking) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    type Back = { canvas: HTMLCanvasElement; stop: () => void; undoPosition: boolean }
    const backs = new Map<HTMLElement, Back>()
    const attach = (sec: HTMLElement) => {
      if (backs.has(sec)) return
      const r = sec.getBoundingClientRect()
      if (r.height < 160 || r.width < 240) return
      const cs = getComputedStyle(sec)
      if (cs.display === 'none') return
      const canvas = document.createElement('canvas')
      canvas.setAttribute('aria-hidden', 'true')
      canvas.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1'
      const undoPosition = cs.position === 'static'
      if (undoPosition) sec.style.position = 'relative'
      sec.style.isolation = 'isolate'
      sec.insertBefore(canvas, sec.firstChild)
      backs.set(sec, { canvas, stop: startSnow(canvas, 40, { dpr: 1, scale: 0.8, alpha: 0.8 }), undoPosition })
    }
    let queued = 0
    const scan = () => {
      queued = 0
      document.querySelectorAll<HTMLElement>('section, footer').forEach(attach)
      backs.forEach((b, sec) => {
        if (!sec.isConnected) {
          b.stop()
          backs.delete(sec)
        }
      })
    }
    scan()
    const obs = new MutationObserver(() => {
      if (!queued) queued = requestAnimationFrame(scan)
    })
    obs.observe(document.body, { childList: true, subtree: true })
    return () => {
      obs.disconnect()
      cancelAnimationFrame(queued)
      backs.forEach((b, sec) => {
        b.stop()
        b.canvas.remove()
        sec.style.removeProperty('isolation')
        if (b.undoPosition) sec.style.removeProperty('position')
      })
    }
  }, [pairs, onBooking])

  if (!pairs) return null
  return (
    <>
    <style>{XMAS_CSS}</style>
    <div
      style={{ position: 'fixed', bottom: 16, right: 16, zIndex: 9999, pointerEvents: 'none', background: 'var(--x-deep)', color: 'var(--x-cream)', font: '12px sans-serif', padding: '4px 10px', borderRadius: 999 }}
    >
      Christmas preview (admin only)
    </div>
    </>
  )
}
