import { describe, expect, it } from 'vitest'
import {
  buildRecords,
  hkDay,
  linkPhotos,
  matchesDay,
  matchesQuery,
  recordForPhoto,
  type LinkRecord,
} from './pilot-link'
import type { PilotMatch } from './pilot-rpc'

const duo = (id: string, startedAt: string, won: boolean): PilotMatch => ({
  id, startedAt, roomName: 'Space Infinity', game: 'eightBall', scoring: 'race',
  finished: true, myScore: won ? 2 : 1, oppScore: won ? 1 : 2, won, opponents: ['Ann'],
})

describe('pilot-link', () => {
  it('uses the Hong Kong calendar day', () => {
    expect(hkDay('2026-12-17T16:30:00Z')).toBe('2026-12-18')
    expect(hkDay('bad')).toBe('')
    expect(matchesDay('2026-12-17T12:00:00Z', '2026-12-17')).toBe(true)
    expect(matchesDay('2026-12-17T12:00:00Z', '')).toBe(true)
    expect(matchesDay('2026-12-17T12:00:00Z', '2026-12-16')).toBe(false)
  })

  it('matches text case-insensitively', () => {
    expect(matchesQuery(['Ann', 'Room 1'], 'ann')).toBe(true)
    expect(matchesQuery(['Ann'], 'zzz')).toBe(false)
    expect(matchesQuery(['Ann'], '  ')).toBe(true)
  })

  it('links a photo to the latest record that had started', () => {
    const records = buildRecords(
      [duo('a', '2026-12-17T05:00:00Z', true), duo('b', '2026-12-17T05:40:00Z', false)],
      [],
    )
    expect(recordForPhoto({ id: 'p', createdAt: '2026-12-17T05:20:00Z' }, records)?.id).toBe('a')
    expect(recordForPhoto({ id: 'p', createdAt: '2026-12-17T05:50:00Z' }, records)?.id).toBe('b')
  })

  it('allows a short lead before start and rejects far-away photos', () => {
    const records = buildRecords([duo('a', '2026-12-17T05:00:00Z', true)], [])
    expect(recordForPhoto({ id: 'p', createdAt: '2026-12-17T04:55:00Z' }, records)?.id).toBe('a')
    expect(recordForPhoto({ id: 'p', createdAt: '2026-12-17T04:30:00Z' }, records)).toBeNull()
    expect(recordForPhoto({ id: 'p', createdAt: '2026-12-17T09:00:00Z' }, records)).toBeNull()
  })

  it('groups photos by record', () => {
    const records: LinkRecord[] = buildRecords([duo('a', '2026-12-17T05:00:00Z', true)], [])
    const { byRecord, byPhoto } = linkPhotos(
      [{ id: 'p1', createdAt: '2026-12-17T05:10:00Z' }, { id: 'p2', createdAt: '2026-12-18T05:10:00Z' }],
      records,
    )
    expect(byRecord.get('a')?.map((p) => p.id)).toEqual(['p1'])
    expect(byPhoto.get('p1')?.won).toBe(true)
    expect(byPhoto.has('p2')).toBe(false)
  })
})
