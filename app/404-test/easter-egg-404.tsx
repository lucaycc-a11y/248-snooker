'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { Logo } from '@/components/brand/Logo'
import { Pilot404, type Pilot404Labels } from './pilot-404'

type PageText = Record<'code' | 'subtitle' | 'description' | 'cta_book' | 'cta_home', string>

const BACKGROUNDS = [
  { src: '/images/404-desktop-中八桌球-香港新蒲崗.webp', visibility: 'hidden sm:block', position: 'center 40%' },
  { src: '/images/404-mobile-中八桌球-香港新蒲崗.webp', visibility: 'sm:hidden', position: 'center 35%' },
]

const BOOK = 'flex min-h-11 items-center justify-center rounded-[14px] bg-[#25D366] px-8 text-base font-bold text-black'
const HOME = 'flex min-h-11 items-center justify-center rounded-[14px] border border-white/25 px-8 text-base text-white'

/** Shows the normal 404 first; tapping the big number opens the hidden scoreboard. */
export function EasterEgg404({
  page,
  labels,
  intro,
}: {
  page: PageText
  labels: Pilot404Labels
  intro: Record<'title' | 'tagline', string>
}) {
  // 'leaving' plays the zoom-away on the 404 before the iPad comes in.
  const [stage, setStage] = useState<'404' | 'leaving' | 'open'>('404')
  const reduceMotion = useReducedMotion()
  const leaving = stage === 'leaving'

  if (stage === 'open') {
    return (
      <main data-nav-theme="dark" className="relative isolate flex h-[100dvh] flex-col items-center gap-4 overflow-hidden bg-black px-4 py-5 text-white">
        <Image src={BACKGROUNDS[0].src} alt="" fill className="-z-10 scale-110 object-cover opacity-40 blur-xl" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(34,184,107,0.18),transparent_65%)]" />
        <header className="text-center">
          <h1 data-cms-key="pilot404.title" className="text-2xl tracking-[0.25em] [font-family:'Good_Times',sans-serif] sm:text-3xl">{intro.title}</h1>
          <p data-cms-key="pilot404.tagline" className="mt-1 text-sm text-white/65">{intro.tagline}</p>
        </header>
        <motion.div
          className="flex min-h-0 w-full flex-1 flex-col [perspective:1400px]"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.55, rotateX: 55, y: 120 }}
          animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
          transition={{ type: 'spring', stiffness: 110, damping: 17 }}
        >
          <Pilot404 labels={labels} />
        </motion.div>
        <nav className="flex gap-3">
          <a href="/book" data-cms-key="404.cta_book" className={BOOK}>{page.cta_book}</a>
          <a href="/" data-cms-key="404.cta_home" className={HOME}>{page.cta_home}</a>
        </nav>
      </main>
    )
  }

  return (
    <main data-nav-theme="dark" className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-black px-6 py-16 text-white">
      {BACKGROUNDS.map((bg) => (
        <div key={bg.src} className={`pointer-events-none absolute inset-0 ${bg.visibility}`}>
          <Image src={bg.src} alt="" fill className="object-cover" style={{ objectPosition: bg.position }} priority quality={90} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/70" />
        </div>
      ))}
      <motion.section
        className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center"
        animate={leaving ? { opacity: 0, scale: 1.8 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.7, 0, 0.84, 0] }}
        onAnimationComplete={() => {
          if (leaving) setStage('open')
        }}
      >
        <div className="mb-5">
          <Logo variant="full" theme="dark" size={40} />
        </div>
        <h1>
          <button
            type="button"
            data-cms-key="404.code"
            onClick={() => setStage(reduceMotion ? 'open' : 'leaving')}
            className="font-code text-[clamp(6rem,25vw,10rem)] leading-none text-[#22b86b] transition-transform duration-150 [text-shadow:0_0_32px_rgba(34,184,107,0.35)] active:scale-95"
          >
            {page.code}
          </button>
        </h1>
        <p data-cms-key="404.subtitle" className="mt-5 text-balance text-lg leading-relaxed text-white/80 sm:text-xl">{page.subtitle}</p>
        <p data-cms-key="404.description" className="mt-2 max-w-md text-sm leading-relaxed text-white/60 sm:text-base">{page.description}</p>
        <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <a href="/book" data-cms-key="404.cta_book" className={BOOK}>{page.cta_book}</a>
          <a href="/" data-cms-key="404.cta_home" className={HOME}>{page.cta_home}</a>
        </div>
      </motion.section>
    </main>
  )
}
