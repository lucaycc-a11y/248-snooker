"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { tokens } from "@/app/styles/tokens"

// PaymentX return page. Polls /api/paymentx/status (server → KPay) and shows what really
// happened. Customer-facing copy is written Chinese.

type State = "loading" | "confirmed" | "pending" | "needs_review" | "closed" | "unknown" | "none"
type StatusBody = {
  state?: State
  cashierUrl?: string | null
  reference?: { code?: string | null }
}

const POLL_MS = 2500
const SUPPORT_WHATSAPP = "85261808022"

const box = {
  maxWidth: 440,
  margin: "0 auto",
  padding: "48px 20px",
  color: tokens.colors.text,
  fontFamily: tokens.font.sans,
  textAlign: "center",
} as const

const primaryButton = {
  minHeight: 48,
  width: "100%",
  borderRadius: 14,
  border: "none",
  background: "#1a9d5c",
  color: "#fff",
  fontWeight: 600,
  fontSize: 15,
  cursor: "pointer",
} as const

const ghostButton = {
  minHeight: 48,
  width: "100%",
  borderRadius: 14,
  border: `1.5px solid ${tokens.colors.border}`,
  background: "transparent",
  color: tokens.colors.text,
  fontWeight: 600,
  fontSize: 15,
  cursor: "pointer",
} as const

export default function PaymentXReturnClient({ bookingId }: { bookingId: string }) {
    const tx = useTranslations()
  const locale = useLocale()
  const [state, setState] = useState<State>("loading")
  const [cashierUrl, setCashierUrl] = useState<string | null>(null)
  const [code, setCode] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const stopped = useRef(false)

  const bookHref = `/${locale}/book`
  const isMobile = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)

  const poll = useCallback(async () => {
    if (!bookingId) return
    try {
      const res = await fetch(
        `/api/paymentx/status?bookingId=${encodeURIComponent(bookingId)}&mode=${isMobile ? "h5" : "web"}`,
        { cache: "no-store" },
      )
      if (res.status === 401) {
        window.location.href = `/${locale}/login?next=${encodeURIComponent(`/${locale}/book/paymentx?bookingId=${bookingId}`)}`
        stopped.current = true
        return
      }
      const body = (await res.json()) as StatusBody
      const next = body.state ?? "unknown"
      setState(next)
      setCashierUrl(body.cashierUrl ?? null)
      setCode(body.reference?.code ?? null)
      if (next === "confirmed") {
        stopped.current = true
        window.location.replace(`/${locale}/book?bookingId=${encodeURIComponent(bookingId)}&redirect_status=succeeded`)
      }
      if (next === "needs_review" || next === "closed" || next === "none") stopped.current = true
    } catch {
      /* keep polling; a single failed request is not an answer */
    }
  }, [bookingId, isMobile, locale])

  useEffect(() => {
    stopped.current = false
    void poll()
    const timer = setInterval(() => {
      if (!stopped.current) void poll()
    }, POLL_MS)
    return () => clearInterval(timer)
  }, [poll])

  async function cancel() {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch("/api/paymentx/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      })
      if (res.status === 409) {
        // Paid in the meantime: show the real state instead.
        stopped.current = false
        await poll()
        return
      }
      if (!res.ok) {
        setError(tx("checkoutUi.cancel_failed"))
        return
      }
      window.location.href = bookHref
    } finally {
      setBusy(false)
    }
  }

  if (!bookingId) {
    return (
      <main style={box}>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>{tx("checkoutUi.ret_missing_title")}</h1>
        <p style={{ marginTop: 12, opacity: 0.7, fontSize: 14 }}>{tx("checkoutUi.ret_missing_body")}</p>
        <div style={{ marginTop: 24 }}>
          <button type="button" style={primaryButton} onClick={() => (window.location.href = bookHref)}>
            {tx("checkoutUi.ret_back")}
                              </button>
        </div>
      </main>
    )
  }

  if (state === "loading" || state === "confirmed") {
    return (
      <main style={box}>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>{state === "confirmed" ? tx("book.stripe_success") : tx("checkoutUi.ret_confirming_title")}</h1>
        <p style={{ marginTop: 12, opacity: 0.7, fontSize: 14 }}>{tx("checkoutUi.ret_confirming_body")}</p>
      </main>
    )
  }

  if (state === "needs_review") {
    return (
      <main style={box}>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>{tx("book.review_title")}</h1>
        <p style={{ marginTop: 12, opacity: 0.8, fontSize: 14, lineHeight: 1.7 }}>
          {tx("checkoutUi.ret_review_body")}
                        </p>
        <div
          style={{ marginTop: 20, padding: 16, border: `1.5px solid ${tokens.colors.border}`, borderRadius: 16, textAlign: "left", fontSize: 14 }}
        >
          <div style={{ opacity: 0.6, fontSize: 12 }}>{tx("checkoutUi.ret_reference")}</div>
          <div style={{ marginTop: 6 }}>{tx("checkoutUi.ret_order_no")}　{code ?? "-"}</div>
        </div>
        <div style={{ marginTop: 20 }}>
          <a
            href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(`你好，我的付款需要核實，訂單編號：${code ?? bookingId}`)}`}
            style={{ ...primaryButton, display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}
          >
            {tx("checkoutUi.ret_whatsapp")}
                              </a>
        </div>
      </main>
    )
  }

  if (state === "pending") {
    return (
      <main style={box}>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>{tx("checkoutUi.ret_waiting_title")}</h1>
        <p style={{ marginTop: 12, opacity: 0.8, fontSize: 14, lineHeight: 1.7 }}>
          {tx("checkoutUi.ret_waiting_body")}
                        </p>
        {error && <p style={{ marginTop: 12, color: "#e5484d", fontSize: 13 }}>{error}</p>}
        <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 12 }}>
          {cashierUrl && (
            <button type="button" style={primaryButton} onClick={() => (window.location.href = cashierUrl)}>
              {tx("checkoutUi.ret_continue")}
                                    </button>
          )}
          <button type="button" style={ghostButton} disabled={busy} onClick={() => void cancel()}>
            {busy ? tx("book.processing") : tx("book.stripe_cancel")}
          </button>
        </div>
      </main>
    )
  }

  // closed / unknown / none
  return (
    <main style={box}>
      <h1 style={{ fontSize: 20, fontWeight: 700 }}>{state === "unknown" ? tx("checkoutUi.ret_error_title") : tx("book.recovery_title")}</h1>
      <p style={{ marginTop: 12, opacity: 0.8, fontSize: 14, lineHeight: 1.7 }}>
        {state === "unknown"
          ? tx("checkoutUi.ret_error_body")
          : tx("checkoutUi.ret_failed_body")}
      </p>
      <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 12 }}>
        {state === "unknown" && (
          <button type="button" style={primaryButton} onClick={() => void poll()}>
            {tx("checkoutUi.ret_recheck")}
                                </button>
        )}
        <button type="button" style={state === "unknown" ? ghostButton : primaryButton} onClick={() => (window.location.href = bookHref)}>
          {tx("checkoutUi.ret_back")}
                          </button>
      </div>
    </main>
  )
}
