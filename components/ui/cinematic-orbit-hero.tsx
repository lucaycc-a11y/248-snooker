"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

const IMAGES = [
  { src: "/images/space-infinity-room-中八桌球-香港新蒲崗.webp", altKey: "orbit_infinity" },
  { src: "/images/space-eternity-room-中八桌球-香港新蒲崗.webp", altKey: "orbit_eternity" },
  { src: "/images/venue-interior-中八桌球-香港新蒲崗.webp", altKey: "orbit_venue_interior" },
  { src: "/images/pool-table-closeup-中八桌球-香港新蒲崗.webp", altKey: "orbit_table_closeup" },
  { src: "/images/pool-table-closeup-2-中八桌球-香港新蒲崗.webp", altKey: "orbit_table_detail" },
  { src: "/images/space-pilot-scoreboard-中八桌球-香港新蒲崗.webp", altKey: "orbit_pilot" },
  { src: "/images/cue-stand-中八桌球-香港新蒲崗.webp", altKey: "orbit_cue_stand" },
  { src: "/images/sofa-lounge-中八桌球-香港新蒲崗.webp", altKey: "orbit_sofa_lounge" },
];

// Keep the existing orbit geometry, but make it a one-time entrance rather
// than a pinned scroll scene. CSS handles mobile sizing and reduced motion.
const CARDS = IMAGES.map((item, i) => {
  const angle = (i * Math.PI * 2) / IMAGES.length - Math.PI / 2;
  const x = Math.cos(angle) * 42;
  const y = Math.sin(angle) * 15;
  const depth = Math.sin(angle);
  return {
    item,
    startX: (i - IMAGES.length / 2) * 4,
    startY: (i - IMAGES.length / 2) * 3,
    startRotate: (i - IMAGES.length / 2) * 3,
    x,
    y: y + 8,
    mobileX: x * 0.7,
    mobileY: y * 1.5 + 10,
    rotate: Math.cos(angle) * 15,
    scale: 0.8 + depth * 0.25,
    z: Math.round((depth + 1) * 100),
  };
});

export default function CinematicOrbitHero() {
  const t = useTranslations("venuePage");
  const tAlt = useTranslations("imageAlts");

  return (
    <section
      data-nav-theme="dark"
      className="relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-black text-white"
    >
      <style>{`
        .venue-orbit-card {
          --orbit-x: var(--orbit-desktop-x);
          --orbit-y: var(--orbit-desktop-y);
          width: 15vw;
          height: 22svh;
          transform: translate(calc(-50% + var(--orbit-x)), calc(-50% + var(--orbit-y))) rotate(var(--orbit-rotate)) scale(var(--orbit-scale));
          animation: venue-orbit-enter 1.15s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes venue-orbit-enter {
          from {
            transform: translate(calc(-50% + var(--orbit-start-x)), calc(-50% + var(--orbit-start-y))) rotate(var(--orbit-start-rotate)) scale(0.6);
          }
          to {
            transform: translate(calc(-50% + var(--orbit-x)), calc(-50% + var(--orbit-y))) rotate(var(--orbit-rotate)) scale(var(--orbit-scale));
          }
        }
        @media (max-width: 767px) {
          .venue-orbit-card {
            --orbit-x: var(--orbit-mobile-x);
            --orbit-y: var(--orbit-mobile-y);
            width: 32vw;
            height: 24svh;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .venue-orbit-card { animation: none; }
        }
      `}</style>
      {/* All decorative layers are non-interactive; native vertical scrolling
          remains available anywhere on the hero, including on iOS Safari. */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-10 blur-[100px] md:blur-[120px] mix-blend-screen">
        <div className="h-[60vw] w-[60vw] rounded-full bg-white/80 md:h-[40vw] md:w-[40vw]" />
      </div>

      <div className="pointer-events-none absolute inset-0 z-[1]">
        {CARDS.map((card, i) => (
          <div
            key={card.item.src}
            className="venue-orbit-card absolute left-1/2 top-1/2"
            style={{
              "--orbit-desktop-x": `${card.x}vw`,
              "--orbit-desktop-y": `${card.y}svh`,
              "--orbit-mobile-x": `${card.mobileX}vw`,
              "--orbit-mobile-y": `${card.mobileY}svh`,
              "--orbit-start-x": `${card.startX}vw`,
              "--orbit-start-y": `${card.startY}svh`,
              "--orbit-start-rotate": `${card.startRotate}deg`,
              "--orbit-rotate": `${card.rotate}deg`,
              "--orbit-scale": card.scale,
              zIndex: card.z,
            } as CSSProperties}
          >
            <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/15">
              <Image
                src={card.item.src}
                alt={tAlt(card.item.altKey)}
                fill
                sizes="(max-width: 767px) 32vw, 15vw"
                className="object-cover"
                draggable={false}
                priority={i === 0 || card.z > 150}
                loading={i === 0 || card.z > 150 ? "eager" : "lazy"}
              />
            </div>
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background: "radial-gradient(ellipse 50% 40% at 50% 45%, rgba(0,0,0,0.65) 0%, transparent 70%)",
        }}
      />

      {/* Text is visible immediately, even before animation or hydration. */}
      <div className="relative z-[3] mt-[-10svh] flex max-w-[90vw] flex-col items-center px-6 text-center md:max-w-[60vw]">
        <h1
          className="text-3xl font-medium tracking-normal md:text-[3.5vw]"
          style={{
            background: "linear-gradient(to bottom, #ffffff 0%, #8a8a8a 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            lineHeight: 1.35,
          }}
        >
          {t("hero.heading")}
        </h1>
        <p
          className="mt-3 max-w-[50ch] text-sm font-light leading-relaxed md:text-[1vw]"
          style={{ fontFamily: "'Good Times', 'SF Pro Display', -apple-system, sans-serif" }}
        >
          <strong className="font-semibold">{t("hero.body_bold")}</strong>
          {t("hero.body_rest")}
        </p>
      </div>
    </section>
  );
}
