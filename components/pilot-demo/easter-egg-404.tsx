'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { Logo } from '@/components/brand/Logo'
import { demoPublic } from '@/lib/feature/demo-release'
import { useIsAdmin } from '@/lib/feature/use-is-admin'
import type { PilotDemoLabels, PilotPlayerText } from '@/components/pilot-demo/label-keys'

// Loaded only once the ball is potted: not-found code ships alongside every page.
const PilotPlayer = dynamic(() => import('@/components/pilot-demo/pilot-player').then((m) => m.PilotPlayer), { ssr: false })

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
        className="absolute inset-0 block"
        animate={
          potting
            ? { x: 0, y: ['0em', '-0.12em', '0.5em'], rotate: 360, scale: [1, 1.05, 0] }
            : still
              ? {}
              : { x: [0, -7, 6, -3, 0], rotate: [0, -22, 18, -8, 0] }
        }
        transition={potting ? { duration: 0.65, times: [0, 0.3, 1], ease: 'easeIn' } : { duration: 0.8, delay: 1.2, repeat: Infinity, repeatDelay: 2 }}
      >
        {/* Same ball as the About page; scaled up to crop the photo's transparent padding. */}
        <Image src="/images/space8-about-photos/images/about-8ball.webp" alt="" fill priority sizes="160px" className="scale-[1.203] select-none object-contain" />
      </motion.span>
    </span>
  )
}

/** Shows the normal 404 first; potting the 8-ball (the "0") opens the hidden scoreboard. */
export function EasterEgg404({
  page,
  labels,
  player,
  intro,
  base,
}: {
  page: PageText
  labels: PilotDemoLabels
  player: PilotPlayerText
  intro: Record<'title' | 'tagline' | 'hint', string>
  /** Locale path prefix for the links, '' for the default locale. */
  base: string
}) {
  // 'leaving' pots the 8-ball, then zooms the 404 away before the iPad comes in.
  const [stage, setStage] = useState<'404' | 'leaving' | 'open'>('404')
  const reduceMotion = useReducedMotion()
  const leaving = stage === 'leaving'
  // The ball and its game are hidden from the public until release.
  const isAdmin = useIsAdmin()
  const egg = demoPublic() || isAdmin

  if (stage === 'open') {
    return (
      <main data-nav-theme="dark" className="relative isolate flex h-[100dvh] flex-col items-center justify-center gap-4 overflow-hidden lg:gap-8 bg-black px-4 py-5 text-white">
        <Image src={BACKGROUNDS[0].src} alt="" fill className="-z-10 scale-110 object-cover opacity-40 blur-xl" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(34,184,107,0.18),transparent_65%)]" />
        <header className="text-center">
          <h1 data-cms-key="pilot404.title" className="text-2xl tracking-[0.25em] [font-family:'Good_Times',sans-serif] sm:text-3xl lg:text-4xl">{intro.title}</h1>
          <p data-cms-key="pilot404.tagline" className="mt-1 text-sm text-white/65 lg:text-base">{intro.tagline}</p>
        </header>
        {/* No 3D tilt: a lasting transform or perspective here would trap the full-screen overlay. */}
        <motion.div
          className="flex min-h-0 w-full flex-1 flex-col justify-center sm:max-h-[min(calc((100vw-2rem)*0.712+56px),1249px)]"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.55, y: 120 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 110, damping: 17 }}
        >
          <PilotPlayer labels={labels} text={player} fill className="min-h-0 flex-1" />
        </motion.div>
        <nav className="flex gap-3">
          <a href={`${base}/book`} data-cms-key="404.cta_book" className={BOOK}>{page.cta_book}</a>
          <a href={base || '/'} data-cms-key="404.cta_home" className={HOME}>{page.cta_home}</a>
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
        {egg ? null : (
          <h1 data-cms-key="404.code" className="font-code text-[clamp(6rem,25vw,10rem)] leading-none text-[#22b86b] [text-shadow:0_0_32px_rgba(34,184,107,0.35)]">
            {page.code}
          </h1>
        )}
        {egg ? (
          <>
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
          </>
        ) : null}
        <p data-cms-key="404.subtitle" className="mt-5 text-balance text-lg leading-relaxed text-white/80 sm:text-xl">{page.subtitle}</p>
        <p data-cms-key="404.description" className="mt-2 max-w-md text-sm leading-relaxed text-white/60 sm:text-base">{page.description}</p>
        <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <a href={`${base}/book`} data-cms-key="404.cta_book" className={BOOK}>{page.cta_book}</a>
          <a href={base || '/'} data-cms-key="404.cta_home" className={HOME}>{page.cta_home}</a>
        </div>
      </motion.section>
    </main>
  )
}
