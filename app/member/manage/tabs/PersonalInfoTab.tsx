'use client'

import { useTranslations } from "next-intl";

import { useState } from 'react'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { IdentityLockedNote } from '@/components/member/IdentityLockedNote'

// ════════════════════════════════════════════════════════════════════════════
// Personal Info Tab — Name, gender, phone (RO), email (RO)
// ════════════════════════════════════════════════════════════════════════════

type Props = {
  profile: {
    display_name: string | null
    email: string | null
    phone: string | null
    gender: string | null
    birthday_set: boolean
  } | null
  onUpdate: () => void
}

export function PersonalInfoTab({ profile, onUpdate }: Props) {
    const tx = useTranslations()
  const supabase = createClient()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    display_name: profile?.display_name ?? '',
    gender: profile?.gender ?? '',
  })
  const [error, setError] = useState('')

  const handleSave = async () => {
    setSaving(true)
    setError('')

    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return

    // Attempt update
    const { error: updateError } = await supabase
      .from('users')
      .update({
        display_name: form.display_name || null,
        gender: form.gender || null,
      })
      .eq('id', session.user.id)

    if (updateError) {
      setError(updateError.message)
      setSaving(false)
      return
    }

    setEditing(false)
    setSaving(false)
    onUpdate()
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">{tx("memberManage.personal_heading")}</h2>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="rounded-lg bg-[#22c55e] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#16a34a]"
            >
              {tx("memberManage.edit")}
                                      </button>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="text-sm text-white/50">{tx("memberManage.name")}</label>
            {editing ? (
              <input
                type="text"
                value={form.display_name}
                onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-[#22c55e] focus:outline-none"
              />
            ) : (
              <p className="mt-1 text-white">{profile?.display_name ?? tx("member.settings.not_set")}</p>
            )}
          </div>

          <div>
            <label className="text-sm text-white/50">{tx("memberManage.gender")}</label>
            {editing ? (
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-[#22c55e] focus:outline-none"
              >
                <option value="">{tx("member.settings.not_set")}</option>
                <option value="male">{tx("memberManage.gender_male")}</option>
                <option value="female">{tx("memberManage.gender_female")}</option>
                <option value="other">{tx("memberManage.gender_other")}</option>
              </select>
            ) : (
              <p className="mt-1 text-white">
                {profile?.gender === 'male' ? tx("memberManage.gender_male") : profile?.gender === 'female' ? tx("memberManage.gender_female") : profile?.gender === 'other' ? tx("memberManage.gender_other") : tx("member.settings.not_set")}
              </p>
            )}
          </div>

          <div>
            <label className="text-sm text-white/50">{tx("memberManage.phone_readonly")}</label>
            <p className="mt-1 text-white">{profile?.phone ?? tx("member.settings.not_set")}</p>
          </div>

          <div>
            <label className="text-sm text-white/50">{tx("memberManage.email_readonly")}</label>
            <p className="mt-1 text-white">{profile?.email ?? tx("member.settings.not_set")}</p>
            <IdentityLockedNote />
          </div>
        </div>

        {editing && (
          <div className="mt-6 flex gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 rounded-lg bg-[#22c55e] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#16a34a] disabled:opacity-50"
            >
              {saving ? tx("member.settings.notifications.saving") : tx("memberExtra.save")}
            </button>
            <button
              onClick={() => {
                setEditing(false)
                setError('')
                setForm({
                  display_name: profile?.display_name ?? '',
                  gender: profile?.gender ?? '',
                })
              }}
              className="flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              {tx("memberManage.cancel")}
                                      </button>
          </div>
        )}
      </section>
    </div>
  )
}
