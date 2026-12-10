import type { PilotMatch } from './pilot-rpc'

// 局數 (racks). Only 8-ball counts: there a side's score is the racks it won, while 9-ball scores are points.

/** `pilot_my_matches` never returns more than this many rows. */
export const MATCH_LIMIT = 100

export type RackCount = { won: number; lost: number; winRate: number }

export type RackStats = {
  total: RackCount
  monthly: (RackCount & { month: number })[]
  /** True when older matches of the year may be missing because of MATCH_LIMIT. */
  capped: boolean
}

const HK_DATE = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit' })

function count(won: number, lost: number): RackCount {
  return { won, lost, winRate: won + lost > 0 ? Math.round((won / (won + lost)) * 100) : 0 }
}

/** Racks won and lost in one Hong Kong calendar year, from the member's matches (newest first). */
export function rackStats(matches: PilotMatch[], year: number): RackStats {
  const months = new Map<number, { won: number; lost: number }>()
  let oldestYear = year + 1
  for (const m of matches) {
    const date = new Date(m.startedAt)
    if (Number.isNaN(date.getTime())) continue
    const [y, month] = HK_DATE.format(date).split('-').map(Number)
    oldestYear = Math.min(oldestYear, y)
    if (y !== year || !m.finished || m.game === 'nineBall') continue
    const row = months.get(month) ?? { won: 0, lost: 0 }
    row.won += m.myScore
    row.lost += m.oppScore
    months.set(month, row)
  }
  const monthly = [...months.entries()].sort((a, b) => a[0] - b[0]).map(([month, r]) => ({ month, ...count(r.won, r.lost) }))
  return {
    total: count(
      monthly.reduce((n, m) => n + m.won, 0),
      monthly.reduce((n, m) => n + m.lost, 0),
    ),
    monthly,
    capped: matches.length >= MATCH_LIMIT && oldestYear >= year,
  }
}
