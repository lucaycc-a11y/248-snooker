'use client'

import { useTranslations } from "next-intl";

import { useState } from 'react'

// ════════════════════════════════════════════════════════════════════════════
// Privacy & Data Tab — Links to 私隱政策, data request rights, communication prefs
// ════════════════════════════════════════════════════════════════════════════

export function PrivacyDataTab() {
    const tx = useTranslations()
  return (
    <div className="space-y-6">
      {/* Privacy Policy */}
      <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6">
        <h2 className="mb-4 text-lg font-bold text-white">{tx("legal.nav.privacy")}</h2>
        <div className="space-y-3">
          <p className="text-sm text-white/60">
            {tx("memberManage.privacy_intro")}
                                </p>
          <a
            href="/legal/privacy"
            className="block rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white transition-colors hover:bg-white/10"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm">{tx("memberManage.privacy_view")}</span>
              <svg className="h-5 w-5 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </a>
        </div>
      </section>

      {/* Data Rights */}
      <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6">
        <h2 className="mb-4 text-lg font-bold text-white">{tx("memberManage.data_rights_title")}</h2>
        <div className="space-y-3">
          <p className="text-sm text-white/60">
            {tx("memberManage.data_rights_body")}
                                </p>
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            <p className="text-sm text-white">
              <strong>WhatsApp:</strong>{' '}
              <a
                href="https://wa.me/85261808022"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#22c55e] underline"
              >
                +852 6180 8022
              </a>
            </p>
            <p className="mt-2 text-sm text-white">
              <strong>{tx("memberManage.email_label")}</strong>{' '}
              <a href="mailto:Info@space8.com.hk" className="text-[#22c55e] underline">
                Info@space8.com.hk
              </a>
            </p>
            <p className="mt-3 text-xs text-white/40">
              {tx("memberManage.data_rights_sla")}
                                      </p>
          </div>
        </div>
      </section>

      {/* Communication Preferences */}
      <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6">
        <h2 className="mb-4 text-lg font-bold text-white">{tx("memberManage.comms_title")}</h2>
        <p className="text-sm text-white/60">
          {tx("memberManage.comms_body")}
                          </p>
        <a
          href="/member/settings"
          className="mt-3 block rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white transition-colors hover:bg-white/10"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm">{tx("memberManage.comms_cta")}</span>
            <svg className="h-5 w-5 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </a>
      </section>
    </div>
  )
}
