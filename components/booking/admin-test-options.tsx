"use client"

import { AlertTriangle } from "lucide-react"
import { useTranslations } from "next-intl"
import { tokens } from "@/app/styles/tokens"

// paid: payment gateway, slot hidden from the public. free: confirmed directly, slot hidden.
// maintenance: confirmed directly, slot shows as booked on the website.
export type AdminTestChoice = "paid" | "free" | "maintenance"

const ORANGE = "#FF9F0A"

function Choice({ active, label, cmsKey, onClick }: { active: boolean; label: string; cmsKey: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      data-cms-key={cmsKey}
      style={{
        flex: 1,
        minHeight: 44,
        padding: "0 10px",
        borderRadius: tokens.radius.input,
        border: `1px solid ${active ? ORANGE : "rgba(255,159,10,0.3)"}`,
        background: active ? ORANGE : "transparent",
        color: active ? "#000" : ORANGE,
        fontWeight: 600,
        fontSize: 13.5,
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  )
}

export function AdminTestOptions({
  value,
  onChange,
  gatewayIsTest,
}: {
  value: AdminTestChoice
  onChange: (next: AdminTestChoice) => void
  /** false when "paid" runs the ordinary public checkout, which does not flag the booking as a test. */
  gatewayIsTest: boolean
}) {
  const t = useTranslations("book")
  const hidden = value !== "maintenance"
  const description =
    value === "maintenance"
      ? t("test_desc_maintenance")
      : value === "free"
        ? t("test_desc_free")
        : gatewayIsTest
          ? t("test_desc_paid")
          : t("test_desc_paid_public")

  return (
    <div
      style={{
        background: "rgba(255,159,10,0.08)",
        border: "1px solid rgba(255,159,10,0.3)",
        borderRadius: tokens.radius.input,
        padding: "12px 16px",
        marginBottom: 20,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 600, color: ORANGE, marginBottom: 10 }}>
        <AlertTriangle size={16} />
        <span data-cms-key="book.test_mode_title">{t("test_mode_title")}</span>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <Choice active={hidden} label={t("test_opt_hidden")} cmsKey="book.test_opt_hidden" onClick={() => { if (!hidden) onChange("paid") }} />
        <Choice active={!hidden} label={t("test_opt_maintenance")} cmsKey="book.test_opt_maintenance" onClick={() => onChange("maintenance")} />
      </div>
      {hidden && (
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <Choice active={value === "paid"} label={t("test_opt_paid")} cmsKey="book.test_opt_paid" onClick={() => onChange("paid")} />
          <Choice active={value === "free"} label={t("test_opt_free")} cmsKey="book.test_opt_free" onClick={() => onChange("free")} />
        </div>
      )}
      <div style={{ fontSize: 12, color: tokens.colors.textMuted, marginTop: 8, lineHeight: 1.5 }}>{description}</div>
    </div>
  )
}
