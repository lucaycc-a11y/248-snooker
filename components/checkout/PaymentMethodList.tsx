"use client"

import { useLocale, useTranslations } from "next-intl";

// ────────────────────────────────────────────────────────────────
// PaymentMethodList — payment method selector for the Space8 checkout
// flow. PAYMENT_METHODS is the catalog; KPAY_METHODS is the ordered
// KPay rail set. The live list is that set minus anything turned off
// in admin payment_settings (fetched from /api/payment/available-methods).
// ────────────────────────────────────────────────────────────────

import { useState, useEffect } from "react"
import { tokens } from "@/app/styles/tokens"
import { PAYMENT_METHODS as KPAY_RAIL_ORDER } from "@/lib/payments/methods"
import PaymentMethodCard from "./PaymentMethodCard"
import {
  VisaBadgeIcon,
  MastercardBadgeIcon,
  AlipayBadgeIcon,
  AlipayHKBadgeIcon,
  WeChatPayBadgeIcon,
  UnionPayQuickPassBadgeIcon,
  PayMeBadgeIcon,
  OctopusBadgeIcon,
  FpsBadgeIcon,
  UnionPayCNPBadgeIcon,
  JcbBadgeIcon,
  DinersBadgeIcon,
  AmexBadgeIcon,
} from "./icons/PaymentIcons"

// ── Method definition ──────────────────────────────────────────

export type PaymentMethodId =
  | "card"
  | "alipay"
  | "alipayhk"
  | "wechat"
  | "wechat_pay"
  | "unionpay_qp"
  | "octopus"
  | "payme"
  | "fps"
  | "google_pay"
  | "apple_pay"

type PaymentMethodConfig = {
  id: PaymentMethodId
  label: string
  sublabel: string
  /** UI-only disabled — the card stays visible but is inert. */
  disabled: boolean
  /** Overrides sublabel when disabled (defaults to "即將推出"). */
  disabledReason?: string
  /** Right-hand badge icons, one or more. */
  icons: React.ReactNode
}

const PAYMENT_METHODS: PaymentMethodConfig[] = [
  {
    id: "card",
    label: "信用卡",
    sublabel: "",
    disabled: false,
    icons: (
      <>
        <VisaBadgeIcon />
        <MastercardBadgeIcon />
        <UnionPayCNPBadgeIcon />
        <JcbBadgeIcon />
        <DinersBadgeIcon />
        <AmexBadgeIcon />
      </>
    ),
  },
  {
    id: "alipayhk",
    label: "AlipayHK",
    sublabel: "香港支付寶錢包",
    disabled: false,
    icons: <AlipayHKBadgeIcon />,
  },
  {
    id: "google_pay",
    label: "Google Pay",
    sublabel: "",
    disabled: false,
    icons: (
      <img
        src="/logos/payment/google.png"
        alt="Google Pay"
        style={{ height: 20, width: 'auto' }}
      />
    ),
  },
  {
    id: "apple_pay",
    label: "Apple Pay",
    sublabel: "",
    disabled: false,
    icons: (
      <img
        src="/logos/payment/apple.png"
        alt="Apple Pay"
        style={{ height: 20, width: 'auto' }}
      />
    ),
  },
  {
    id: "wechat_pay",
    label: "微信支付",
    sublabel: "WeChat Pay",
    disabled: false,
    icons: <WeChatPayBadgeIcon />,
  },
  {
    id: "payme",
    label: "PayMe",
    sublabel: "HSBC PayMe",
    disabled: false,
    icons: <PayMeBadgeIcon />,
  },
  {
    id: "wechat",
    label: "微信支付",
    sublabel: "WeChat Pay",
    disabled: false,
    icons: <WeChatPayBadgeIcon />,
  },
  {
    id: "octopus",
    label: "八達通",
    sublabel: "Octopus",
    disabled: false,
    icons: <OctopusBadgeIcon />,
  },
  {
    id: "fps",
    label: "轉數快",
    sublabel: "FPS",
    disabled: false,
    icons: <FpsBadgeIcon />,
  },
  {
    id: "alipay",
    label: "支付寶",
    sublabel: "Alipay 中國內地帳戶",
    disabled: false,
    icons: <AlipayBadgeIcon />,
  },
  {
    id: "unionpay_qp",
    label: "雲閃付",
    sublabel: "UnionPay QuickPass",
    disabled: false,
    icons: <UnionPayQuickPassBadgeIcon />,
  },
]

// Locale overrides for rails whose default (zh-HK) label/sublabel is Chinese.
// Anything not listed keeps its config text (brand names like PayMe, Visa).
const PM_TEXT_OVERRIDES: Partial<
  Record<PaymentMethodId, Record<"zh-CN" | "en", { label: string; sublabel?: string }>>
> = {
  card: { "zh-CN": { label: "信用卡" }, en: { label: "Credit / debit card" } },
  fps: { "zh-CN": { label: "转数快" }, en: { label: "FPS", sublabel: "Faster Payment System" } },
  alipayhk: {
    "zh-CN": { label: "AlipayHK", sublabel: "香港支付宝钱包" },
    en: { label: "AlipayHK", sublabel: "Hong Kong Alipay wallet" },
  },
  wechat: { "zh-CN": { label: "微信支付" }, en: { label: "WeChat Pay" } },
  wechat_pay: { "zh-CN": { label: "微信支付" }, en: { label: "WeChat Pay" } },
  octopus: { "zh-CN": { label: "八达通" }, en: { label: "Octopus", sublabel: "" } },
  alipay: {
    "zh-CN": { label: "支付宝", sublabel: "Alipay 中国内地账户" },
    en: { label: "Alipay", sublabel: "Mainland China account" },
  },
  unionpay_qp: { "zh-CN": { label: "云闪付" }, en: { label: "UnionPay QuickPass", sublabel: "" } },
}

function localizedMethodText(
  method: { id: PaymentMethodId; label: string; sublabel: string },
  locale: string,
): { label: string; sublabel: string } {
  const o = locale === "en" || locale === "zh-CN" ? PM_TEXT_OVERRIDES[method.id]?.[locale] : undefined
  return { label: o?.label ?? method.label, sublabel: o?.sublabel ?? method.sublabel }
}

// Controls both visibility and display order. Add a method here when it launches.
// Provider-aware: the live list is queried from /api/payment/available-methods.
// KPay offers every rail /api/checkout/create accepts; anything an operator
// turns off in admin payment_settings is filtered out at fetch time.

/** Full KPay rail set, in customer-facing order. Derived from the canonical
 *  list in lib/payments/methods.ts so the checkout, the admin toggles and
 *  /api/payment/available-methods can never drift apart. Order there is
 *  cards → HK instant/wallets → mainland wallets → UnionPay QuickPass. */
// Rails the production KPay merchant cannot create orders for yet (KPay answers
// 29542 "no matching channel" every time). Hidden until KPay enables them, so a
// customer is never offered a method that is guaranteed to fail. Remove an id
// here to bring its card back.
const KPAY_NOT_ENABLED: readonly PaymentMethodId[] = ["octopus", "unionpay_qp", "alipay"]

const KPAY_METHODS: readonly PaymentMethodId[] = KPAY_RAIL_ORDER.map((m) => m.method).filter(
  (id) => !KPAY_NOT_ENABLED.includes(id),
)

// Stripe methods are now loaded dynamically — this is just a fallback
const STRIPE_FALLBACK_METHODS: readonly PaymentMethodId[] = ['card']

/** Display name for a rail, for the "pay with …" confirm button. Single source
 * of truth — the CTA must never drift from the card the customer tapped. */
export function paymentMethodLabel(id: PaymentMethodId, locale: string = "zh-HK"): string {
  const m = PAYMENT_METHODS.find((x) => x.id === id)
  return m ? localizedMethodText(m, locale).label : id
}

// ── Props ──────────────────────────────────────────────────────

type Props = {
  selected: PaymentMethodId | null
  onSelect: (method: PaymentMethodId) => void
  /**
   * Render the KPay catalogue regardless of NEXT_PUBLIC_PAYMENT_PROVIDER.
   * Omit for the exact previous behaviour (env-derived). Admin KPay mode
   * passes this so the admin sees the real KPay rails — the build-time
   * provider is 'stripe', which would otherwise load Stripe's method list.
   */
  forceKpay?: boolean
  /**
   * Extra rails appended after the catalogue, bypassing the available-methods
   * filter. Admin KPay mode uses this to show Apple Pay / Google Pay (served by
   * Stripe) in the same list. Omit for the exact previous behaviour.
   */
  extraMethods?: readonly PaymentMethodId[]
}

// ── Component ──────────────────────────────────────────────────

export default function PaymentMethodList({ selected, onSelect, forceKpay, extraMethods }: Props) {
    const tx = useTranslations()
  const locale = useLocale()
  // forceKpay pins the catalogue to KPay; otherwise follow the build-time
  // provider exactly as before.
  const provider = forceKpay ? 'kpay' : process.env.NEXT_PUBLIC_PAYMENT_PROVIDER || 'kpay'

  // State: method ids the server says are actually offered right now.
  // For KPay that is KPAY_METHODS minus admin-disabled rails; for Stripe it is
  // whatever the account has configured. Null = still loading / not fetched.
  const [enabledMethods, setEnabledMethods] = useState<PaymentMethodId[] | null>(null)
  const [isLoadingMethods, setIsLoadingMethods] = useState(true)
  const [isDesktop, setIsDesktop] = useState(false)
  useEffect(() => {
    const ua = navigator.userAgent
    const mobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua)
    // iPadOS Safari reports a Mac user agent; touch support gives it away.
    const touchMac = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1
    setIsDesktop(!mobileUa && !touchMac)
  }, [])

  // Fallback if the lookup fails: never leave the checkout with nothing to tap.
  // KPay falls back to the full rail set (create still rejects anything an
  // operator turned off); Stripe stays conservative with card only.
  const fallbackMethods: readonly PaymentMethodId[] =
    provider === 'stripe' ? STRIPE_FALLBACK_METHODS : KPAY_METHODS

  // Effect: ask the server which methods are offered (admin payment_settings
  // for KPay, live Stripe account config for Stripe).
  useEffect(() => {
    let cancelled = false

    const fetchMethods = async () => {
      try {
        const res = await fetch(`/api/payment/available-methods?provider=${provider}`)
        if (!res.ok) {
          console.warn('[PaymentMethodList] methods query failed, using fallback')
          if (!cancelled) setEnabledMethods([...fallbackMethods])
          return
        }

        const data: unknown = await res.json()
        const available =
          typeof data === 'object' && data !== null && Array.isArray((data as { available?: unknown }).available)
            ? ((data as { available: unknown[] }).available.filter(
                (id): id is PaymentMethodId => typeof id === 'string',
              ) as PaymentMethodId[])
            : []

        console.log('[PaymentMethodList] Loaded methods:', available)
        if (!cancelled) setEnabledMethods(available.length > 0 ? available : [...fallbackMethods])
      } catch (err) {
        console.error('[PaymentMethodList] Failed to fetch methods', err)
        if (!cancelled) setEnabledMethods([...fallbackMethods])
      } finally {
        if (!cancelled) setIsLoadingMethods(false)
      }
    }

    fetchMethods()
    return () => {
      cancelled = true
    }
    // fallbackMethods is derived from provider alone; listing it would re-run
    // the fetch on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider])

  // Compute visible methods based on provider. Preserve the provider's display
  // order (KPAY_METHODS) rather than whatever order the server returned.
  const catalog = provider === 'stripe' ? null : KPAY_METHODS
  const visibleMethods = (catalog ?? (enabledMethods ?? []))
    .flatMap((id) => PAYMENT_METHODS.filter((method) => method.id === id))
    .filter((method) => (enabledMethods ? enabledMethods.includes(method.id) : true))
  const extraVisible = (extraMethods ?? []).flatMap((id) =>
    PAYMENT_METHODS.filter((method) => method.id === id),
  )
  // WeChat is QR-scan only (H5 is off), which only makes sense on a computer:
  // a phone user cannot scan their own screen. Hidden on phones/tablets, and
  // until the device is known (avoids a flash on mobile).
  const listedMethods = [...visibleMethods, ...extraVisible].filter(
    (method) => method.id !== 'wechat' || isDesktop,
  )

  // Skeleton placeholder — shown while the available-methods lookup is in
  // flight. Matches PaymentMethodCard geometry exactly so no layout shift.
  if (isLoadingMethods) {
    return (
      <>
        <style>{`
          @keyframes payment-skeleton-pulse {
            0%, 100% { opacity: 0.5; }
            50% { opacity: 1; }
          }
          .payment-skeleton-pulse {
            animation: payment-skeleton-pulse 1.6s ease-in-out infinite;
          }
        `}</style>
        <div
          className="payment-skeleton-pulse"
          style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}
          aria-busy="true"
          aria-label={tx("checkoutUi.loading_methods")}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                minHeight: 56,
                padding: "12px 16px",
                border: `1.5px solid ${tokens.colors.border}`,
                borderRadius: 16,
                background: tokens.colors.surface,
                display: "flex",
                alignItems: "center",
                gap: 14,
                animationDelay: `${i * 0.12}s`,
              }}
            >
              {/* Radio circle */}
              <div
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: "50%",
                  border: `2px solid ${tokens.colors.border}`,
                  flexShrink: 0,
                }}
              />
              {/* Label + sublabel bars */}
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                <div
                  style={{
                    height: 13,
                    width: "42%",
                    borderRadius: 6,
                    background: tokens.colors.border,
                  }}
                />
                <div
                  style={{
                    height: 10,
                    width: "62%",
                    borderRadius: 6,
                    background: tokens.colors.border,
                    opacity: 0.6,
                  }}
                />
              </div>
              {/* Icon badge placeholder */}
              <div
                style={{
                  width: 36,
                  height: 22,
                  borderRadius: 6,
                  background: tokens.colors.border,
                  flexShrink: 0,
                  opacity: 0.5,
                }}
              />
            </div>
          ))}
        </div>
      </>
    )
  }

  return (
    // Container is a quiet grouping wrapper — no own fill/border — so the
    // interactive PaymentMethodCards are the only elevated surfaces here.
    <div
      style={{
        padding: 0,
        marginBottom: 20,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      {listedMethods.map((method) => (
        <PaymentMethodCard
          key={method.id}
          method={method.id}
          label={localizedMethodText(method, locale).label}
          sublabel={localizedMethodText(method, locale).sublabel}
          icons={method.icons}
          selected={selected === method.id}
          disabled={method.disabled}
          disabledReason={method.disabledReason}
          onSelect={(method) => onSelect(method as PaymentMethodId)}
        />
      ))}
    </div>
  )
}