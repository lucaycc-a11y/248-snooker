// Shared FAQ content — single source of truth for both the rendered list
// and the JSON-LD structured data, so they can never drift apart.

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

// Rule-type answers embed markdown-style links ([label](/path)) that FAQ.tsx
// renders as real locale-aware <Link>s. JSON-LD wants plain text, so strip
// the syntax down to just the label there.
export function stripMarkdownLinks(text: string): string {
  return text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}

export function getFaqItems(t: (key: string) => string): FaqItem[] {
  return [
    { id: "faq-booking",   question: t('faq_booking_q'),   answer: t('faq_booking_a') },
    { id: "faq-entry",     question: t('faq_entry_q'),     answer: t('faq_entry_a') },
    { id: "faq-smoking",   question: t('faq_smoking_q'),   answer: t('faq_smoking_a') },
    { id: "faq-cancel",    question: t('faq_cancel_q'),    answer: t('faq_cancel_a') },
    { id: "faq-hours",     question: t('faq_hours_q'),     answer: t('faq_hours_a') },
    { id: "faq-pricing",   question: t('faq_pricing_q'),   answer: t('faq_pricing_a') },
    { id: "faq-points",    question: t('faq_points_q'),    answer: t('faq_points_a') },
    { id: "faq-facilities",question: t('faq_facilities_q'),answer: t('faq_facilities_a') },
    { id: "faq-guests",    question: t('faq_guests_q'),    answer: t('faq_guests_a') },
    { id: "faq-weather",   question: t('faq_weather_q'),   answer: t('faq_weather_a') },
    { id: "faq-overtime",  question: t('faq_overtime_q'),  answer: t('faq_overtime_a') },
    { id: "faq-contact",   question: t('faq_contact_q'),   answer: t('faq_contact_a') },
    { id: "faq-sanpokong", question: t('faq_sanpokong_q'), answer: t('faq_sanpokong_a') },
    { id: "faq-location",  question: t('faq_location_q'),  answer: t('faq_location_a') },
    { id: "faq-find-unit", question: t('faq_find_unit_q'), answer: t('faq_find_unit_a') },
    { id: "faq-toilet", question: t('faq_toilet_q'), answer: t('faq_toilet_a') },
    { id: "faq-food", question: t('faq_food_q'), answer: t('faq_food_a') },
    { id: "faq-how-to-book", question: t('faq_how_to_book_q'), answer: t('faq_how_to_book_a') },
    { id: "faq-eight-ball", question: t('faq_eight_ball_q'), answer: t('faq_eight_ball_a') },
    { id: "faq-pool-rules", question: t('faq_pool_rules_q'), answer: t('faq_pool_rules_a') },
    { id: "faq-solo", question: t('faq_solo_q'), answer: t('faq_solo_a') },
    { id: "faq-scoring", question: t('faq_scoring_q'), answer: t('faq_scoring_a') },
    { id: "faq-private-room", question: t('faq_private_room_q'), answer: t('faq_private_room_a') },
    { id: "faq-strangers", question: t('faq_strangers_q'), answer: t('faq_strangers_a') },
    { id: "faq-vs-traditional", question: t('faq_vs_traditional_q'), answer: t('faq_vs_traditional_a') },
  ];
}

// Homepage shows a curated subset (see components/landing/HomeFAQ.tsx);
// the full list above lives on /faq. Kept here so both the subset order and
// the "learn more" affordance stay in one source of truth.
// Per 9/24 spec: items 1, 2, 3, 10, 12 (booking, entry, cancel, weather, contact),
// plus the venue entries (SEO launch) so they are both visible and in the
// homepage FAQPage schema.
export const HOMEPAGE_FAQ_IDS = [
  "faq-sanpokong",
  "faq-private-room",
  "faq-eight-ball",
  "faq-pool-rules",
  "faq-solo",
  "faq-scoring",
  "faq-pricing",
  "faq-strangers",
  "faq-location",
  "faq-how-to-book",
  "faq-hours",
  "faq-booking",
  "faq-entry",
  "faq-cancel",
  "faq-weather",
  "faq-contact",
] as const;

// JSON-LD FAQPage structured data, derived from the same source. Pass `ids`
// to emit structured data for only a curated subset (so the homepage's
// FAQPage schema matches the items it actually renders).
export function getFaqJsonLd(t: (key: string) => string, ids?: readonly string[]) {
  const all = getFaqItems(t);
  const items = ids
    ? ids
        .map((id) => all.find((item) => item.id === id))
        .filter((item): item is FaqItem => item !== undefined)
    : all;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: stripMarkdownLinks(item.answer),
      },
    })),
  };
}
