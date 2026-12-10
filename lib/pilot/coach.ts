import { mimoChat } from '@/lib/ai/mimo'
import { rackStats } from '@/lib/member/pilot-racks'
import type { PilotInsights, PilotMatch, PilotStats } from '@/lib/member/pilot-rpc'

// AI 戰績分析 for the member Space Pilot page: a short written summary plus up to three tips.
// Only anonymous numbers go to the AI provider (no opponent names). If MiMo is not configured,
// is slow, or returns something unusable, a rule-based text is returned with source "rules".

export type CoachInput = {
  stats: PilotStats
  insights: PilotInsights | null
  matches: PilotMatch[]
}

export type CoachResult = {
  summary: string
  tips: string[]
  source: 'mimo' | 'rules'
  generatedAt: string
}

export const MIN_MATCHES_FOR_COACH = 3

export type CoachLocale = 'zh-HK' | 'zh-CN' | 'en'

export function coachLocale(value: string | null | undefined): CoachLocale {
  return value === 'en' || value === 'zh-CN' ? value : 'zh-HK'
}

function clean(v: unknown, max: number): string {
  return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''
}

/** This year's 8-ball racks, or null when there are none to talk about. */
function racksOf(i: CoachInput) {
  const racks = rackStats(i.matches, i.insights?.year ?? new Date().getFullYear())
  return racks.total.won + racks.total.lost > 0 ? racks : null
}

/** Plain facts the AI may use. No names. */
export function coachFacts(i: CoachInput): Record<string, unknown> {
  const finished = i.matches.filter((m) => m.finished)
  const recent = finished.slice(0, 10)
  const recentWins = recent.filter((m) => m.won).length
  const closeLosses = recent.filter((m) => !m.won && Math.abs(m.myScore - m.oppScore) <= 1).length
  const monthly = (i.insights?.monthly ?? []).slice(-6).map((m) => ({ 月份: m.month, 場數: m.matches, 勝率: m.winRate }))
  const racks = racksOf(i)
  return {
    今年中八局數: racks
      ? { 總局數: racks.total.won + racks.total.lost, 勝局: racks.total.won, 負局: racks.total.lost, 局勝率: racks.total.winRate, 只計最近一百場: racks.capped }
      : null,
    近月局勝率: racks?.monthly.slice(-6).map((m) => ({ 月份: m.month, 勝局: m.won, 負局: m.lost, 局勝率: m.winRate })) ?? [],
    總場數: i.stats.matches,
    總勝場: i.stats.wins,
    總勝率: i.stats.winRate,
    最長連勝: i.stats.longestStreak,
    最近場數: recent.length,
    最近勝場: recentWins,
    最近一場結果: recent[0] ? (recent[0].won ? '勝' : '負') : null,
    最近落敗而分差不超過一分: closeLosses,
    近月勝率: monthly,
    最佳月份: i.insights?.recap.bestMonth ?? null,
    最常對手紀錄: i.stats.topOpponent ? { 場數: i.stats.topOpponent.matches, 我方勝場: i.stats.topOpponent.myWins } : null,
  }
}

type RuleText = {
  strong: string
  improve: string
  rest: string
  streak: (n: number) => string
  summary: (stats: PilotStats, recent: number, recentWins: number) => string
  racks: (won: number, lost: number, rate: number) => string
}

const RULES: Record<CoachLocale, RuleText> = {
  'zh-HK': {
    strong: '保持目前節奏，可嘗試挑戰實力較強的對手。',
    improve: '勝率仍有提升空間，建議多練習穩定的基本功與走位。',
    rest: '近期連續落敗，不妨休息片刻、放鬆後再比賽。',
    streak: (n) => `你曾取得 ${n} 連勝，嘗試回想當時的節奏。`,
    summary: (s, recent, wins) => `累計 ${s.matches} 場，勝 ${s.wins} 場，勝率 ${s.winRate}%；最近 ${recent} 場中勝 ${wins} 場。`,
    racks: (won, lost, rate) => `今年中八勝 ${won} 局、負 ${lost} 局，局勝率 ${rate}%。`,
  },
  'zh-CN': {
    strong: '保持目前节奏，可以尝试挑战实力更强的对手。',
    improve: '胜率还有提升空间，建议多练习稳定的基本功与走位。',
    rest: '近期连续落败，不妨休息一下、放松后再比赛。',
    streak: (n) => `你曾取得 ${n} 连胜，试着回想当时的节奏。`,
    summary: (s, recent, wins) => `累计 ${s.matches} 场，胜 ${s.wins} 场，胜率 ${s.winRate}%；最近 ${recent} 场中胜 ${wins} 场。`,
    racks: (won, lost, rate) => `今年中八胜 ${won} 局、负 ${lost} 局，局胜率 ${rate}%。`,
  },
  en: {
    strong: 'Keep your rhythm and try taking on stronger opponents.',
    improve: 'There is room to raise your win rate: practise steady fundamentals and cue ball position.',
    rest: 'You have lost several in a row. Take a short break, then play again.',
    streak: (n) => `You once won ${n} in a row. Think back to how you were playing then.`,
    summary: (s, recent, wins) => `${s.matches} matches, ${s.wins} won (${s.winRate}%). You won ${wins} of your last ${recent}.`,
    racks: (won, lost, rate) => ` This year in 8-ball you won ${won} racks and lost ${lost} (${rate}%).`,
  },
}

export function rulesCoach(i: CoachInput, locale: CoachLocale = 'zh-HK'): Pick<CoachResult, 'summary' | 'tips'> {
  const { stats } = i
  const text = RULES[locale]
  const recent = i.matches.filter((m) => m.finished).slice(0, 5)
  const recentWins = recent.filter((m) => m.won).length
  const tips: string[] = [stats.winRate >= 60 ? text.strong : text.improve]
  if (recent.length >= 3 && recentWins <= 1) tips.push(text.rest)
  if (stats.longestStreak >= 3) tips.push(text.streak(stats.longestStreak))
  const racks = racksOf(i)
  const rackLine = racks ? text.racks(racks.total.won, racks.total.lost, racks.total.winRate) : ''
  return { summary: `${text.summary(stats, recent.length, recentWins)}${rackLine}`, tips: tips.slice(0, 3) }
}

const SYSTEM: Record<CoachLocale, string> = {
  'zh-HK':
    '你是香港自助桌球室 SPACE8 的戰績分析助手。根據提供的統計數字，用繁體中文書面語為球手寫一段戰績總結及最多三項實用建議。' +
    '總結須同時分析場數（比賽勝負）及局數（今年中八勝局與負局）；沒有局數資料時不要提及局數。' +
    '語氣友善、具體、鼓勵為主。只可使用提供的數字，不可虛構對手姓名、比分或球技細節；數據不足時請坦白說明。' +
    '只輸出 JSON：{"summary":"最多 100 字","tips":["每項最多 40 字，最多 3 項"]}',
  'zh-CN':
    '你是香港自助台球室 SPACE8 的战绩分析助手。根据提供的统计数字，用简体中文为球手写一段战绩总结及最多三项实用建议。' +
    '总结须同时分析场数（比赛胜负）及局数（今年中八胜局与负局）；没有局数资料时不要提及局数。' +
    '语气友善、具体、鼓励为主。只可使用提供的数字，不可虚构对手姓名、比分或球技细节；数据不足时请坦白说明。' +
    '只输出 JSON：{"summary":"最多 100 字","tips":["每项最多 40 字，最多 3 项"]}',
  en:
    'You are the match analyst for SPACE8, a self-service pool club in Hong Kong. From the statistics given (the keys are in Chinese), ' +
    'write a short summary and up to three practical tips for the player, in English only. ' +
    'Cover both matches (場數, wins and losses) and racks (局數, this year in 8-ball); do not mention racks if there are none. ' +
    'Be friendly, specific and encouraging. Use only the numbers given and never invent opponent names, scores or technique details. ' +
    'Output JSON only: {"summary":"at most 50 words","tips":["at most 25 words each, 3 items at most"]}',
}

/** Longest summary and tip kept, in characters. English needs more room than Chinese. */
const LIMITS: Record<CoachLocale, { summary: number; tip: number }> = {
  'zh-HK': { summary: 160, tip: 60 },
  'zh-CN': { summary: 160, tip: 60 },
  en: { summary: 400, tip: 180 },
}

export function parseCoachJson(text: string, locale: CoachLocale = 'zh-HK'): { summary: string; tips: string[] } | null {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) return null
  let raw: unknown
  try {
    raw = JSON.parse(text.slice(start, end + 1))
  } catch {
    return null
  }
  if (typeof raw !== 'object' || raw === null) return null
  const o = raw as Record<string, unknown>
  const summary = clean(o.summary, LIMITS[locale].summary)
  if (!summary) return null
  const tips = Array.isArray(o.tips) ? o.tips.map((t) => clean(t, LIMITS[locale].tip)).filter((t) => t !== '').slice(0, 3) : []
  return { summary, tips }
}

export async function buildCoach(input: CoachInput, locale: CoachLocale = 'zh-HK'): Promise<CoachResult> {
  const generatedAt = new Date().toISOString()
  try {
    const out = await mimoChat({
      system: SYSTEM[locale],
      user: JSON.stringify(coachFacts(input)),
      task: 'explain',
      // The model spends part of this budget thinking; with 500 it returned no answer at all.
      maxTokens: 3000,
      timeoutMs: 45_000,
    })
    const parsed = parseCoachJson(out.text, locale)
    if (parsed) return { ...parsed, source: 'mimo', generatedAt }
  } catch (err) {
    console.warn('[pilot/coach] MiMo unavailable, using rules:', err instanceof Error ? err.message : 'unknown')
  }
  return { ...rulesCoach(input, locale), source: 'rules', generatedAt }
}
