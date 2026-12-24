"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { User } from "lucide-react";

const SIZE = 512;

/** Centre-crop to a square and shrink, so a phone photo uploads quickly. */
async function toPortrait(file: File): Promise<Blob | null> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  canvas.getContext("2d")?.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  bitmap.close();
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
}

/** The member's Space Pilot portrait: see it, change it from the phone, or delete it. */
export default function PilotAvatar() {
  const t = useTranslations("memberPilot");
  const input = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/member/pilot/avatar", { cache: "no-store" });
    if (!res.ok) return;
    const json = (await res.json()) as { url?: unknown };
    setUrl(typeof json.url === "string" ? json.url : null);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function run(request: () => Promise<Response>) {
    setBusy(true);
    setFailed(false);
    try {
      const res = await request();
      if (!res.ok) setFailed(true);
      await load();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  async function pick(file: File) {
    await run(async () => {
      const blob = await toPortrait(file);
      if (!blob) throw new Error("image");
      return fetch("/api/member/pilot/avatar", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob });
    });
  }

  const button: React.CSSProperties = { minHeight: 44, padding: "0 18px", borderRadius: 12, fontSize: 14, fontWeight: 600, border: "1px solid rgba(255,255,255,0.16)", background: "rgba(255,255,255,0.06)", color: "#fff", cursor: "pointer" };

  return (
    <section aria-label={t("avatar_title")} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14, padding: 16, borderRadius: 20, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
      <div style={{ width: 72, height: 72, borderRadius: "50%", overflow: "hidden", background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0 }}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={t("avatar_title")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <User size={30} aria-hidden />
        )}
      </div>
      <div style={{ flex: "1 1 180px", minWidth: 0 }}>
        <h3 style={{ margin: 0, fontSize: 16 }}>{t("avatar_title")}</h3>
        <p style={{ margin: "4px 0 0", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>{t("avatar_hint")}</p>
        {failed ? <p role="alert" style={{ margin: "4px 0 0", fontSize: 12, color: "#ff8a8a" }}>{t("error")}</p> : null}
      </div>
      <div style={{ display: "flex", gap: 8, flex: "1 1 100%" }}>
        <button type="button" disabled={busy} onClick={() => input.current?.click()} style={{ ...button, flex: 1, background: "#5db400", borderColor: "#5db400", color: "#04130a" }}>
          {busy ? t("loading") : url ? t("avatar_change") : t("avatar_set")}
        </button>
        {url ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => (confirming ? void run(() => fetch("/api/member/pilot/avatar", { method: "DELETE" })) : setConfirming(true))}
            style={{ ...button, color: confirming ? "#ff8a8a" : "#fff" }}
          >
            {confirming ? t("delete_yes") : t("delete")}
          </button>
        ) : null}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void pick(file);
        }}
      />
    </section>
  );
}
