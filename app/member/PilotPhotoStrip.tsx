"use client";

import { useTranslations } from "next-intl";

type StripPhoto = { id: string; url: string | null };

const MAX_THUMBS = 4;

/** Small row of photo thumbnails taken during one record; tapping one opens it in the photo tab. */
export default function PilotPhotoStrip({ photos, onOpen }: { photos: StripPhoto[]; onOpen: (id: string) => void }) {
  const t = useTranslations("memberPilot");
  if (photos.length === 0) return null;
  const shown = photos.slice(0, MAX_THUMBS);
  const extra = photos.length - shown.length;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }} aria-label={t("link_photos")}>
      <span style={{ fontSize: 11, color: "rgba(255,255,255,0.55)" }}>{t("link_photos")}</span>
      {shown.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onOpen(p.id)}
          aria-label={t("photo_alt")}
          style={{ width: 48, height: 48, padding: 0, border: "1px solid rgba(255,255,255,0.18)", borderRadius: 10, overflow: "hidden", background: "#000", cursor: "pointer" }}
        >
          {p.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.url} alt="" loading="lazy" decoding="async" style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
          ) : null}
        </button>
      ))}
      {extra > 0 ? <span style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>+{extra}</span> : null}
    </div>
  );
}
