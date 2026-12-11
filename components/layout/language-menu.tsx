'use client'

import { useEffect, useRef, useState } from 'react'
import { ENABLED_LOCALES } from '@/i18n/enabled-locales'

// Each language is always written in its own script, whatever the page language is.
const NAMES: Record<string, string> = { 'zh-HK': '繁體中文', 'zh-CN': '简体中文', en: 'English' }
const SHORT: Record<string, string> = { 'zh-HK': '繁', 'zh-CN': '简', en: 'EN' }

type Props = {
  current: string
  onSelect: (locale: string) => void
}

/** Every language side by side, for the bottom of menus and pages. */
export function LanguageList({ current, onSelect, className = '', tone = 'dark' }: Props & { className?: string; tone?: 'dark' | 'light' }) {
  const idle = tone === 'light' ? 'border-black/15 text-black/70' : 'border-white/20 text-white/70'
  return (
    <div role="group" aria-label="Language" className={`flex flex-wrap justify-center gap-2 ${className}`}>
      {ENABLED_LOCALES.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={code === current}
          onClick={() => onSelect(code)}
          className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${code === current ? 'border-[#25D366] bg-[#25D366] text-black' : idle}`}
        >
          {NAMES[code] ?? code}
        </button>
      ))}
    </div>
  )
}

/** A small button showing the current language; tapping it lists all of them. */
export function LanguageMenu({ current, onSelect, color, className = '' }: Props & { color: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const outside = (event: Event) => {
      if (event.target instanceof Node && !box.current?.contains(event.target)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div ref={box} className="relative shrink-0">
      <button
        type="button"
        aria-label="Switch language"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`min-h-9 min-w-9 rounded-full px-2 text-[13px] font-semibold ${className}`}
        style={{ color }}
      >
        {SHORT[current] ?? current}
      </button>
      {open ? (
        <ul role="menu" className="absolute right-0 top-full z-[60] mt-2 min-w-36 rounded-2xl border border-white/15 bg-[#10131a] p-1.5 shadow-2xl">
          {ENABLED_LOCALES.map((code) => (
            <li key={code} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={code === current}
                lang={code}
                onClick={() => {
                  setOpen(false)
                  if (code !== current) onSelect(code)
                }}
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-sm ${code === current ? 'font-bold text-[#25D366]' : 'text-white'}`}
              >
                {NAMES[code] ?? code}
                {code === current ? <span aria-hidden>✓</span> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
