"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import Velaris from "@/components/ui/velaris";
import { MemberCardPremier } from "@/app/member/components/MemberCardPremier";
import { AppleWalletButton } from "@/app/member/components/apple-wallet-button";

// ─── Design tokens ───────────────────────────────────────────────────────────
const COLORS = {
  // Green palette (from #86efac → #22c55e → #059669 range)
  green50: "#86efac",
  green400: "#4ade80",
  green500: "#22c55e",
  green600: "#059669",

  // Dark theme tokens
  dark: {
    bg: "#000000",
    text: "#ffffff",
    textMuted: "rgba(255,255,255,0.6)",
    cardBg: "linear-gradient(150deg,#2B3039 0%,#1B1E24 55%,#23272F 100%)",
    cardBorder: "rgba(255,255,255,0.12)",
    accent: "#22c55e", // Solid green for pills/accents
  },

  // Light theme tokens
  light: {
    bg: "#F9FAFB",
    text: "#111827",
    textMuted: "#6B7280",
    accent: "#059669", // Darker green for light backgrounds
  },
} as const;

const EASING = {
  reveal: "cubic-bezier(.2,.7,.3,1)" as const,
};

// Demo member code for the card (not real user data)
const DEMO_CODE = "SPACE8-••••-••••";

// ─── Reveal animation wrapper ─────────────────────────────────────────────────
function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "transition-all duration-700",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6",
        className
      )}
      style={{
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: EASING.reveal,
      }}
    >
      {children}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// § 1 — HERO (Apple Music style, Velaris background)
// ═══════════════════════════════════════════════════════════════════════════

function HeroSection({ t }: { t: ReturnType<typeof useTranslations> }) {
  return (
    <Velaris
      height="100dvh"
      speed={1.0}
      colors={[COLORS.green50, COLORS.green400, COLORS.green600, COLORS.dark.bg]}
      className="flex items-center justify-center px-6"
    >
      <div className="flex min-h-full flex-col items-center justify-center text-center w-full">
        {/* Eyebrow */}
        <Reveal>
          <p
            data-cms-key="memberIntro.hero.eyebrow"
            className="mb-4 text-xs font-semibold uppercase tracking-widest"
            style={{ color: "rgba(255,255,255,0.7)", fontFamily: "'Good Times', sans-serif" }}
          >
            {t("hero.eyebrow")}
          </p>
        </Reveal>

        {/* Title */}
        <Reveal delay={100}>
          <h1
            data-cms-key="memberIntro.hero.title"
            className="mb-6 font-bold leading-tight tracking-tight text-white"
            // keep-all: CJK may only break at the comma, never inside "暢行無阻。"
            style={{ fontSize: "clamp(2.5rem, 7vw, 5.5rem)", wordBreak: "keep-all", textWrap: "balance" }}
          >
            {t("hero.title")}
          </h1>
        </Reveal>

        {/* Subtitle */}
        <Reveal delay={200}>
          <p
            data-cms-key="memberIntro.hero.subtitle"
            className="mb-10 text-base leading-relaxed md:text-lg"
            style={{ color: "rgba(255,255,255,0.75)", maxWidth: "36rem", textWrap: "balance" }}
          >
            {t("hero.subtitle")}
          </p>
        </Reveal>

        {/* CTAs */}
        <Reveal delay={300}>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/join"
              data-cms-key="memberIntro.hero.ctaPrimary"
              className="rounded-full bg-white px-8 py-3.5 text-base font-semibold text-black transition hover:bg-white/90"
            >
              {t("hero.ctaPrimary")}
            </Link>
            <Link
              href="/login"
              data-cms-key="memberIntro.hero.ctaSecondary"
              className="group flex items-center gap-1 text-base font-medium text-white transition hover:text-white/80"
            >
              <span>{t("hero.ctaSecondary")}</span>
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">›</span>
            </Link>
          </div>
        </Reveal>

        {/* Note */}
        <Reveal delay={400}>
          <p
            data-cms-key="memberIntro.hero.note"
            className="mt-6 text-xs"
            style={{ color: "rgba(255,255,255,0.5)" }}
          >
            {t("hero.note")}
          </p>
        </Reveal>
      </div>
    </Velaris>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// § 2 — STATEMENTS (Apple One style, light background)
// ═══════════════════════════════════════════════════════════════════════════

function StatementsSection({ t }: { t: ReturnType<typeof useTranslations> }) {
  const statements = [
    {
      lead: t("pillar1.lead"),
      body: t("pillar1.body"),
    },
    {
      lead: t("pillar2.lead"),
      body: t("pillar2.body"),
    },
    {
      lead: t("pillar3.lead"),
      body: t("pillar3.body"),
    },
    {
      lead: t("pillar4.lead"),
      body: t("pillar4.body"),
    },
  ];

  return (
    <section style={{ background: COLORS.light.bg, padding: "clamp(88px, 12vw, 140px) 24px" }}>
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-12 md:gap-16">
        {statements.map((statement, i) => (
          <Reveal key={i} delay={i * 100} className="text-center">
            <div className="space-y-3">
              <p
                data-cms-key={`memberIntro.statements.${i + 1}.lead`}
                className="font-bold leading-tight tracking-tight"
                style={{
                  fontSize: "clamp(1.5rem, 4vw, 3rem)",
                  color: COLORS.light.accent
                }}
              >
                {statement.lead}
              </p>
              <p
                data-cms-key={`memberIntro.statements.${i + 1}.body`}
                className="mx-auto max-w-2xl text-base leading-relaxed md:text-xl"
                style={{ color: COLORS.light.text }}
              >
                {statement.body}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// § 3 — MEMBER CARD (dark background, real card + minimal UI)
// ═══════════════════════════════════════════════════════════════════════════

function MemberCardSection({ t }: { t: ReturnType<typeof useTranslations> }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Demo profile for card preview
  const demoProfile = {
    id: 'demo',
    display_name: 'DEMO',
    email: 'demo@space8.com.hk',
    phone: null,
    tier: 'amateur' as const,
    points: 100,
    member_code: 'SPACE8-DEMO-0000',
    unread_notifications: 0,
    gender: null,
    birthday_set: false,
  };

  return (
    <section
      style={{ background: COLORS.dark.bg, padding: "clamp(88px, 12vw, 140px) 24px" }}
    >
      <div className="mx-auto max-w-4xl">
        {/* Title */}
        <Reveal>
          <h2
            data-cms-key="memberIntro.card.title"
            className="mb-12 text-center font-bold leading-tight tracking-tight text-white"
            style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
          >
            {t("qrModal.title")}
          </h2>
        </Reveal>

        {/* Real Member Card (Demo Mode) */}
        <Reveal delay={100}>
          <MemberCardPremier profile={demoProfile} />
        </Reveal>
        {/* Renders for admins only (Apple Wallet beta). */}
        <AppleWalletButton />

        {/* Description */}
        <Reveal delay={200}>
          <p
            data-cms-key="memberIntro.card.description"
            className="mt-8 text-center text-sm leading-relaxed"
            style={{ color: COLORS.dark.textMuted }}
          >
            {t("card.description")}
          </p>
        </Reveal>

        {/* CTAs */}
        <Reveal delay={300}>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <button
              onClick={() => setIsModalOpen(true)}
              data-cms-key="memberIntro.card.learnMore"
              className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/50 hover:bg-white/5"
            >
              {t("card.learnMore")}
            </button>
            <Link
              href="/member"
              data-cms-key="memberIntro.card.viewMyCard"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-white/90"
            >
              {t("card.viewMyCard")}
            </Link>
          </div>
        </Reveal>

        {/* QR Code Info Modal (Hidden by default) */}
        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            onClick={() => setIsModalOpen(false)}
          >
            <div
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border p-8"
              style={{
                background: COLORS.dark.cardBg,
                borderColor: COLORS.dark.cardBorder,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-2xl text-white transition hover:bg-white/10"
                aria-label="Close"
              >
                ×
              </button>

              <h3
                data-cms-key="memberIntro.qrModal.title"
                className="mb-6 text-2xl font-bold text-white md:text-3xl"
              >
                {t("qrModal.title")}
              </h3>

              <p
                data-cms-key="memberIntro.qrModal.intro"
                className="mb-8 text-base leading-relaxed"
                style={{ color: COLORS.dark.textMuted }}
              >
                {t("qrModal.intro")}
              </p>

              {/* What it does */}
              <div className="mb-8">
                <h4 className="mb-4 text-lg font-semibold text-white">{t("qrModal.use_title")}</h4>
                <div className="space-y-3">
                  {[
                    { label: t("qrModal.use1_label"), desc: t("qrModal.use1_desc") },
                    { label: t("qrModal.use2_label"), desc: t("qrModal.use2_desc") },
                    { label: t("qrModal.use3_label"), desc: t("qrModal.use3_desc") },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div
                        className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ background: COLORS.dark.accent }}
                      >
                        {i + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-white">{item.label}</p>
                        <p className="text-sm" style={{ color: COLORS.dark.textMuted }}>{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Where to find it */}
              <div>
                <h4 className="mb-4 text-lg font-semibold text-white">{t("qrModal.where_title")}</h4>
                <div className="space-y-4">
                  <div>
                    <p className="mb-1 font-semibold text-white">{t("qrModal.where1_title")}</p>
                    <p className="text-sm" style={{ color: COLORS.dark.textMuted }}>
                      {t("qrModal.where1_desc")}
                    </p>
                  </div>
                  <div>
                    <p className="mb-1 font-semibold text-white">{t("qrModal.where2_title")}</p>
                    <p className="text-sm" style={{ color: COLORS.dark.textMuted }}>
                      {t("qrModal.where2_desc")}
                    </p>
                  </div>
                  <div>
                    <p className="mb-1 font-semibold text-white">{t("qrModal.where3_title")}</p>
                    <p className="text-sm" style={{ color: COLORS.dark.textMuted }}>
                      {t("qrModal.where3_desc")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// § 4 — POINTS (light background, 3-column stats)
// ═══════════════════════════════════════════════════════════════════════════

function PointsSection({ t }: { t: ReturnType<typeof useTranslations> }) {
  // Split figures into intentional lines at "="
  const figures = [
    { lines: [t("points.fig1_l1"), t("points.fig1_l2")], key: "stat1" },
    { lines: [t("points.fig2_l1"), t("points.fig2_l2")], key: "stat2" },
    { lines: [t("points.fig2_l1")], key: "stat3" },
  ];

  return (
    <section style={{ background: COLORS.light.bg, padding: "clamp(88px, 12vw, 140px) 24px" }}>
      <div style={{ width: "min(100% - 48px, 1100px)", marginInline: "auto" }}>
        <Reveal>
          <h2
            data-cms-key="memberIntro.points.title"
            className="mb-12 text-center font-bold leading-tight tracking-tight md:mb-16"
            style={{ fontSize: "clamp(1.75rem, 4.5vw, 3rem)", color: COLORS.light.text }}
          >
            {t("points.title")}
          </h2>
        </Reveal>

        {/* Desktop: 3-column grid with vertical dividers */}
        <div
          className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-0"
          style={{
            gridTemplateRows: "auto auto",
          }}
        >
          {figures.map((fig, i) => (
            <Reveal key={fig.key} delay={i * 100}>
              <div
                style={{
                  containerType: "inline-size",
                  paddingInline: i === 0 ? "0 40px 0 0" : i === 2 ? "0 0 0 40px" : "0 40px",
                  borderInlineStart: i > 0 ? `1px solid ${COLORS.light.textMuted}33` : undefined,
                }}
                className="flex flex-col items-center text-center md:grid md:grid-rows-subgrid md:row-span-2"
              >
                {/* Row 1: Figure (baseline-aligned) */}
                <div
                  data-cms-key={`memberIntro.points.${fig.key}.value`}
                  className="mb-3 font-semibold md:mb-0 md:self-end"
                  style={{
                    fontSize: "clamp(28px, 11cqi, 64px)",
                    lineHeight: 1.1,
                    color: COLORS.light.accent,
                    fontFamily: "'Good Times', sans-serif",
                  }}
                  aria-label={t(`points.${fig.key}.value`)}
                >
                  {fig.lines.map((line, j) => (
                    <span key={j} style={{ display: "block", whiteSpace: "nowrap" }}>
                      {line}
                    </span>
                  ))}
                </div>

                {/* Row 2: Caption (top-aligned) */}
                <p
                  data-cms-key={`memberIntro.points.${fig.key}.label`}
                  className="text-sm md:text-base md:mt-4"
                  style={{
                    color: COLORS.light.textMuted,
                    fontFamily: "system-ui, -apple-system, sans-serif",
                    fontFeatureSettings: '"tnum"',
                  }}
                >
                  {t(`points.${fig.key}.label`)}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// § 5 — SAFETY & SUPPORT (dark background, expandable cards)
// ═══════════════════════════════════════════════════════════════════════════

function SafetySection({ t }: { t: ReturnType<typeof useTranslations> }) {
  const [openCard, setOpenCard] = useState<number | null>(null);

  const cards = [
    { key: "pay", hasLink: false },
    { key: "data", hasLink: false },
    { key: "qr", hasLink: false },
    { key: "venue", hasLink: true, link: "/member/safety" },
  ];

  return (
    <section style={{ background: COLORS.dark.bg, padding: "clamp(88px, 12vw, 140px) 24px" }}>
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2
            data-cms-key="memberIntro.safety.title"
            className="mb-16 text-center font-bold leading-tight tracking-tight text-white"
            style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
          >
            {t("safety.title")}
          </h2>
        </Reveal>

        {/* Cards grid */}
        <div className="mb-16 grid grid-cols-1 gap-6 md:grid-cols-2">
          {cards.map((card, i) => {
            const isOpen = openCard === i;
            return (
              <Reveal key={card.key} delay={i * 80}>
                <button
                  onClick={() => setOpenCard(isOpen ? null : i)}
                  className="group relative w-full overflow-hidden rounded-[28px] border p-8 text-left transition-all duration-400 focus:outline-none focus:ring-2 focus:ring-white/50"
                  style={{
                    background: "#052e1f",
                    borderColor: "rgba(34, 197, 94, 0.3)",
                    minHeight: isOpen ? "auto" : "200px",
                  }}
                  aria-expanded={isOpen}
                >
                  <div className={cn("flex items-start justify-between", isOpen && "mb-6")}>
                    <h3
                      data-cms-key={`memberIntro.safety.${card.key}.title`}
                      className="pr-4 text-xl font-semibold leading-snug text-white md:text-2xl"
                    >
                      {t(`safety.${card.key}.title`)}
                    </h3>
                    <div
                      className="flex flex-shrink-0 items-center justify-center rounded-full transition-all duration-400"
                      style={{
                        width: "44px",
                        height: "44px",
                        aspectRatio: "1",
                        background: "rgba(255,255,255,0.15)",
                        transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                      }}
                    >
                      <span className="text-2xl text-white">+</span>
                    </div>
                  </div>

                  {isOpen && (
                    <div
                      className="animate-in fade-in slide-in-from-top-2 duration-400"
                      style={{ color: COLORS.dark.textMuted }}
                    >
                      {card.hasLink ? (
                        <p data-cms-key={`memberIntro.safety.${card.key}.body`} className="text-base leading-relaxed">
                          {t(`safety.${card.key}.body`)}{" "}
                          <Link
                            href={card.link!}
                            className="underline hover:text-white"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {t("safety.venue.linkText")}
                          </Link>
                        </p>
                      ) : (
                        <p data-cms-key={`memberIntro.safety.${card.key}.body`} className="text-base leading-relaxed">
                          {t(`safety.${card.key}.body`)}
                        </p>
                      )}
                    </div>
                  )}
                </button>
              </Reveal>
            );
          })}
        </div>

        {/* Support card */}
        <Reveal delay={320}>
          <div
            className="rounded-[28px] border p-8 md:flex md:items-center md:justify-between md:gap-8"
            style={{
              background: "rgba(255,255,255,0.03)",
              borderColor: "rgba(255,255,255,0.1)",
            }}
          >
            <div className="mb-6 md:mb-0">
              <h3
                data-cms-key="memberIntro.support.title"
                className="mb-2 text-xl font-semibold text-white md:text-2xl"
              >
                {t("support.title")}
              </h3>
              <p
                data-cms-key="memberIntro.support.body"
                className="text-sm"
                style={{ color: COLORS.dark.textMuted }}
              >
                {t("support.body")}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row md:flex-shrink-0">
              <Link
                href="/faq"
                data-cms-key="memberIntro.support.faq"
                className="rounded-full bg-white px-6 py-3 text-center text-sm font-semibold text-black transition hover:bg-white/90"
              >
                {t("support.faq")}
              </Link>
              <a
                href="https://wa.me/85261808022"
                target="_blank"
                rel="noopener noreferrer"
                data-cms-key="memberIntro.support.whatsapp"
                className="rounded-full border border-white/30 px-6 py-3 text-center text-sm font-semibold text-white transition hover:border-white/50 hover:bg-white/5"
              >
                {t("support.whatsapp")}
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// § 6 — FINAL CTA (light background)
// ═══════════════════════════════════════════════════════════════════════════

function FinalCTASection({ t }: { t: ReturnType<typeof useTranslations> }) {
  return (
    <section style={{ background: COLORS.light.bg, padding: "clamp(88px, 12vw, 140px) 24px" }}>
      <div className="mx-auto max-w-4xl text-center">
        <Reveal>
          <h2
            data-cms-key="memberIntro.final.title"
            className="mb-10 font-bold leading-tight tracking-tight"
            style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", color: COLORS.light.text }}
          >
            {t("final.title")}
          </h2>
        </Reveal>

        <Reveal delay={100}>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/book"
              data-cms-key="memberIntro.final.book"
              className="rounded-full px-8 py-3.5 text-base font-semibold text-white transition hover:opacity-90"
              style={{ background: COLORS.green500 }}
            >
              {t("final.book")}
            </Link>
            <Link
              href="/member"
              data-cms-key="memberIntro.final.login"
              className="group flex items-center gap-1 text-base font-medium transition hover:opacity-70"
              style={{ color: COLORS.light.text }}
            >
              <span>{t("final.login")}</span>
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">›</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// § ROOT EXPORT
// ═══════════════════════════════════════════════════════════════════════════

export default function MembershipContentNew() {
  const t = useTranslations("memberIntro");

  return (
    <div className="bg-black text-white" data-nav-theme="dark">
      <HeroSection t={t} />
      <StatementsSection t={t} />
      <MemberCardSection t={t} />
      <PointsSection t={t} />
      <SafetySection t={t} />
      <FinalCTASection t={t} />
    </div>
  );
}
