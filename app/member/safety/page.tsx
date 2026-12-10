'use client'

import { useTranslations } from "next-intl";

import {
  Building2,
  Users,
  Baby,
  CigaretteOff,
  PawPrint,
  ShoppingBag,
  Camera,
  Video,
  AlertTriangle,
  type LucideIcon,
} from 'lucide-react'

// ════════════════════════════════════════════════════════════════════════════
// Safety Page — Venue safety rules from 場地使用守則及條款
// All content verified from official legal documents
// ════════════════════════════════════════════════════════════════════════════

export default function SafetyPage() {
    const tx = useTranslations()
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
            <h1 className="text-lg font-medium text-white">Safety</h1>
            <div className="w-6" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-6">
        <div className="space-y-6">
          {/* Intro */}
          <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6">
            <h2 className="mb-3 text-xl font-bold text-white">{tx("memberSafety.heading")}</h2>
            <p className="text-sm text-white/60">
              {tx("memberSafety.intro")}
                                      </p>
          </section>

          {/* Self-service nature */}
          <SafetyCard
            icon={Building2}
            title={tx("memberSafety.rule_selfservice_title")}
            description={tx("memberSafety.rule_selfservice_desc")}
          />

          {/* Room capacity */}
          <SafetyCard
            icon={Users}
            title={tx("memberSafety.rule_capacity_title")}
            description={tx("memberSafety.rule_capacity_desc")}
          />

          {/* Minors supervision */}
          <SafetyCard
            icon={Baby}
            title={tx("memberSafety.rule_minors_title")}
            description={tx("memberSafety.rule_minors_desc")}
          />

          {/* No smoking */}
          <SafetyCard
            icon={CigaretteOff}
            title={tx("memberSafety.rule_nosmoking_title")}
            description={tx("memberSafety.rule_nosmoking_desc")}
          />

          {/* No pets */}
          <SafetyCard
            icon={PawPrint}
            title={tx("memberSafety.rule_pets_title")}
            description={tx("memberSafety.rule_pets_desc")}
          />

          {/* Personal belongings */}
          <SafetyCard
            icon={ShoppingBag}
            title={tx("memberSafety.rule_belongings_title")}
            description={tx("memberSafety.rule_belongings_desc")}
          />

          {/* Damage reporting */}
          <SafetyCard
            icon={Camera}
            title={tx("memberSafety.rule_damage_title")}
            description={tx("memberSafety.rule_damage_desc")}
          />

          {/* CCTV */}
          <SafetyCard
            icon={Video}
            title={tx("memberSafety.rule_cctv_title")}
            description={tx("memberSafety.rule_cctv_desc")}
          />

          {/* Service interruption */}
          <SafetyCard
            icon={AlertTriangle}
            title={tx("memberSafety.rule_disruption_title")}
            description={tx("memberSafety.rule_disruption_desc")}
          />

          {/* Contact */}
          <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6">
            <h2 className="mb-3 text-lg font-bold text-white">{tx("book.kpay_support_whatsapp")}</h2>
            <div className="space-y-2 text-sm text-white/80">
              <p>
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
              <p>
                <strong>{tx("memberSafety.email_label")}</strong>{' '}
                <a href="mailto:Info@space8.com.hk" className="text-[#22c55e] underline">
                  Info@space8.com.hk
                </a>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

// ────────────────────────────────────────────────────────────────────────────
// § SAFETY CARD
// ────────────────────────────────────────────────────────────────────────────

type SafetyCardProps = {
  icon: LucideIcon
  title: string
  description: string
}

function SafetyCard({ icon: Icon, title, description }: SafetyCardProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5">
          <Icon className="h-6 w-6 text-white" strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="font-bold text-white">{title}</h3>
          <p className="mt-1 text-sm text-white/70">{description}</p>
        </div>
      </div>
    </div>
  )
}
