'use client'

import { useIsAdmin, useIsSuperAdmin } from '@/lib/feature/use-is-admin'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Bell, ChevronRight, CircleHelp, FileText, Globe2, LogOut, ShieldCheck, UserRound, type LucideIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { IdentityLockedNote } from '@/components/member/IdentityLockedNote'
import { useTranslations } from 'next-intl'
import { MemberLanguage } from '@/components/member/member-language'
import DeleteDataModal from '@/components/member/DeleteDataModal'

// ════════════════════════════════════════════════════════════════════════════
// Settings Page — Name, phone (RO), email (RO), notifications, language, sign out
// Changes to phone/email go through existing auth flows (email link + OTP)
// ════════════════════════════════════════════════════════════════════════════

export default function SettingsPage() {
    const tx = useTranslations()
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<{
    display_name: string | null
    phone: string | null
    email: string | null
  } | null>(null)

  const [notifPrefs, setNotifPrefs] = useState({
    booking_reminders: true,
    points_updates: true,
    offers: true,
  })

  const isAdmin = useIsAdmin()
  const isSuperAdmin = useIsSuperAdmin()

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    // SECURITY: Use getUser() not getSession() for client-side auth checks
    // getSession() reads cookies which can be forged; getUser() validates with auth server
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      router.push('/auth/login')
      return
    }

    // Query only columns that exist in users table schema
    // (notification_preferences and preferred_locale don't exist in the schema)
    const { data, error: profileError } = await supabase
      .from('users')
      .select('display_name, phone, email')
      .eq('id', user.id)
      .single()

    if (profileError) {
      console.error('[Settings] Profile fetch failed:', profileError.message)
    }

    if (data) {
      setProfile(data)
    }
    setLoading(false)
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const handleSignOutAllDevices = async () => {
    // Sign out globally (invalidates all sessions)
    await supabase.auth.signOut({ scope: 'global' })
    router.push('/')
  }

  const handleNotifToggle = async (key: keyof typeof notifPrefs) => {
    const newPrefs = { ...notifPrefs, [key]: !notifPrefs[key] }
    setNotifPrefs(newPrefs)

    // Note: notification_preferences column doesn't exist in users table schema
    // This is client-side state only until the column is added
    console.warn('[Settings] notification_preferences column does not exist in users table')
  }


  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#05070C] via-[#0A0D12] to-[#0F131C]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
      </div>
    )
  }

  if (isSuperAdmin) {
    return <AdminSettingsPreview profile={profile} onSignOut={handleSignOut} onSignOutAll={handleSignOutAllDevices} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#05070C] via-[#0A0D12] to-[#0F131C]">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0A0D12]/80 backdrop-blur-xl">
        <div className="mx-auto max-w-3xl px-4 py-4">
          <div className="flex items-center justify-between">
            <a href="/member" className="text-white/60 transition-colors hover:text-white">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </a>
            <h1 className="text-lg font-medium text-white">Settings</h1>
            <div className="w-6" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-6">
        <div className="space-y-6">
          {/* Profile Section */}
          <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6">
            <h2 className="mb-4 text-lg font-bold text-white">{tx("memberSettings.profile_heading")}</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-white/50">{tx("memberSettings.name")}</label>
                <p className="mt-1 text-white">{profile?.display_name ?? tx("member.settings.not_set")}</p>
              </div>
              <div>
                <label className="text-sm text-white/50">{tx("memberSettings.phone_readonly")}</label>
                <p className="mt-1 text-white">{profile?.phone ?? tx("member.settings.not_set")}</p>
              </div>
              <div>
                <label className="text-sm text-white/50">{tx("memberSettings.email_readonly")}</label>
                <p className="mt-1 text-white">{profile?.email ?? tx("member.settings.not_set")}</p>
                <IdentityLockedNote />
              </div>
            </div>
          </section>

          {/* App Settings */}
          <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6">
            <h2 className="mb-4 text-lg font-bold text-white">{tx("memberSettings.app_settings")}</h2>
            <div className="space-y-4">
              <ToggleRow
                label={tx("memberSettings.booking_reminders")}
                checked={notifPrefs.booking_reminders}
                onChange={() => handleNotifToggle('booking_reminders')}
              />
              <ToggleRow
                label={tx("memberSettings.points_updates")}
                checked={notifPrefs.points_updates}
                onChange={() => handleNotifToggle('points_updates')}
              />
              <ToggleRow
                label={tx("memberSettings.promo_updates")}
                checked={notifPrefs.offers}
                onChange={() => handleNotifToggle('offers')}
              />
              {isAdmin ? (
                <div className="border-t border-white/10 pt-4">
                  <label className="text-sm text-white/50">{tx("memberSettings.language")}</label>
                  <MemberLanguage className="mt-2 !justify-start" />
                </div>
              ) : null}
            </div>
          </section>

          {/* Sign Out */}
          <section className="space-y-3">
            <button
              onClick={handleSignOut}
              className="w-full rounded-xl border border-white/10 bg-gradient-to-r from-white/5 to-transparent p-4 text-center font-medium text-white transition-all hover:border-white/20 hover:from-white/10"
            >
              {tx("memberSettings.sign_out")}
                                      </button>
            <button
              onClick={handleSignOutAllDevices}
              className="w-full rounded-xl border border-red-500/20 bg-gradient-to-r from-red-500/5 to-transparent p-4 text-center text-sm text-red-400 transition-all hover:border-red-500/40 hover:from-red-500/10"
            >
              {tx("memberSettings.sign_out_others")}
                                      </button>
          </section>

          {/* Delete Account */}
          <DeleteAccountSection />
        </div>
      </div>
    </div>
  )
}

// ────────────────────────────────────────────────────────────────────────────
// § DELETE ACCOUNT SECTION — shared modal; all rules enforced server-side
// ────────────────────────────────────────────────────────────────────────────

function DeleteAccountSection({ compact = false }: { compact?: boolean }) {
  const t = useTranslations('deleteAccount')
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={compact ? "w-full min-h-[52px] px-4 text-left font-medium text-red-400 hover:bg-white/5" : "w-full rounded-xl border border-red-500/40 bg-gradient-to-r from-red-500/10 to-transparent p-4 text-center font-medium text-red-400 transition-all hover:border-red-500/60 hover:from-red-500/20"}
        data-cms-key="deleteAccount.title"
      >
        {t('title')}
      </button>
      <DeleteDataModal isOpen={open} onClose={() => setOpen(false)} hasActiveBookings={false} />
    </>
  )
}

// ────────────────────────────────────────────────────────────────────────────
// § TOGGLE ROW
// ────────────────────────────────────────────────────────────────────────────

type ToggleRowProps = {
  label: string
  checked: boolean
  onChange: () => void
}

function ToggleRow({ label, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-white">{label}</span>
      <button
        onClick={onChange}
        className={`relative h-6 w-11 rounded-full transition-colors ${
          checked ? 'bg-[#22c55e]' : 'bg-white/20'
        }`}
      >
        <motion.div
          className="absolute top-1 h-4 w-4 rounded-full bg-white"
          animate={{ left: checked ? 24 : 4 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  )
}


type PreviewProfile = { display_name: string | null; phone: string | null; email: string | null } | null

function AdminSettingsPreview({ profile, onSignOut, onSignOutAll }: {
  profile: PreviewProfile
  onSignOut: () => Promise<void>
  onSignOutAll: () => Promise<void>
}) {
  const tx = useTranslations()
  const [version, setVersion] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/version', { cache: 'no-store', signal: controller.signal })
      .then(async res => res.ok ? await res.json() : null)
      .then(data => {
        if (!controller.signal.aborted && typeof data?.version === 'string') setVersion(data.version)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  return (
    <main data-testid="admin-settings-preview" className="min-h-[100svh] bg-[#090b0d] text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#090b0d]">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3 sm:px-6">
          <a href="/member" aria-label={tx('memberExtra.back_account')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/80 hover:bg-white/10">
            <ArrowLeft size={21} aria-hidden />
          </a>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[#45db87]">SPACE8 · (test)</div>
            <h1 className="text-xl font-semibold">{tx('nav.settings')}</h1>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-2xl space-y-5 px-4 pb-12 pt-6 sm:px-6">
        <section className="rounded-[22px] border border-white/10 bg-[#15191b] p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#202c26] text-[#65ed9e]"><UserRound size={24} aria-hidden /></span>
            <div className="min-w-0 flex-1">
              <p className="break-words text-lg font-semibold">{profile?.display_name ?? tx('memberExtra.member_word')}</p>
              <p className="break-all text-sm text-white/60">{profile?.email ?? profile?.phone ?? tx('memberSettings.not_set')}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-sm">
            <span className="text-white/60">{tx('member.bottom_links.version')}</span>
            <span className="tabular-nums">{version ?? '—'} (test)</span>
          </div>
        </section>

        <div>
          <h2 className="mb-2 px-1 text-sm font-semibold text-white/55">{tx('memberSettings.profile_heading')}</h2>
          <div className="divide-y divide-white/10 overflow-hidden rounded-[20px] border border-white/10 bg-[#15191b]">
            <PreviewSettingsLink href="/member/manage" icon={UserRound} title={tx('memberManage.personal_heading')} detail={tx('memberManage.security_title')} />
            <PreviewSettingsLink href="/member/safety" icon={ShieldCheck} title={tx('member.bottom_links.safety.title')} />
          </div>
        </div>

        <div>
          <h2 className="mb-2 px-1 text-sm font-semibold text-white/55">{tx('memberSettings.app_settings')}</h2>
          <div className="divide-y divide-white/10 overflow-hidden rounded-[20px] border border-white/10 bg-[#15191b]">
            <PreviewSettingsLink href="/member/inbox" icon={Bell} title={tx('member.actions.inbox.title')} detail={tx('member.actions.inbox.subtitle')} />
            <div className="flex min-h-[62px] flex-wrap items-center gap-3 px-4 py-3">
              <Globe2 className="shrink-0 text-[#65ed9e]" size={20} strokeWidth={1.7} aria-hidden />
              <span className="flex-1 text-sm font-medium">{tx('memberSettings.language')}</span>
              <MemberLanguage className="!justify-end" />
            </div>
          </div>
        </div>

        <div className="divide-y divide-white/10 overflow-hidden rounded-[20px] border border-white/10 bg-[#15191b]">
          <PreviewSettingsLink href="/legal/privacy" icon={ShieldCheck} title={tx('legal.nav.privacy')} />
          <PreviewSettingsLink href="/member/legal" icon={FileText} title={tx('member.bottom_links.legal.title')} />
          <PreviewSettingsLink href="/faq" icon={CircleHelp} title={tx('nav.faq')} />
          <PreviewSettingsLink href="/member/help" icon={CircleHelp} title={tx('member.actions.help.title')} />
        </div>

        <div className="divide-y divide-white/10 overflow-hidden rounded-[20px] border border-white/10 bg-[#15191b]">
          <button type="button" onClick={onSignOut} className="flex min-h-[54px] w-full items-center gap-3 px-4 text-left text-sm font-medium hover:bg-white/5">
            <LogOut size={20} strokeWidth={1.7} className="text-white/75" aria-hidden /> {tx('memberSettings.sign_out')}
          </button>
          <button type="button" onClick={onSignOutAll} className="min-h-[54px] w-full px-4 text-left text-sm text-white/70 hover:bg-white/5">{tx('memberSettings.sign_out_others')}</button>
          <DeleteAccountSection compact />
        </div>
      </div>
    </main>
  )
}

function PreviewSettingsLink({ href, icon: Icon, title, detail }: {
  href: string
  icon: LucideIcon
  title: string
  detail?: string
}) {
  return (
    <a href={href} className="flex min-h-[58px] items-center gap-3 px-4 py-3 hover:bg-white/5">
      <Icon size={20} strokeWidth={1.7} className="shrink-0 text-[#65ed9e]" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{title}</span>
        {detail && <span className="mt-0.5 block text-xs text-white/55">{detail}</span>}
      </span>
      <ChevronRight size={17} className="shrink-0 text-white/35" aria-hidden />
    </a>
  )
}
