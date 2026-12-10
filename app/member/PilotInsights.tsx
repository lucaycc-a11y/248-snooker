"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { PilotInsights as Insights } from "@/lib/member/pilot-rpc";
import { pilotCached, pilotFetch } from "@/lib/member/pilot-fetch";
import type { RackStats } from "@/lib/member/pilot-racks";

const FONT_STYLE: React.CSSProperties = { fontFamily: "'Good Times', 'Noto Sans TC', system-ui, sans-serif" };
const CARD_STYLE: React.CSSProperties = {
  ...FONT_STYLE,
  borderRadius: 20,
  padding: 20,
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.10)",
};

const MATCH_COLOR = "#9be24a";
const RACK_COLOR = "#7cc4ff";

type InsightsWithRacks = Insights & { racks?: RackStats | null };

function isInsights(v: unknown): v is InsightsWithRacks {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return o.enabled === true && Array.isArray(o.rivals) && Array.isArray(o.monthly) && typeof o.recap === "object";
}

type MonthRate = { month: number; winRate: number };

/** Win-rate lines over the 12 months of the year: matches (solid) and 8-ball racks (dashed). */
function ProgressChart({ data, racks, label }: { data: MonthRate[]; racks: MonthRate[]; label: string }) {
  const W = 320;
  const H = 120;
  const pad = 14;
  const points = (rows: MonthRate[]) =>
    rows
      .filter((r) => r.month >= 1 && r.month <= 12)
      .map((r) => ({ x: pad + ((r.month - 1) / 11) * (W - pad * 2), y: pad + (1 - r.winRate / 100) * (H - pad * 2), rate: r.winRate, month: r.month }));
  const line = (rows: ReturnType<typeof points>) => rows.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const matchPts = points(data);
  const rackPts = points(racks);
  // The two numbers of a month go on opposite sides so they never sit on top of each other.
  const above = (month: number, rate: number) => rate >= (racks.find((r) => r.month === month)?.winRate ?? -1);
  return (
    <svg viewBox={`0 0 ${W} ${H + 18}`} role="img" aria-label={label} style={{ width: "100%", height: "auto" }}>
      <line x1={pad} x2={W - pad} y1={H / 2} y2={H / 2} stroke="rgba(255,255,255,0.12)" strokeDasharray="3 4" />
      {rackPts.length > 1 ? <path d={line(rackPts)} fill="none" stroke={RACK_COLOR} strokeWidth={2} strokeDasharray="5 4" strokeLinecap="round" /> : null}
      {matchPts.length > 1 ? <path d={line(matchPts)} fill="none" stroke={MATCH_COLOR} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" /> : null}
      {rackPts.map((p) => {
        const matchOnTop = above(p.month, data.find((m) => m.month === p.month)?.winRate ?? 101);
        return (
          <g key={`r${p.month}`}>
            <circle cx={p.x} cy={p.y} r={3} fill={RACK_COLOR} />
            <text x={p.x} y={matchOnTop ? p.y + 14 : p.y - 9} textAnchor="middle" fontSize={9} fill={RACK_COLOR}>{p.rate}%</text>
          </g>
        );
      })}
      {matchPts.map((p) => (
        <g key={p.month}>
          <circle cx={p.x} cy={p.y} r={4} fill={MATCH_COLOR} />
          <text x={p.x} y={above(p.month, p.rate) ? p.y - 9 : p.y + 14} textAnchor="middle" fontSize={9} fill={MATCH_COLOR}>{p.rate}%</text>
        </g>
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <text key={i} x={pad + (i / 11) * (W - pad * 2)} y={H + 12} textAnchor="middle" fontSize={9} fill="rgba(255,255,255,0.5)">{i + 1}</text>
      ))}
    </svg>
  );
}

/** Rivals (head-to-head records), monthly progress and yearly recap. */
export default function PilotInsights() {
  const t = useTranslations("memberPilot");
  const [data, setData] = useState<InsightsWithRacks | null>(null);

  useEffect(() => {
    let alive = true;
    const cached = pilotCached("/api/member/pilot/insights");
    if (isInsights(cached)) setData(cached);
    void (async () => {
      try {
        const json = await pilotFetch("/api/member/pilot/insights");
        if (alive && isInsights(json)) setData(json);
      } catch {
        /* insights are optional */
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (!data) return null;
  const { recap } = data;
  const racks = data.racks && data.racks.total.won + data.racks.total.lost > 0 ? data.racks : null;
  const rate = recap.matches > 0 ? Math.round((recap.wins / recap.matches) * 100) : 0;

  return (
    <>
      <section style={CARD_STYLE} aria-label={t("progress_title", { year: data.year })}>
        <h3 style={{ margin: "0 0 4px", fontSize: 16 }}>{t("progress_title", { year: data.year })}</h3>
        <p style={{ margin: "0 0 10px", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>
          {t("recap_line", { matches: recap.matches, wins: recap.wins, rate })}
          {recap.bestMonth ? ` ${t("recap_best", { month: recap.bestMonth })}` : ""}
          {recap.busiestMonth ? ` ${t("recap_busiest", { month: recap.busiestMonth })}` : ""}
        </p>
        {racks ? (
          <>
            <p data-cms-key="memberPilot.racks_line" style={{ margin: "0 0 6px", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>
              {t("racks_line", { total: racks.total.won + racks.total.lost, wins: racks.total.won, rate: racks.total.winRate })}
              {racks.capped ? ` ${t("racks_capped")}` : ""}
            </p>
            <div style={{ display: "flex", gap: 14, fontSize: 11, marginBottom: 6 }}>
              <span data-cms-key="memberPilot.legend_matches" style={{ color: MATCH_COLOR }}>● {t("legend_matches")}</span>
              <span data-cms-key="memberPilot.legend_racks" style={{ color: RACK_COLOR }}>┅ {t("legend_racks")}</span>
            </div>
          </>
        ) : null}
        {data.monthly.length === 0 ? (
          <p style={{ margin: 0, fontSize: 14, color: "rgba(255,255,255,0.65)" }}>{t("progress_empty")}</p>
        ) : (
          <ProgressChart data={data.monthly} racks={racks?.monthly ?? []} label={t("progress_chart_label")} />
        )}
      </section>

      <section style={CARD_STYLE} aria-label={t("rivals_title")}>
        <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>{t("rivals_title")}</h3>
        {data.rivals.length === 0 ? (
          <p style={{ margin: 0, fontSize: 14, color: "rgba(255,255,255,0.65)" }}>{t("rivals_empty")}</p>
        ) : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
            {data.rivals.map((r) => {
              const total = Math.max(1, r.myWins + r.theirWins);
              return (
                <li key={r.name} style={{ padding: "10px 12px", borderRadius: 14, background: "rgba(255,255,255,0.05)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 600 }}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.name}</span>
                    <span>{r.myWins} : {r.theirWins}</span>
                  </div>
                  <div style={{ marginTop: 8, height: 6, borderRadius: 3, background: "rgba(230,70,70,0.45)", overflow: "hidden" }}>
                    <div style={{ width: `${(r.myWins / total) * 100}%`, height: "100%", background: "#9be24a" }} />
                  </div>
                  <div style={{ marginTop: 6, fontSize: 11, color: "rgba(255,255,255,0.55)" }}>{t("rival_matches", { matches: r.matches })}</div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
