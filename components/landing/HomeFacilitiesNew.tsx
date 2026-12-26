"use client";

import { useTranslations } from "next-intl";
import { AppleCardsCarousel } from "@/components/ui/apple-cards-carousel";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/shared/Reveal";
import { BrandText } from '@/components/shared/brand-text'

type Facility = {
  title: string;
  body: string;
};

/** Cards in display order. `item` is the index in homeVenue.items; "cue" reads homeVenue.cueItem. */
const FACILITY_CARDS = [
  { item: 2, category: "smart_system", image: "/gallery/spacepliot.webp" },
  { item: 1, category: "ambience", image: "/images/pool-table-closeup-2-中八桌球-香港新蒲崗.webp" },
  { item: 0, category: "equipment", image: "/images/pool-table-closeup-中八桌球-香港新蒲崗.webp" },
  { item: "cue", category: "equipment", image: "/images/space8-house-cues-portrait.webp" },
  { item: 3, category: "entry", image: "/images/qrcode-checkin-中八桌球-香港新蒲崗.webp" },
] as const;

export default function HomeFacilitiesNew() {
  const t = useTranslations("homeVenue");
  const facilities = t.raw("items") as Facility[];

  const items = FACILITY_CARDS.map((card) => {
    const facility = card.item === "cue" ? (t.raw("cueItem") as Facility) : facilities[card.item];
    const isSpacePilot = card.category === "smart_system";

    return {
      id: `facility-${card.item}`,
      image: card.image,
      alt: facility.title,
      category: t(`categories.${card.category}`),
      title: facility.title,
      caption: isSpacePilot ? <BrandText text={facility.title} /> : facility.title,
      detail: facility.body,
      ...(isSpacePilot && {
        media: {
          fit: "contain" as const,
          padding: "48px 36px",
          background: "radial-gradient(ellipse 60% 50% at center, rgba(88, 28, 135, 0.32) 0%, rgba(37, 99, 235, 0.18) 40%, rgba(0, 0, 0, 0.95) 80%)",
        },
      }),
    };
  });

  return (
    <div className="relative">
      <Reveal y={64} scale={0.98}>
        <AppleCardsCarousel
          heading={t("intro")}
          items={items}
          theme="dark"
          className="pb-16"
        />
      </Reveal>

      <Reveal y={24} scale={1} className="flex justify-center pb-24">
        <Link
          href="/venue"
          className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] font-medium text-[15px] text-white/90 border border-white/20 rounded-full hover:bg-white/5 hover:border-white/30 transition-all duration-200"
        >
          {t("learn_more")}
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 12l4-4-4-4" />
          </svg>
        </Link>
      </Reveal>
    </div>
  );
}
