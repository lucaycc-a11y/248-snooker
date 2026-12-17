// Links Space Pilot photos to score records by time, and filters records by day / keyword.
//
// Photos carry no match id, so a photo belongs to the record whose start time is the latest one
// at or before the photo was taken, as long as it was taken within that record's window.

import { rotationStandings, type PilotMatch, type PilotRotation } from './pilot-rpc'

const HOUR_MS = 3_600_000
const LEAD_MS = 10 * 60_000 // photos taken while the players are setting up
const DUO_WINDOW_MS = 3 * HOUR_MS
const ROTATION_TAIL_MS = 2 * HOUR_MS // after the last rotation match started

export type LinkRecord = {
  id: string
  kind: 'duo' | 'rotation'
  /** Duo only: the match was completed. */
  finished: boolean
  startMs: number
  endMs: number
  /** Duo: the viewer won. Rotation: the viewer finished first. */
  won: boolean
  /** Short result text, e.g. "2 : 1" or "#1". */
  result: string
}

export type PhotoLike = { id: string; createdAt: string }

/** Calendar day (YYYY-MM-DD) in Hong Kong, or '' when the date is invalid. */
export function hkDay(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d)
}

export function buildRecords(matches: PilotMatch[], rotations: PilotRotation[]): LinkRecord[] {
  const out: LinkRecord[] = []
  for (const m of matches) {
    const startMs = Date.parse(m.startedAt)
    if (Number.isNaN(startMs)) continue
    out.push({
      id: m.id,
      kind: 'duo',
      finished: m.finished,
      startMs,
      endMs: startMs + DUO_WINDOW_MS,
      won: m.finished && m.won,
      result: `${m.myScore} : ${m.oppScore}`,
    })
  }
  for (const r of rotations) {
    const startMs = Date.parse(r.startedAt)
    if (Number.isNaN(startMs)) continue
    let lastMs = startMs
    for (const m of r.matches) {
      const t = Date.parse(m.startedAt)
      if (!Number.isNaN(t) && t > lastMs) lastMs = t
    }
    const me = rotationStandings(r).find((row) => row.isMe)
    out.push({
      id: r.id,
      kind: 'rotation',
      finished: true,
      startMs,
      endMs: lastMs + ROTATION_TAIL_MS,
      won: me?.rank === 1,
      result: me ? `#${me.rank}` : '',
    })
  }
  return out
}

/** The record a photo most likely belongs to, or null. */
export function recordForPhoto(photo: PhotoLike, records: LinkRecord[]): LinkRecord | null {
  const t = Date.parse(photo.createdAt)
  if (Number.isNaN(t)) return null
  let best: LinkRecord | null = null
  for (const r of records) {
    if (t < r.startMs - LEAD_MS || t > r.endMs) continue
    // Prefer the latest record that had already started; otherwise the earliest upcoming one.
    if (!best) best = r
    else if (r.startMs <= t && (best.startMs > t || r.startMs > best.startMs)) best = r
    else if (r.startMs > t && best.startMs > t && r.startMs < best.startMs) best = r
  }
  return best
}

export function linkPhotos<P extends PhotoLike>(
  photos: P[],
  records: LinkRecord[],
): { byRecord: Map<string, P[]>; byPhoto: Map<string, LinkRecord> } {
  const byRecord = new Map<string, P[]>()
  const byPhoto = new Map<string, LinkRecord>()
  for (const p of photos) {
    const rec = recordForPhoto(p, records)
    if (!rec) continue
    byPhoto.set(p.id, rec)
    const list = byRecord.get(rec.id)
    if (list) list.push(p)
    else byRecord.set(rec.id, [p])
  }
  return { byRecord, byPhoto }
}

export type RecordFilter = { day: string; query: string }

export function filterActive(f: RecordFilter): boolean {
  return f.day !== '' || f.query.trim() !== ''
}

export function matchesDay(iso: string, day: string): boolean {
  return day === '' || hkDay(iso) === day
}

/** Case-insensitive substring match over any of the given texts; an empty query matches all. */
export function matchesQuery(texts: string[], query: string): boolean {
  const q = query.trim().toLowerCase()
  if (q === '') return true
  return texts.some((t) => t.toLowerCase().includes(q))
}

export function rotationTexts(r: PilotRotation): string[] {
  const names: string[] = [r.roomName]
  for (const m of r.matches) for (const p of m.players) names.push(p.name)
  return names
}
