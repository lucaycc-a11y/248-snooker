import { describe, expect, it } from 'vitest'
import { rackStats } from './pilot-racks'
import type { PilotMatch } from './pilot-rpc'

const match = (over: Partial<PilotMatch>): PilotMatch => ({
  id: 'x', startedAt: '2026-11-10T12:00:00Z', roomName: '', game: 'eightBall', scoring: '', finished: true,
  myScore: 3, oppScore: 1, won: true, opponents: [], ...over,
})

describe('rackStats', () => {
  it('adds up 8-ball racks by Hong Kong month and skips 9-ball and unfinished matches', () => {
    const stats = rackStats(
      [
        // 30 Nov 17:00 UTC is already 1 December in Hong Kong.
        match({ startedAt: '2026-11-30T17:00:00Z', myScore: 1, oppScore: 3 }),
        match({}),
        match({ game: 'nineBall', myScore: 40, oppScore: 12 }),
        match({ finished: false }),
        match({ startedAt: '2025-12-01T12:00:00Z' }),
      ],
      2026,
    )
    expect(stats.total).toEqual({ won: 4, lost: 4, winRate: 50 })
    expect(stats.monthly).toEqual([
      { month: 11, won: 3, lost: 1, winRate: 75 },
      { month: 12, won: 1, lost: 3, winRate: 25 },
    ])
    expect(stats.capped).toBe(false)
  })

  it('says when the 100-match limit may have cut off part of the year', () => {
    const many = Array.from({ length: 100 }, () => match({}))
    expect(rackStats(many, 2026).capped).toBe(true)
  })
})
