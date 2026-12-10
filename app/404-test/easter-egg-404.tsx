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

/** The ball nudges now and then to invite a tap; when potted it rolls down into a pocket. */
function EightBall({ potting, still }: { potting: boolean; still: boolean }) {
  return (
    <span aria-hidden className="relative block h-[0.74em] w-[0.74em]">
      <motion.span
        className="absolute inset-x-0 -bottom-[0.24em] mx-auto h-[0.32em] w-[0.72em] rounded-[50%] bg-black shadow-[0_0_0_3px_rgba(34,184,107,0.7)]"
        initial={false}
        animate={{ opacity: potting ? 1 : 0, scale: potting ? 1 : 0.4 }}
        transition={{ duration: 0.2 }}
      />
      <motion.span
        className="absolute inset-0 flex items-center justify-center rounded-full bg-[radial-gradient(circle_at_32%_28%,#6b6f76,#17181b_45%,#000_80%)] shadow-[0_0.08em_0.16em_rgba(0,0,0,0.6),0_0_0.2em_rgba(34,184,107,0.45)]"
        animate={
          potting
            ? { x: 0, y: ['0em', '-0.12em', '0.5em'], rotate: 360, scale: [1, 1.05, 0] }
            : still
              ? {}
              : { x: [0, -7, 6, -3, 0], rotate: [0, -22, 18, -8, 0] }
        }
        transition={potting ? { duration: 0.65, times: [0, 0.3, 1], ease: 'easeIn' } : { duration: 0.8, delay: 1.2, repeat: Infinity, repeatDelay: 2 }}
      >
        <span className="flex h-[52%] w-[52%] items-center justify-center rounded-full bg-white">
          <span className="font-sans text-[0.26em] font-bold leading-none text-black [text-shadow:none]">8</span>
        </span>
      </motion.span>
    </span>
  )
}

/** Shows the normal 404 first; potting the 8-ball (the "0") opens the hidden scoreboard. */
export function EasterEgg404({
  page,
  labels,
  intro,
}: {
  page: PageText
  labels: Pilot404Labels
  intro: Record<'title' | 'tagline' | 'hint', string>
}) {
  // 'leaving' pots the 8-ball, then zooms the 404 away before the iPad comes in.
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
        transition={{ duration: 0.4, delay: leaving ? 0.7 : 0, ease: [0.7, 0, 0.84, 0] }}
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
            aria-label={`${page.code} ${intro.hint}`}
            disabled={leaving}
            onClick={() => setStage(reduceMotion ? 'open' : 'leaving')}
            className="font-code flex items-center gap-[0.08em] text-[clamp(6rem,25vw,10rem)] leading-none text-[#22b86b] [text-shadow:0_0_32px_rgba(34,184,107,0.35)]"
          >
            <span aria-hidden>{page.code.slice(0, 1)}</span>
            <EightBall potting={leaving} still={Boolean(reduceMotion)} />
            <span aria-hidden>{page.code.slice(2)}</span>
          </button>
        </h1>
        <motion.p
          data-cms-key="pilot404.hint"
          className="mt-6 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm text-white/85 backdrop-blur"
          initial={reduceMotion ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: leaving ? 0 : 1, y: 0 }}
          transition={{ delay: leaving ? 0 : 1, duration: 0.4 }}
        >
          {intro.hint}
        </motion.p>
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
