"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { PilotMatch, PilotRotation, PilotStats } from "@/lib/member/pilot-rpc";
import PilotCoach from "./PilotCoach";
import PilotInsights from "./PilotInsights";
import PilotRotations from "./PilotRotations";
import PilotPhotoStrip from "./PilotPhotoStrip";
import {
  buildRecords,
  filterActive,
  linkPhotos,
  matchesDay,
  matchesQuery,
  rotationTexts,
  type RecordFilter,
} from "@/lib/member/pilot-link";
import { renderPosterBlob } from "./pilot-poster";
import { PILOT_URLS, pilotCached, pilotFetch, prefetchPilot } from "@/lib/member/pilot-fetch";
import { useIsAdmin } from "@/lib/feature/use-is-admin";
import { Play, Users, UsersRound } from "lucide-react";
import PilotAvatar from "./PilotAvatar";
import PilotPhotoViewer from "./PilotPhotoViewer";

type PilotPhoto = { id: string; kind: string; createdAt: string; url: string | null; videoUrl?: string | null };

type PilotPayload = {
  enabled: boolean;
  stats?: PilotStats | null;
  matches: PilotMatch[];
  photos: PilotPhoto[];
  hiddenCount?: number;
};

type LoadState = "loading" | "ready" | "error";
type SubTab = "overview" | "matches" | "media";

// Good Times for everything on this tab (Chinese falls back to Noto Sans TC, which Good Times lacks).
const FONT_STYLE: React.CSSProperties = { fontFamily: "'Good Times', 'Noto Sans TC', system-ui, sans-serif" };

const CARD_STYLE: React.CSSProperties = {
  ...FONT_STYLE,
  borderRadius: 20,
  padding: 20,
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.10)",
};

/** Calendar day in Hong Kong, used to group the record list under date headings. */
function dayLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("zh-HK", { timeZone: "Asia/Hong_Kong", year: "numeric", month: "long", day: "numeric" });
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("zh-HK", {
    timeZone: "Asia/Hong_Kong",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function isPayload(value: unknown): value is PilotPayload {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.enabled === "boolean" && Array.isArray(v.matches) && Array.isArray(v.photos);
}

/** Space Pilot tab on /member: score records and the member's own private photos. */
export default function PilotTab() {
  const t = useTranslations("memberPilot");
  const [state, setState] = useState<LoadState>("loading");
  const [data, setData] = useState<PilotPayload | null>(null);
  const [viewId, setViewId] = useState<string | null>(null);
  const [tab, setTab] = useState<SubTab>("overview");
  const [kind, setKind] = useState<"multi" | "duo">("duo");
  const [duoShown, setDuoShown] = useState(10);
  const [rev, setRev] = useState(0);
  const [matchConfirm, setMatchConfirm] = useState<{ id: string; kind: "hide" | "void" } | null>(null);
  const isAdmin = useIsAdmin();
  const [filter, setFilter] = useState<RecordFilter>({ day: "", query: "" });
  const [rotations, setRotations] = useState<PilotRotation[]>([]);
  const [focusPhotoId, setFocusPhotoId] = useState<string | null>(null);
  const [jumpRecordId, setJumpRecordId] = useState<string | null>(null);

  // Photos carry no match id: link each one to the record it was taken during (admin preview).
  const link = useMemo(() => {
    const records = buildRecords(data?.matches ?? [], rotations);
    return linkPhotos((data?.photos ?? []).filter((p) => p.kind !== "avatar"), records);
  }, [data, rotations]);

  useEffect(() => {
    const id = focusPhotoId ? `pilot-photo-${focusPhotoId}` : jumpRecordId ? `rec-${jumpRecordId}` : null;
    if (!id) return;
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
    return () => window.clearTimeout(timer);
  }, [tab, focusPhotoId, jumpRecordId]);

  function openPhoto(id: string) {
    setJumpRecordId(null);
    setFocusPhotoId(id);
    setTab("media");
  }

  function openRecord(id: string) {
    setFilter({ day: "", query: "" });
    setFocusPhotoId(null);
    setJumpRecordId(id);
    setTab("matches");
  }

  const load = useCallback(async () => {
    try {
      const json = await pilotFetch("/api/member/pilot");
      if (!isPayload(json)) {
        setState((prev) => (prev === "ready" ? prev : "error"));
        return;
      }
      setData(json);
      setState("ready");
    } catch {
      setState((prev) => (prev === "ready" ? prev : "error"));
    }
  }, []);

  useEffect(() => {
    // Start every Space Pilot request at once, and paint last visit's data immediately.
    prefetchPilot();
    const cached = pilotCached("/api/member/pilot");
    if (isPayload(cached)) {
      setData(cached);
      setState("ready");
    }
    void load();
  }, [load]);

  async function sharePoster(m: PilotMatch) {
    const blob = await renderPosterBlob(
      m,
      { won: t("won"), lost: t("lost"), game: m.game === "nineBall" ? t("game_nine") : t("game_eight"), me: t("me") },
      t("me"),
    );
    if (!blob) return;
    const file = new File([blob], `space-pilot-${m.id.slice(0, 8)}.png`, { type: "image/png" });
    try {
      if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "Space Pilot" });
        return;
      }
    } catch {
      return; // user cancelled the share sheet
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function matchAction(body: { action: "hide" | "void" | "unhide_all"; id?: string }) {
    setMatchConfirm(null);
    const res = await fetch("/api/member/pilot/matches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return;
    // Stats, insights, rotations and the AI review all depend on the match list: refetch everything.
    await Promise.allSettled(PILOT_URLS.map((u) => pilotFetch(u, true)));
    await load();
    setRev((n) => n + 1);
  }

  async function removePhoto(id: string) {
    setViewId(null);
    const res = await fetch(`/api/member/pilot/photos?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setData((prev) => (prev ? { ...prev, photos: prev.photos.filter((p) => p.id !== id) } : prev));
    }
  }

  if (state === "loading") {
    return (
      <div aria-busy="true" aria-label={t("loading")} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 12 }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse" style={{ height: 84, borderRadius: 20, background: "rgba(255,255,255,0.06)" }} />
          ))}
        </div>
        {[120, 220].map((h) => (
          <div key={h} className="animate-pulse" style={{ height: h, borderRadius: 20, background: "rgba(255,255,255,0.06)" }} />
        ))}
      </div>
    );
  }
  if (state === "error" || !data) {
    return (
      <div style={CARD_STYLE}>
        <p style={{ margin: 0, color: "rgba(255,255,255,0.8)" }}>{t("error")}</p>
        <button type="button" onClick={() => { setState("loading"); void load(); }} style={{ marginTop: 12, minHeight: 44, padding: "0 18px", borderRadius: 12 }}>
          {t("retry")}
        </button>
      </div>
    );
  }

  if (!data.enabled) {
    return (
      <div style={{ ...CARD_STYLE, opacity: 0.6, textAlign: "center", padding: 32 }} aria-disabled="true">
        <span style={{ display: "inline-block", padding: "4px 12px", borderRadius: 999, background: "rgba(255,255,255,0.12)", fontSize: 12, letterSpacing: 1 }}>
          {t("beta")}
        </span>
        <h3 style={{ margin: "14px 0 6px", fontSize: 18 }}>{t("title")}</h3>
        <p style={{ margin: 0, color: "rgba(255,255,255,0.7)", fontSize: 14 }}>{t("locked")}</p>
      </div>
    );
  }

  // Lifetime numbers from the server; fall back to the recent list if they are missing.
  const finished = data.matches.filter((m) => m.finished);
  const recentWins = finished.filter((m) => m.won).length;
  const stats = data.stats ?? {
    matches: finished.length,
    wins: recentWins,
    winRate: finished.length > 0 ? Math.round((recentWins / finished.length) * 100) : 0,
    longestStreak: 0,
    topOpponent: null,
  };

  const filtering = isAdmin && filterActive(filter);
  const visibleMatches = filtering
    ? data.matches.filter((m) => matchesDay(m.startedAt, filter.day) && matchesQuery([...m.opponents, m.roomName], filter.query))
    : data.matches;
  const visibleRotationIds = new Set(
    rotations
      .filter((r) => !filtering || (matchesDay(r.startedAt, filter.day) && matchesQuery(rotationTexts(r), filter.query)))
      .map((r) => r.id),
  );
  const visibleRecordIds = new Set([...visibleMatches.map((m) => m.id), ...visibleRotationIds]);
  const gallery = data.photos.filter((p) => p.kind !== "avatar");
  const viewing = gallery.find((p) => p.id === viewId);
  const visiblePhotos = filtering
    ? gallery.filter((p) => {
        if (!matchesDay(p.createdAt, filter.day)) return false;
        if (filter.query.trim() === "") return true;
        const rec = link.byPhoto.get(p.id);
        return rec ? visibleRecordIds.has(rec.id) : false;
      })
    : gallery;

  const filterBar = isAdmin ? (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "rgba(255,255,255,0.65)" }}>
        {t("filter_day")}
        <input
          type="date"
          value={filter.day}
          onChange={(e) => setFilter((f) => ({ ...f, day: e.target.value }))}
          style={{ minHeight: 40, padding: "0 10px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.16)", background: "rgba(255,255,255,0.06)", color: "#fff", colorScheme: "dark" }}
        />
      </label>
      <input
        type="search"
        value={filter.query}
        onChange={(e) => setFilter((f) => ({ ...f, query: e.target.value }))}
        placeholder={t("filter_search_ph")}
        aria-label={t("filter_search_ph")}
        style={{ flex: "1 1 140px", minHeight: 40, padding: "0 12px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.16)", background: "rgba(255,255,255,0.06)", color: "#fff" }}
      />
      {filtering ? (
        <button type="button" onClick={() => setFilter({ day: "", query: "" })} style={{ minHeight: 40, padding: "0 14px", borderRadius: 10, fontSize: 13 }}>
          {t("filter_clear")}
        </button>
      ) : null}
      {filtering ? (
        <span style={{ flexBasis: "100%", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>
          {t("filter_count", { records: visibleRecordIds.size, photos: visiblePhotos.length })}
        </span>
      ) : null}
    </div>
  ) : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, ...FONT_STYLE }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 20 }}>{t("title")}</h2>
        <span style={{ padding: "3px 10px", borderRadius: 999, background: "rgba(93,180,0,0.2)", color: "#9be24a", fontSize: 11, letterSpacing: 1 }}>
          {t("beta")}
        </span>
      </div>

      <div
        role="tablist"
        aria-label={t("title")}
        style={{ position: "sticky", top: 70, zIndex: 20, display: "flex", gap: 4, padding: 4, borderRadius: 14, background: "rgba(20,24,32,0.97)", border: "1px solid rgba(255,255,255,0.10)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}
      >
        {([
          ["overview", t("tab_overview")],
          ["matches", t("tab_matches")],
          ["media", t("tab_media")],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            style={{ flex: 1, minHeight: 40, borderRadius: 10, border: "none", fontSize: 14, fontWeight: tab === id ? 700 : 500, color: tab === id ? "#fff" : "rgba(255,255,255,0.6)", background: tab === id ? "rgba(255,255,255,0.14)" : "transparent", cursor: "pointer", transition: "background .2s, color .2s" }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" ? (
      <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 12 }}>
        {[
          { label: t("stat_matches"), value: String(stats.matches) },
          { label: t("stat_wins"), value: String(stats.wins) },
          { label: t("stat_rate"), value: `${stats.winRate}%` },
          { label: t("stat_streak"), value: String(stats.longestStreak) },
        ].map((stat) => (
          <div key={stat.label} style={{ ...CARD_STYLE, textAlign: "center", padding: 16 }}>
            <div style={{ fontSize: 26, fontWeight: 700 }}>{stat.value}</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)" }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {stats.topOpponent ? (
        <div style={{ ...CARD_STYLE, padding: 16 }}>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)" }}>{t("top_opponent")}</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}>
            {stats.topOpponent.name}
            <span style={{ fontWeight: 400, fontSize: 13, color: "rgba(255,255,255,0.7)" }}>
              {" · "}
              {t("top_opponent_record", { matches: stats.topOpponent.matches, wins: stats.topOpponent.myWins })}
            </span>
          </div>
        </div>
      ) : null}

      <PilotCoach key={`PilotCoach-${rev}`} />
      <PilotInsights key={`PilotInsights-${rev}`} />
      </>
      ) : null}

      {tab === "matches" ? (
      <>
{filterBar}
      <div role="tablist" aria-label={t("tab_matches")} style={{ display: "flex", gap: 8 }}>
        {([["duo", t("quick_duo"), Users], ["multi", t("quick_multi"), UsersRound]] as const).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={kind === id}
            onClick={() => setKind(id)}
            style={{ flex: 1, minHeight: 40, borderRadius: 999, border: "1px solid rgba(255,255,255,0.16)", background: kind === id ? "rgba(93,180,0,0.28)" : "rgba(255,255,255,0.06)", color: "#fff", fontSize: 13, fontWeight: kind === id ? 700 : 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
          >
            <Icon size={16} aria-hidden />
            {label}
          </button>
        ))}
      </div>

{kind === "multi" ? (
        <PilotRotations
          key={`PilotRotations-${rev}`}
          filter={isAdmin ? filter : undefined}
          photosByRecord={isAdmin ? link.byRecord : undefined}
          onLoaded={setRotations}
          onOpenPhoto={openPhoto}
        />
      ) : (
      <section style={{ ...CARD_STYLE, scrollMarginTop: 130 }} aria-label={t("records")}>
        <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>{t("records")}</h3>
        {data.matches.length === 0 ? (
          <p style={{ margin: 0, color: "rgba(255,255,255,0.65)", fontSize: 14 }}>{t("empty_matches")}</p>
        ) : visibleMatches.length === 0 ? (
          <p style={{ margin: 0, color: "rgba(255,255,255,0.65)", fontSize: 14 }}>{t("filter_empty")}</p>
        ) : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
            {[...visibleMatches]
              .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
              .slice(0, filtering ? visibleMatches.length : duoShown)
              .map((m, i, arr) => (
              <Fragment key={m.id}>
              {i === 0 || dayLabel(m.startedAt) !== dayLabel(arr[i - 1].startedAt) ? (
                <li aria-hidden="true" style={{ margin: i === 0 ? "0 0 2px" : "10px 0 2px", fontSize: 12, fontWeight: 600, letterSpacing: 0.5, color: "rgba(255,255,255,0.55)" }}>
                  {dayLabel(m.startedAt)}
                </li>
              ) : null}
              <li id={`rec-${m.id}`} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px", padding: "10px 12px", borderRadius: 14, background: "rgba(255,255,255,0.05)", scrollMarginTop: 130 }}>
                <span
                  style={{
                    minWidth: 56, textAlign: "center", padding: "4px 8px", borderRadius: 999, fontSize: 12, fontWeight: 700,
                    background: m.myScore === m.oppScore ? "rgba(255,255,255,0.12)" : m.myScore > m.oppScore ? "rgba(93,180,0,0.25)" : "rgba(230,70,70,0.22)",
                  }}
                >
                  {m.myScore === m.oppScore ? t("draw") : m.myScore > m.oppScore ? t("won") : t("lost")}
                </span>
                <div style={{ flex: "1 1 120px", minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, whiteSpace: "nowrap" }}>
                    {m.game === "nineBall" ? t("game_nine") : t("game_eight")} · {m.myScore} : {m.oppScore}
                  </div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {m.opponents.length > 0 ? `vs ${m.opponents.join(", ")}` : ""} {m.roomName ? `· ${m.roomName}` : ""}
                  </div>
                  {m.gameSeconds && m.gameSeconds.length > 0 ? (
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", marginTop: 2, fontVariantNumeric: "tabular-nums" }}>
                      {t("game_times")}: {m.gameSeconds.map((sec, i) => `${i + 1}: ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`).join("  ·  ")}
                    </div>
                  ) : null}
                </div>
                <time style={{ fontSize: 12, color: "rgba(255,255,255,0.55)", whiteSpace: "nowrap" }} dateTime={m.startedAt}>{formatDate(m.startedAt)}</time>
                {isAdmin && (link.byRecord.get(m.id)?.length ?? 0) > 0 ? (
                  <div style={{ flex: "1 1 100%" }}>
                    <PilotPhotoStrip photos={link.byRecord.get(m.id) ?? []} onOpen={openPhoto} />
                  </div>
                ) : null}
                <div style={{ flex: "1 1 100%", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
                {m.finished ? (
                  <button type="button" onClick={() => void sharePoster(m)} aria-label={t("poster_share")} style={{ minHeight: 36, padding: "0 12px", borderRadius: 10, fontSize: 12 }}>
                    {t("poster_share")}
                  </button>
                ) : null}
                {matchConfirm?.id === m.id ? (
                  <span style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
                    <span style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", maxWidth: 150, textAlign: "right" }}>
                      {matchConfirm.kind === "void" ? t("void_confirm") : t("hide_confirm")}
                    </span>
                    <span style={{ display: "flex", gap: 6 }}>
                      <button type="button" onClick={() => void matchAction({ action: matchConfirm.kind, id: m.id })} style={{ minHeight: 32, padding: "0 10px", borderRadius: 8, background: "#e64646", color: "#fff", fontSize: 12 }}>{t("delete_yes")}</button>
                      <button type="button" onClick={() => setMatchConfirm(null)} style={{ minHeight: 32, padding: "0 10px", borderRadius: 8, fontSize: 12 }}>{t("delete_no")}</button>
                    </span>
                  </span>
                ) : (
                  <span style={{ display: "flex", gap: 6 }}>
                    <button type="button" onClick={() => setMatchConfirm({ id: m.id, kind: "hide" })} style={{ minHeight: 36, padding: "0 10px", borderRadius: 10, fontSize: 12 }}>{t("hide")}</button>
                    {isAdmin ? (
                      <button type="button" onClick={() => setMatchConfirm({ id: m.id, kind: "void" })} style={{ minHeight: 36, padding: "0 10px", borderRadius: 10, fontSize: 12, color: "#ff8a8a" }}>{t("void")}</button>
                    ) : null}
                  </span>
                )}
                </div>
              </li>
              </Fragment>
            ))}
          </ul>
        )}
        {!filtering && data.matches.length > duoShown ? (
          <button type="button" onClick={() => setDuoShown((n) => n + 10)} style={{ marginTop: 12, width: "100%", minHeight: 44, borderRadius: 12, border: "1px solid rgba(255,255,255,0.16)", background: "rgba(255,255,255,0.06)", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
            {t("show_more")} ({data.matches.length - duoShown})
          </button>
        ) : null}
        {(data.hiddenCount ?? 0) > 0 ? (
          <button type="button" onClick={() => void matchAction({ action: "unhide_all" })} style={{ marginTop: 12, background: "transparent", border: "none", padding: 0, fontSize: 12, color: "rgba(255,255,255,0.6)", textDecoration: "underline", cursor: "pointer" }}>
            {t("restore_hidden", { count: data.hiddenCount ?? 0 })}
          </button>
        ) : null}
      </section>
      )}

      </>
      ) : null}

      {tab === "media" ? (
      <>
      {/* Admin-only for now; opening it to members = AVATAR_ADMIN_ONLY in lib/member/avatar-gate.ts and drop this check. */}
      {isAdmin ? <PilotAvatar /> : null}
      {filterBar}
      <section style={CARD_STYLE} aria-label={t("photos")}>
        <h3 style={{ margin: "0 0 4px", fontSize: 16 }}>{t("photos")}</h3>
        <p style={{ margin: "0 0 12px", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>{t("photos_private")}</p>
        {gallery.length === 0 ? (
          <p style={{ margin: 0, color: "rgba(255,255,255,0.65)", fontSize: 14 }}>{t("empty_photos")}</p>
        ) : visiblePhotos.length === 0 ? (
          <p style={{ margin: 0, color: "rgba(255,255,255,0.65)", fontSize: 14 }}>{t("filter_empty")}</p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10 }}>
            {visiblePhotos.map((p) => {
              const rec = isAdmin ? link.byPhoto.get(p.id) : undefined;
              return (
              <figure
                key={p.id}
                id={`pilot-photo-${p.id}`}
                style={{ margin: 0, position: "relative", borderRadius: 14, overflow: "hidden", background: "#000", outline: focusPhotoId === p.id ? "2px solid #9be24a" : "none", scrollMarginTop: 130 }}
              >
                {rec ? (
                  <button
                    type="button"
                    onClick={() => openRecord(rec.id)}
                    aria-label={t("link_view_record")}
                    style={{ position: "absolute", top: 6, left: 6, zIndex: 1, minHeight: 28, padding: "0 10px", borderRadius: 999, border: `1px solid ${rec.won ? "#9be24a" : "rgba(255,255,255,0.4)"}`, background: "rgba(0,0,0,0.65)", color: rec.won ? "#9be24a" : "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
                  >
                    {rec.kind === "rotation" ? `${t("rotTitle")} ${rec.result}` : `${(([a, b]) => (a === b ? t("draw") : a > b ? t("won") : t("lost")))(rec.result.split(":").map((n) => Number.parseInt(n, 10)))} · ${rec.result}`}
                  </button>
                ) : null}
                {p.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.url} alt={t("photo_alt")} loading="lazy" decoding="async" style={{ display: "block", width: "100%", aspectRatio: "1 / 1", objectFit: "cover" }} />
                ) : null}
                <button type="button" onClick={() => setViewId(p.id)} aria-label={t("viewer_open")} style={{ position: "absolute", inset: 0, width: "100%", background: "transparent", border: "none", cursor: "pointer" }} />
                <figcaption style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 8, display: "flex", justifyContent: "space-between", alignItems: "center", background: "linear-gradient(transparent, rgba(0,0,0,0.7))", fontSize: 11, pointerEvents: "none" }}>
                  <span>{formatDate(p.createdAt)}</span>
                  {p.videoUrl ? <Play size={14} aria-hidden /> : null}
                </figcaption>
              </figure>
              );
            })}
          </div>
        )}
      </section>
      </>
      ) : null}
      {viewing?.url ? (
        <PilotPhotoViewer
          photo={{ id: viewing.id, url: viewing.url, videoUrl: viewing.videoUrl ?? null, date: formatDate(viewing.createdAt) }}
          onClose={() => setViewId(null)}
          onDelete={(id) => void removePhoto(id)}
        />
      ) : null}
    </div>
  );
}
