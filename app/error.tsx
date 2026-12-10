'use client'

import Image from 'next/image'
import { Logo } from '@/components/brand/Logo'

// Root error boundary sits outside any intl provider, so it carries its own tiny
// dictionary and reads the NEXT_LOCALE cookie (set by the language switcher).
const COPY = {
  'zh-HK': { sub: '出錯了', desc: '系統遇到問題。請稍後再試，或返回主頁重新開始。', retry: '重試', home: '回到主頁' },
  'zh-CN': { sub: '出错了', desc: '系统遇到问题。请稍后再试，或返回主页重新开始。', retry: '重试', home: '回到主页' },
  en: { sub: 'Something went wrong', desc: 'The system hit a problem. Try again in a moment, or go back home and start over.', retry: 'Try again', home: 'Back to home' },
} as const

function readLocale(): keyof typeof COPY {
  if (typeof document === 'undefined') return 'zh-HK'
  const seg = window.location.pathname.split('/')[1]
  if (seg === 'en' || seg === 'zh-CN') return seg
  const m = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=([^;]+)/)
  const v = m ? decodeURIComponent(m[1]) : ''
  return v === 'en' || v === 'zh-CN' ? v : 'zh-HK'
}

export default function Error({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const c = COPY[readLocale()]
  return (
    <main
      data-nav-theme="dark"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-6 py-16 text-white"
    >
      {/* Desktop background */}
      <div className="pointer-events-none absolute inset-0 hidden sm:block">
        <Image
          src="/images/404-desktop-中八桌球-香港新蒲崗.webp"
          alt="Error background"
          fill
          className="object-cover"
          style={{ objectPosition: 'center 40%' }}
          priority
          quality={90}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/70" />
      </div>

      {/* Mobile background */}
      <div className="pointer-events-none absolute inset-0 sm:hidden">
        <Image
          src="/images/404-mobile-中八桌球-香港新蒲崗.webp"
          alt="Error background"
          fill
          className="object-cover"
          style={{ objectPosition: 'center 35%' }}
          priority
          quality={90}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/70" />
      </div>

      <section className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        <div className="mb-5">
          <Logo variant="full" theme="dark" size={40} />
        </div>
        <h1
          data-cms-key="error.code"
          className="font-code text-[clamp(6rem,25vw,10rem)] leading-none text-[#22b86b] [text-shadow:0_0_32px_rgba(34,184,107,0.35)]"
        >
          ERROR
        </h1>
        <p
          data-cms-key="error.subtitle"
          className="mt-5 text-balance font-[var(--font-sans)] text-lg leading-relaxed text-white/80 sm:text-xl"
        >
          {c.sub}
        </p>
        <p
          data-cms-key="error.description"
          className="mt-2 max-w-md font-[var(--font-sans)] text-sm leading-relaxed text-white/60 sm:text-base"
        >
          {c.desc}
        </p>

        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <button
            onClick={() => reset()}
            data-cms-key="error.cta_retry"
            className="flex min-h-11 w-full items-center justify-center rounded-[14px] border border-[#25D366] bg-[#25D366] px-8 py-3 text-base font-bold text-black transition-[transform,background-color] duration-150 hover:scale-[1.02] hover:bg-[#1FB855] sm:w-auto"
          >
            {c.retry}
          </button>
          <a
            href="/"
            data-cms-key="error.cta_home"
            className="flex min-h-11 w-full items-center justify-center rounded-[14px] border border-white/25 bg-transparent px-8 py-3 text-base font-medium text-white transition-colors duration-150 hover:border-white/60 hover:bg-white/10 sm:w-auto"
          >
            {c.home}
          </a>
        </div>
      </section>
    </main>
  )
}
