"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { Download, Play, Share2, Trash2, X } from "lucide-react";

export type ViewerPhoto = { id: string; url: string; videoUrl: string | null; date: string };

async function asFile(url: string, name: string): Promise<File> {
  const blob = await (await fetch(url)).blob();
  return new File([blob], name, { type: blob.type });
}

function save(file: File) {
  const href = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = href;
  a.download = file.name;
  a.click();
  URL.revokeObjectURL(href);
}

/** Full-screen photo/video with large thumb-friendly Share, Download and Delete buttons. */
export default function PilotPhotoViewer({ photo, onClose, onDelete }: { photo: ViewerPhoto; onClose: () => void; onDelete: (id: string) => void }) {
  const t = useTranslations("memberPilot");
  const [media, setMedia] = useState<"photo" | "video">("photo");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const video = media === "video" ? photo.videoUrl : null;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  async function send(share: boolean) {
    setBusy(true);
    try {
      const file = await asFile(video ?? photo.url, video ? "space8-video.mp4" : "space8-photo.jpg");
      if (share && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: "SPACE8" });
      else save(file);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) window.open(video ?? photo.url, "_blank", "noopener");
    } finally {
      setBusy(false);
    }
  }

  const button: React.CSSProperties = { minHeight: 56, borderRadius: 16, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.08)", color: "#fff", fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer" };

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={t("photo_alt")} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.96)", color: "#fff", display: "flex", flexDirection: "column", padding: "max(12px, env(safe-area-inset-top)) 16px max(16px, env(safe-area-inset-bottom))", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 13, color: "rgba(255,255,255,0.7)" }}>{photo.date}</span>
        <button type="button" onClick={onClose} aria-label={t("viewer_close")} style={{ ...button, minHeight: 44, width: 44, borderRadius: 999 }}>
          <X size={20} />
        </button>
      </div>
      <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {video ? (
          <video src={video} controls playsInline autoPlay loop muted style={{ maxWidth: "100%", maxHeight: "100%", borderRadius: 14 }} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo.url} alt={t("photo_alt")} style={{ maxWidth: "100%", maxHeight: "100%", borderRadius: 14, objectFit: "contain" }} />
        )}
      </div>
      <div style={{ width: "100%", maxWidth: 440, margin: "0 auto", display: "flex", flexDirection: "column", gap: 10 }}>
        {photo.videoUrl ? (
          <button type="button" onClick={() => setMedia(video ? "photo" : "video")} style={{ ...button, minHeight: 44, fontSize: 13 }}>
            {video ? null : <Play size={16} aria-hidden />}
            {video ? t("photo_alt") : t("video_play")}
          </button>
        ) : null}
        <button type="button" disabled={busy} onClick={() => void send(true)} style={{ ...button, background: "#5db400", borderColor: "#5db400", color: "#04130a" }}>
          <Share2 size={18} /> {t("viewer_share")}
        </button>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <button type="button" disabled={busy} onClick={() => void send(false)} style={button}>
            <Download size={18} /> {t("viewer_download")}
          </button>
          <button type="button" onClick={() => (confirming ? onDelete(photo.id) : setConfirming(true))} style={{ ...button, color: confirming ? "#ff8a8a" : "#fff" }}>
            <Trash2 size={18} /> {confirming ? t("delete_yes") : t("delete")}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
