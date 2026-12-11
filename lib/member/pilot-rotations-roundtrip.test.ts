import { describe, expect, it } from 'vitest'
import { parseRotations } from './pilot-rpc'

const raw = {
  enabled: true,
  rotations: [{ id: 'r1', style: 'winnerStays', started_at: '2026-12-10T10:00:00Z', room_name: 'A', matches: [
    { id: 'm1', seq: 1, started_at: '2026-12-10T10:00:00Z', score_a: 3, score_b: 1, players: [
      { side: 0, name: 'ALEX', user_id: 'u1', is_me: true, score: 3, is_winner: true },
      { side: 1, name: 'BEN', user_id: null, is_me: false, score: 1, is_winner: false },
    ] },
  ] }],
}

describe('rotation records', () => {
  // The API parses the database rows, and the page parses the API answer again.
  it('keeps scores and winners after being parsed twice', () => {
    const once = parseRotations(raw)
    expect(parseRotations(JSON.parse(JSON.stringify(once)))).toEqual(once)
  })
})
