"use client"

import Image from "next/image"
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion"
import { useRef } from "react"
import { useTranslations } from "next-intl"
import { Emphasis } from "@/components/ui/Emphasis"
import { Link } from "@/i18n/navigation"
import { useIsAdmin } from "@/lib/feature/use-is-admin"
import { useLiteMotion } from "@/hooks/use-lite-motion"

// Screenshot real dimensions: 4269 × 2400
const SCREEN_IMAGE = "/gallery/spacepliot.webp"
const IMAGE_WIDTH = 4269
const IMAGE_HEIGHT = 2400

type Props = {
  variant?: "full" | "compact" | "landing"
  /** @deprecated Use variant="compact" instead */
  compact?: boolean
}

export default function SpacePilotScoreboardExperience({ variant = "full", compact = false }: Props) {
  const t = useTranslations("spacePilot")
  const isAdmin = useIsAdmin() // Space Pilot page is admin-only while in beta
  const sectionRef = useRef<HTMLElement>(null)
  const prefersStill = useReducedMotion()
  const lite = useLiteMotion()
  const reducedMotion = prefersStill || lite

  // Backward compat: compact prop maps to variant
  const activeVariant = compact ? "compact" : variant

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: activeVariant === "full" ? ["start start", "end end"] : ["start end", "end start"],
  })
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    mass: 0.35,
  })

  // iPad-only scroll animation — all widget/progress/dot transforms removed
  const imageScale = useTransform(smoothProgress, [0, 0.42, 1], [0.82, 0.96, 1])
  const imageRotate = useTransform(smoothProgress, [0, 0.42, 1], [7, 2, 0])
  const imageY = useTransform(smoothProgress, [0, 0.42, 1], [120, 22, 0])
  const imageOpacity = useTransform(smoothProgress, [0, 0.12, 1], [0.65, 1, 1])

  // Phone/tablet float-up (admin-only while we confirm it on iPhone Safari).
  // 2D only: no sticky, no perspective, no rotateX. iOS Safari drops the 3D
  // compositing layer of a large image inside a sticky container, which showed
  // as a black block mid-scroll. Progress follows the image itself entering view.
  const mobileAnim = lite && !prefersStill && isAdmin && activeVariant === "full"
  const mobileRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress: mobileProgress } = useScroll({
    target: mobileRef,
    offset: ["start end", "center center"],
  })
  const mobileScale = useTransform(mobileProgress, [0, 1], [0.88, 1])
  const mobileY = useTransform(mobileProgress, [0, 1], [48, 0])
  const mobileOpacity = useTransform(mobileProgress, [0, 0.35, 1], [0.65, 1, 1])

  // Compact variant — used in member dashboard cards
  if (activeVariant === "compact") {
    return (
      <section
        aria-labelledby="member-space-pilot-title"
        className="mt-6 overflow-hidden rounded-[20px] border border-white/10 bg-white/[0.04] p-4"
      >
        <div className="mb-4">
          <p
            data-cms-key="spacePilot.scoreboard_kicker"
            className="font-label text-[10px] tracking-[0.18em] text-[#22C55E]"
          >
            {t("scoreboard_kicker")}
          </p>
          <h2
            id="member-space-pilot-title"
            data-cms-key="spacePilot.scoreboard_title"
            className="mt-1 text-lg font-semibold text-[#F5F5F7]"
          >
            {t("scoreboard_title")}
          </h2>
        </div>
        <div
          className="relative overflow-hidden rounded-[16px] bg-black"
          style={{ aspectRatio: "4269 / 2400" }}
        >
          <Image
            src={SCREEN_IMAGE}
            alt={t("scoreboard_alt")}
            fill
            sizes="(max-width: 768px) 100vw, 640px"
            className="object-contain"
            draggable={false}
          />
        </div>
      </section>
    )
  }

  // Landing variant — used in member landing page between Points and Safety
  if (activeVariant === "landing") {
    return (
      <section
        ref={sectionRef}
        aria-labelledby="space-pilot-landing-title"
        data-nav-theme="dark"
        className="relative overflow-clip bg-black px-5 py-20 md:px-8 md:py-32"
      >
        <div className="mx-auto w-full max-w-[1120px]">

          {/* Badge */}
          <div className="mb-6 flex justify-center">
            <span
              data-cms-key="spacePilot.landing_badge"
              className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-[11px] font-medium tracking-wide text-white/70"
            >
              {t("landing_badge")}
            </span>
          </div>

          {/* Title */}
          <h2
            id="space-pilot-landing-title"
            data-cms-key="spacePilot.landing_title"
            className="mb-4 text-center text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[1.05] tracking-tight text-white"
          >
            {t("landing_title")}
          </h2>

          {/* Tagline */}
          <p
            data-cms-key="spacePilot.landing_tagline"
            className="mx-auto mb-16 max-w-[42ch] text-center text-[clamp(1.0625rem,1.8vw,1.375rem)] leading-relaxed text-white/60"
          >
            {t("landing_tagline")}
          </p>

          {/* iPad — viewport-scroll-driven animation, no sticky */}
          <div className="mx-auto mb-20 w-[92vw] sm:w-[78vw] lg:w-[min(60vw,1000px)] [perspective:1400px]">
            <motion.div
              style={
                reducedMotion
                  ? { aspectRatio: "4269 / 2400" }
                  : { scale: imageScale, rotateX: imageRotate, y: imageY, opacity: imageOpacity, aspectRatio: "4269 / 2400" }
              }
              className="relative mx-auto"
            >
              <Image
                src={SCREEN_IMAGE}
                alt={t("scoreboard_alt")}
                width={IMAGE_WIDTH}
                height={IMAGE_HEIGHT}
                sizes="(max-width: 639px) 92vw, (max-width: 1023px) 78vw, min(60vw, 1000px)"
                className="h-auto w-full"
                draggable={false}
              />
            </motion.div>
          </div>

          {/* Four steps — row on desktop, stacked on mobile, hairline dividers */}
          <div className="mx-auto grid max-w-[1020px] grid-cols-1 gap-0 md:grid-cols-4">
            {[1, 2, 3, 4].map((step, idx) => (
              <motion.div
                key={step}
                initial={reducedMotion ? false : { opacity: 0, y: 24 }}
                whileInView={reducedMotion ? {} : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ delay: idx * 0.12, duration: 0.7, ease: [0.2, 0.7, 0.3, 1] }}
                className="border-white/10 py-8 md:border-l md:px-6 md:py-0 md:first:border-l-0"
              >
                <h3
                  data-cms-key={`spacePilot.landing_step${step}_title`}
                  className="mb-3 text-[15px] font-semibold leading-snug text-white"
                >
                  {t(`landing_step${step}_title`)}
                </h3>
                <p
                  data-cms-key={`spacePilot.landing_step${step}_body`}
                  className="text-[13px] leading-relaxed text-white/50"
                >
                  {t(`landing_step${step}_body`)}
                </p>
              </motion.div>
            ))}
          </div>

        </div>
      </section>
    )
  }

  // Full variant — homepage with 220vh sticky scroll (UNCHANGED from original)
  return (
    <section
      ref={sectionRef}
      aria-labelledby="space-pilot-scoreboard-title"
      data-nav-theme="dark"
      className={`relative overflow-clip bg-black ${lite ? "" : "h-[220vh]"}`}
    >
      <div className={`flex flex-col items-center justify-center px-5 py-20 md:px-8 ${lite ? "" : "sticky top-0 min-h-[100svh]"}`}>
        <div className="mx-auto w-full max-w-[1120px]">

          {/* Eyebrow */}
          <p
            data-cms-key="spacePilot.scoreboard_kicker"
            className="font-label mb-5 text-center text-[11px] tracking-[0.18em] text-white/45"
          >
            Space Pilot
          </p>

          {/* Headline */}
          <h2
            id="space-pilot-scoreboard-title"
            data-cms-key="spacePilot.scoreboard_title"
            className="mb-8 text-center text-[clamp(2.25rem,5vw,4.5rem)] font-semibold leading-[1.1] tracking-tight text-white md:mb-12"
          >
            {t("scoreboard_title")}
          </h2>

          {/* iPad — bare, no border/frame wrapper, scroll-driven float-up */}
          <div
            ref={mobileRef}
            className={`mx-auto w-[92vw] sm:w-[78vw] lg:w-[min(60vw,1000px)] ${lite ? "" : "[perspective:1400px]"}`}
          >
            <motion.div
              style={
                mobileAnim
                  ? { scale: mobileScale, y: mobileY, opacity: mobileOpacity, aspectRatio: "4269 / 2400", willChange: "transform, opacity", backfaceVisibility: "hidden" }
                  : reducedMotion
                    ? { aspectRatio: "4269 / 2400" }
                    : { scale: imageScale, rotateX: imageRotate, y: imageY, opacity: imageOpacity, aspectRatio: "4269 / 2400" }
              }
              className="relative mx-auto"
            >
              {/* Below the hero, so no priority: it loads lazily as the section nears. */}
              <Image
                src={SCREEN_IMAGE}
                alt={t("scoreboard_alt")}
                fill
                sizes="(max-width: 639px) 92vw, (max-width: 1023px) 78vw, min(60vw, 1000px)"
                className="object-cover"
                quality={80}
                draggable={false}
              />
            </motion.div>
          </div>

          {/* Bottom two-column row */}
          <div className="mx-auto mt-12 grid max-w-[960px] grid-cols-1 items-start gap-8 md:mt-16 md:grid-cols-[1fr_2fr] md:gap-x-14">

            {/* Left: stat block */}
            <div>
              <p
                data-cms-key="spacePilot.stat_label"
                className="font-label mb-2.5 text-[12px] tracking-[0.06em] text-white/40"
              >
                {t("stat_label_text")}
              </p>
              <p
                data-cms-key="spacePilot.stat_main"
                className="mb-2.5 text-[clamp(1.5rem,2.4vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.015em] text-white"
              >
                {t("stat_main")}
              </p>
              <p
                data-cms-key="spacePilot.stat_footnote"
                className="text-[13px] leading-relaxed text-white/38"
              >
                {t("stat_footnote")}
              </p>
            </div>

            {/* Right: paragraph */}
            <Emphasis
              data-cms-key="spacePilot.scoreboard_intro"
              text={t("scoreboard_intro")}
              className="text-[clamp(1.0625rem,1.5vw,1.5rem)] leading-[1.45] max-w-[40ch] text-white/60"
              strongClassName="font-semibold text-white opacity-100"
              dimClassName="font-normal opacity-100"
            />

          </div>

          {isAdmin && (
            <div className="mt-12 flex justify-center md:mt-16">
              <Link
                href="/spacepilot"
                data-cms-key="spacePilot.admin_cta"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#22C55E] px-7 py-3 text-[15px] font-semibold text-[#04130a] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
              >
                {t("admin_cta")}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 12l4-4-4-4" />
                </svg>
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
