'use client'

import { useEffect, useState } from 'react'
import type { AdminBookingRow as Booking } from '@/lib/data/getAdminBookings'
import WeatherBookingActions from './WeatherBookingActions'
import BookingCancelAction from './BookingCancelAction'

type Period = { start: string; end: string; days: string }
const hkDate = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Hong_Kong' }).format(new Date())
const shift = (day: string, offset: number) => new Date(Date.parse(day) + offset * 86400000).toISOString().slice(0, 10)
const minutes = (value: string | null) => value ? Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5)) : NaN
const label = (hour: number) => String(hour).padStart(2, '0') + ':00'
const end = (b: Booking) => minutes(b.endTime) === 0 ? 1440 : minutes(b.endTime)
const identity = (b: Booking) => b.humanCode || b.bookingReference || b.id.slice(0, 8)

export default function ChangeCalendar({ periods, rooms }: { periods: Period[]; rooms: string[] }) {
  const [day, setDay] = useState(hkDate)
  const [selected, select] = useState<Booking | null>(null)
  const [target, setTarget] = useState<{ date: string; hour: number; room: number } | null>(null)
  const [rows, setRows] = useState<Booking[]>([])
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState('')
  const [refresh, reload] = useState(0)
  const [verifiedId, setVerifiedId] = useState('')
  const [selectionError, setSelectionError] = useState('')
  const [term, setTerm] = useState('')
  const [results, setResults] = useState<Booking[]>([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [now, setNow] = useState<number>(() => Date.now())
  const clear = () => { select(null); setTarget(null) }
  const finish = () => { clear(); setTerm(''); setLoaded(''); reload(v => v + 1) }
  const navigate = (date: string) => {
    if (!date || date < hkDate()) return
    setDay(date)
    setTarget(null)
  }
  const pick = (b: Booking) => {
    if (!b.date || b.date < hkDate()) return
    navigate(b.date)
    setSelectionError('')
    setVerifiedId('')
    select({ ...b })
    setTerm('')
  }

  useEffect(() => {
    const timer = setInterval(() => { setNow(Date.now()); reload(v => v + 1) }, 30000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    const abort = new AbortController()
    async function read() {
      const items: Booking[] = []
      let page = 1
      while (true) {
        const res = await fetch('/api/admin/bookings?dateFrom=' + day + '&dateTo=' + day + '&page=' + page, { signal: abort.signal, cache: 'no-store' })
        const data = await res.json()
        if (!res.ok || data.error || !Array.isArray(data.bookings)) throw Error()
        items.push(...data.bookings)
        if (items.length >= data.total) break
        if (!data.bookings.length || ++page > 100) throw Error()
      }
      if (abort.signal.aborted) return
      setRows(items.filter(b => !['cancelled','admin_cancelled','refunded','payment_failed','expired'].includes(b.status)))
      setLoaded(day)
      setError('')
    }
    void read().catch(() => {
      if (!abort.signal.aborted) { setLoaded(''); setError('未能載入時間表，請重新整理。') }
    })
    return () => abort.abort()
  }, [day, refresh])
  useEffect(() => {
    const abort = new AbortController()
    setResults([])
    setSearchError('')
    setSearching(!!term.trim())
    if (!term.trim()) return
    const timer = setTimeout(async () => {
      try {
        const query = new URLSearchParams({ search: term.trim(), dateFrom: hkDate(), status: 'confirmed' })
        const res = await fetch('/api/admin/bookings?' + query, { signal: abort.signal, cache: 'no-store' })
        const data = await res.json()
        if (!res.ok || data.error || !Array.isArray(data.bookings)) throw Error()
        if (!abort.signal.aborted) setResults(data.bookings)
      } catch {
        if (!abort.signal.aborted) setSearchError('搜尋失敗，請稍後重試。')
      } finally { if (!abort.signal.aborted) setSearching(false) }
    }, 300)
    return () => { clearTimeout(timer); abort.abort() }
  }, [term])

  // Re-check the original booking independently, even after moving to another date.
  useEffect(() => {
    if (!selected) return
    const abort = new AbortController()
    async function check(original: Booking) {
      try {
        const response = await fetch('/api/admin/bookings?id=' + encodeURIComponent(original.id), {
          signal: abort.signal, cache: 'no-store',
        })
        const data = await response.json()
        if (!response.ok || data.error || !Array.isArray(data.bookings)) throw Error()
        if (abort.signal.aborted) return
        const current = (data.bookings as Booking[]).find(item => item.id === original.id)
        if (!current || current.status !== 'confirmed' || current.isTest ||
            current.date !== original.date || current.startTime !== original.startTime ||
            current.endTime !== original.endTime || current.tableNumber !== original.tableNumber ||
            current.price !== original.price) {
          setVerifiedId('')
          setTarget(null)
          setSelectionError('原預約已變更，請重新選擇預約。')
          return
        }
        setSelectionError('')
        setVerifiedId(current.id)
      } catch {
        if (!abort.signal.aborted) {
          setVerifiedId('')
          setSelectionError('暫時無法核實原預約，請重新整理。')
        }
      }
    }
    void check(selected)
    return () => abort.abort()
  }, [selected, refresh])

  const weekend = [0,6].includes(new Date(day).getUTCDay())
  const hours = Array.from({ length: 24 }, (_, h) => h).filter(h => periods.some(p =>
    (p.days === 'all' || p.days === (weekend ? 'weekend' : 'weekday')) &&
    h * 60 >= minutes(p.start) && h * 60 < (minutes(p.end) || 1440)))
  const duration = selected ? (end(selected) - minutes(selected.startTime)) / 60 : 0
  const future = (h: number) => Date.parse(day + 'T' + label(h) + ':00+08:00') > now
  const available = (room: number, h: number) => loaded === day && !!selected && verifiedId === selected.id && Number.isInteger(duration) &&
    duration > 0 && minutes(selected.startTime) % 60 === 0 && future(h) &&
    Date.parse(selected.date + 'T' + selected.startTime?.slice(0, 5) + ':00+08:00') > now &&
    Array.from({ length: duration }, (_, i) => h + i).every(x => hours.includes(x)) &&
    !rows.some(b => b.tableNumber === room && (minutes(b.startTime) < (h + duration) * 60 && end(b) > h * 60))
  const valid = target && target.date === day && available(target.room, target.hour) ? target : null
  return <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]" data-cms-key="admin.booking.change_calendar">
    <section className="admin-card cs-pad cs-stack">
      <div className="cs-row flex-wrap">
        <button className="ad-btn" aria-label="前一天" disabled={day <= hkDate()} onClick={() => navigate(shift(day,-1))}>‹</button>
        <input className="ad-input" style={{ width: 'auto' }} type="date" aria-label="預約日期" min={hkDate()} value={day} onChange={e => navigate(e.target.value)} />
        <button className="ad-btn" aria-label="後一天" onClick={() => navigate(shift(day,1))}>›</button>
        <button className="ad-btn" onClick={() => navigate(hkDate())}>今日</button>
        <button className="ad-btn" onClick={() => reload(v => v + 1)}>重新整理</button>
      </div>
      <input className="ad-input" type="search" value={term} onChange={e => setTerm(e.target.value)} placeholder="搜尋預約編號、電話或會員編號" aria-label="搜尋已確認預約" />
      {term.trim() && <div className="cs-stack">{searchError || (searching ? '搜尋中…' : !results.length ? '找不到符合條件的已確認預約。' : results.map(b =>
        <button key={b.id} className="ad-btn" onClick={() => pick(b)}>{identity(b)} · {b.date} {b.startTime?.slice(0,5)}</button>))}</div>}
      <p role="status" className="ad-muted">{error || (loaded !== day ? '正在載入時間表…' : selected ? '請選擇新時段。確認時會再次核實供應。' : '請選擇已確認的預約。')}</p>
      {loaded === day && <div style={{ maxHeight: '64dvh', overflowY: 'auto' }}>
        <table className="w-full table-fixed text-sm">
          <thead><tr><th className="w-14">時間</th>{rooms.map(name => <th key={name}>{name}</th>)}</tr></thead>
          <tbody>{hours.map(h => <tr key={h}><th className="font-normal tabular-nums">{label(h)}</th>
            {rooms.map((name,i) => {
              const room = i + 1
              const b = rows.find(x => x.tableNumber === room && minutes(x.startTime) < (h+1)*60 && end(x) > h*60)
              const active = b ? selected?.id === b.id : valid?.room === room && valid.hour === h
              const canPick = b ? b.status === 'confirmed' : available(room,h)
              return <td className="p-1" key={room}>
                <button className="w-full rounded-xl px-1 py-3 break-words disabled:opacity-60" disabled={!canPick}
                  aria-pressed={active} aria-label={name + ' ' + label(h) + ' ' + (b ? identity(b) : '選擇時段')}
                  style={{ background: active ? '#17603b' : b ? 'var(--admin-glass-bg)' : canPick ? '#e4f1ea' : 'transparent', color: active ? 'white' : canPick && !b ? '#17603b' : 'inherit' }}
                  onClick={() => {
                    if (b) { pick(b); if (window.innerWidth < 1024) document.getElementById('change-panel')?.scrollIntoView({ block: 'start' }) }
                    else {
                      setTarget({ date: day, room, hour: h })
                      if (window.innerWidth < 1024) document.getElementById('change-panel')?.scrollIntoView({ block: 'start' })
                    }
                  }}>{b ? b.status === 'confirmed' ? identity(b) : '已佔用' : active ? '新時段' : canPick ? '選擇' : '—'}</button>
              </td>
            })}
          </tr>)}</tbody>
        </table>
      </div>}
    </section>
    <section id="change-panel" className="admin-card cs-pad cs-stack self-start">
      {!selected ? <h2>選擇預約</h2> : <>
        <div className="cs-row cs-between"><b>{identity(selected)}</b><button className="ad-btn" onClick={clear}>重新選擇</button></div>
        <p>原預約 · {selected.date} · {rooms[selected.tableNumber-1]} · {selected.startTime?.slice(0,5)}–{selected.endTime?.slice(0,5)}</p>
        {!target && <p className="ad-muted">請在時間表選擇新時段，或在下方取消預約。</p>}
        <strong>HK${selected.price}</strong>
        {valid && <p>新時段 · {day} · {rooms[valid.room-1]} · {label(valid.hour)}–{label(valid.hour+duration)}</p>}
        {target && !valid && <p role="alert">此時段已無法選取，請重新核對時間表。</p>}
        {verifiedId !== selected.id ? <p role="status">{selectionError || '正在核實原預約…'}</p> : <>
        <WeatherBookingActions booking={selected} key={selected.id + JSON.stringify(valid)} initialSlot={valid} onRefresh={finish} />
        <details><summary className="cursor-pointer">取消預約（不退款）</summary><BookingCancelAction bookingId={selected.id} onCompleted={finish} /></details>
        </>}
      </>}
    </section>
  </div>
}
