'use client'

import { useState, useEffect } from 'react'
import { Settings, User, Shield, FileText, Trophy, type LucideIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { BrandText } from '@/components/shared/brand-text'

// ════════════════════════════════════════════════════════════════════════════
// BottomLinks — Settings / Manage Account / Safety / Legal + version
// ════════════════════════════════════════════════════════════════════════════

export function BottomLinks() {
  const t = useTranslations('member')
  const tp = useTranslations('memberPilot')
  const [version, setVersion] = useState<string>('')
  // Space Pilot is an admin-only beta: stays locked until the API says otherwise.
  const [pilotEnabled, setPilotEnabled] = useState(false)

  useEffect(() => {
    loadVersion()
    void loadPilotAccess()
  }, [])

  const loadPilotAccess = async () => {
    try {
      const res = await fetch('/api/member/pilot', { cache: 'no-store' })
      if (!res.ok) return
      const json: unknown = await res.json().catch(() => null)
      if (typeof json === 'object' && json !== null && (json as Record<string, unknown>).enabled === true) {
        setPilotEnabled(true)
      }
    } catch {
      /* stay locked */
    }
  }

  const loadVersion = async () => {
    try {
      const res = await fetch('/api/version')
      if (res.ok) {
        const data = await res.json()
        setVersion(data.version || '')
      }
    } catch {
      setVersion('1.0.0')
    }
  }

  return (
    <div className="space-y-4 pb-12">
      {/* Primary Links */}
      <div className="space-y-2">
        <BottomLink
          href="/member/pilot"
          icon={Trophy}
          title={tp('menu_title')}
          subtitle={tp('menu_subtitle')}
          disabled={!pilotEnabled}
          badge={tp('beta')}
        />
        <BottomLink
          href="/member/settings"
          icon={Settings}
          title={t('bottom_links.settings.title')}
          subtitle={t('bottom_links.settings.subtitle')}
        />
        <BottomLink
          href="/member/manage"
          icon={User}
          title={t('bottom_links.manage.title')}
          subtitle={t('bottom_links.manage.subtitle')}
        />
        <BottomLink
          href="/member/safety"
          icon={Shield}
          title={t('bottom_links.safety.title')}
          subtitle={t('bottom_links.safety.subtitle')}
        />
        <BottomLink
          href="/member/legal"
          icon={FileText}
          title={t('bottom_links.legal.title')}
          subtitle={t('bottom_links.legal.subtitle')}
        />
      </div>

      {/* Version */}
      {version && (
        <div className="text-center">
          <p className="text-xs text-white/30">{t('bottom_links.version')} {version}</p>
        </div>
      )}
    </div>
  )
}

// ────────────────────────────────────────────────────────────────────────────
// § BOTTOM LINK
// ────────────────────────────────────────────────────────────────────────────

type BottomLinkProps = {
  href: string
  icon: LucideIcon
  title: string
  subtitle: string
  disabled?: boolean
  badge?: string
}

function BottomLink({ href, icon: Icon, title, subtitle, disabled = false, badge }: BottomLinkProps) {
  if (disabled) {
    return (
      <div
        aria-disabled="true"
        className="lg-glass flex cursor-not-allowed select-none items-center justify-between rounded-xl border border-white/10 p-4 opacity-40 grayscale"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5">
            <Icon className="h-5 w-5 text-white" strokeWidth={1.5} />
          </div>
          <div>
            <p className="flex items-center gap-2 font-medium text-white">
              <BrandText text={title} />
              {badge && (
                <span className="rounded-full border border-white/30 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-white/80">
                  {badge}
                </span>
              )}
            </p>
            <p className="text-xs text-white/50">{subtitle}</p>
          </div>
        </div>
      </div>
    )
  }
  return (
    <a
      href={href}
      className="lg-glass group flex items-center justify-between rounded-xl border border-white/10 p-4 transition-all"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5">
          <Icon className="h-5 w-5 text-white" strokeWidth={1.5} />
        </div>
        <div>
          <p className="font-medium text-white"><BrandText text={title} /></p>
          <p className="text-xs text-white/50">{subtitle}</p>
        </div>
      </div>
      <svg
        className="h-5 w-5 text-white/30 transition-transform group-hover:translate-x-1 group-hover:text-white/60"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </a>
  )
}
