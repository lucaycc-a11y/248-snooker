"use client"

import { useEffect, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { tokens } from "@/app/styles/tokens"

// PaymentX entry on the checkout payment-method step. Renders NOTHING unless the signed-in
// account is on the admin-selected test list (/api/paymentx/eligible), so every other
// customer sees the checkout exactly as before.

type Block = { date: string; startHour: number; duration: number; tableNumber: 1 | 2 }

type Props = {
  blocks: Block[]
  useWallet: boolean
  promoCode: string | null
  agreedToTerms: boolean
  onTermsRequired: () => void
  /** PaymentX is this account's payment system: render as THE pay step (price + go to KPay). */
  primary?: boolean
  total?: number
}

function isDesktopDevice(): boolean {
  const ua = navigator.userAgent
  const mobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua)
  const touchMac = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1
  return !mobileUa && !touchMac
}

export default function PaymentXEntry({ blocks, useWallet, promoCode, agreedToTerms, onTermsRequired, primary = false, total }: Props) {
    const tx = useTranslations()
  const locale = useLocale()
  const [eligible, setEligible] = useState(false)
  const [version, setVersion] = useState("X1.0.0")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const res = await fetch("/api/paymentx/eligible", { cache: "no-store" })
        if (!res.ok) return
        const json: unknown = await res.json()
        if (cancelled || typeof json !== "object" || json === null) return
        const body = json as { eligible?: unknown; version?: unknown }
        if (body.eligible === true) {
          setEligible(true)
          if (typeof body.version === "string") setVersion(body.version)
        }
      } catch {
        /* not eligible */
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (!eligible || blocks.length === 0) return null

  async function pay() {
    if (!agreedToTerms) {
      onTermsRequired()
      return
    }
    setBusy(true)
    setError(null)
    try {
      const res = await fetch("/api/paymentx/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blocks,
          useWallet,
          promoCode,
          agreedToTerms: true,
          mode: isDesktopDevice() ? "qr" : "h5",
          returnUrl: `${window.location.origin}/${locale}/book/paymentx`,
        }),
      })
      const json: unknown = await res.json().catch(() => null)
      const body = (typeof json === "object" && json !== null ? json : {}) as {
        error?: string
        message?: string
        payInfo?: string
        bookingId?: string
        paid?: boolean
        needsReview?: boolean
      }
      if (!res.ok) {
        setError(body.message ?? body.error ?? tx("book.kpay_err_init"))
        return
      }
      if ((body.paid || body.needsReview) && body.bookingId) {
        window.location.href = `/${locale}/book/paymentx?bookingId=${encodeURIComponent(body.bookingId)}`
        return
      }
      if (!body.payInfo || !/^https:\/\//i.test(body.payInfo)) {
        setError(tx("checkoutUi.gateway_bad_response_short"))
        return
      }
      window.location.href = body.payInfo
    } catch {
      setError(tx("checkoutUi.network_error"))
    } finally {
      setBusy(false)
    }
  }

  const amountLabel = typeof total === "number" ? `HK$${Number.isInteger(total) ? total : total.toFixed(2)}` : null

  // PaymentX as the account's payment system: no method picker and no test chrome. The customer
  // confirms the price and goes to KPay, which shows its own payment-method page.
  if (primary) {
    return (
      <div style={{ fontFamily: tokens.font.sans, color: tokens.colors.text }}>
        {amountLabel && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              padding: "14px 16px",
              marginBottom: 12,
              border: `1px solid ${tokens.colors.border}`,
              borderRadius: 16,
              background: tokens.colors.surface,
            }}
          >
            <span style={{ fontSize: 14, opacity: 0.7 }}>{tx("checkoutUi.amount_due")}</span>
            <span style={{ fontSize: 22, fontWeight: 700 }}>{amountLabel}</span>
          </div>
        )}
        {error && <p style={{ margin: "0 0 10px", fontSize: 13, color: tokens.colors.danger }}>{error}</p>}
        <button
          type="button"
          onClick={() => void pay()}
          disabled={busy}
          style={{
            width: "100%",
            height: 54,
            border: "none",
            borderRadius: 14,
            background: agreedToTerms ? tokens.colors.link : "rgba(255,255,255,0.12)",
            color: agreedToTerms ? "#000" : tokens.colors.textMuted,
            fontWeight: 700,
            fontSize: 17,
            cursor: busy ? "default" : "pointer",
            opacity: busy ? 0.6 : 1,
          }}
        >
          {busy ? tx("book.processing") : `前往 KPay 付款${amountLabel ? ` · ${amountLabel}` : ""}`}
        </button>
      </div>
    )
  }

  return (
    <div
      style={{
        marginTop: 16,
        padding: "14px 16px",
        border: `1.5px dashed ${tokens.colors.borderStrong}`,
        borderRadius: 16,
        background: tokens.colors.surface,
        color: tokens.colors.text,
        fontFamily: tokens.font.sans,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <span style={{ fontWeight: 700, fontSize: 15 }}>PaymentX</span>
        <span
          style={{
            fontSize: 11,
            padding: "2px 8px",
            borderRadius: 999,
            border: "1px solid #1a9d5c",
            color: "#22b86b",
          }}
        >
          測試 v{version}
        </span>
      </div>
      <p style={{ margin: "6px 0 12px", fontSize: 13, opacity: 0.7, lineHeight: 1.6 }}>
        KPay 全托管收銀台：前往 KPay 付款頁，在該頁選擇付款方式。只有測試帳戶看到此選項。
      </p>
      {error && <p style={{ margin: "0 0 10px", fontSize: 13, color: tokens.colors.danger }}>{error}</p>}
      <button
        type="button"
        onClick={() => void pay()}
        disabled={busy}
        style={{
          minHeight: 48,
          width: "100%",
          borderRadius: 14,
          border: "none",
          background: "#1a9d5c",
          color: "#fff",
          fontWeight: 600,
          fontSize: 15,
          cursor: busy ? "default" : "pointer",
          opacity: busy ? 0.6 : 1,
        }}
      >
        {busy ? tx("book.processing") : "用 PaymentX 付款"}
      </button>
    </div>
  )
}
