'use client'

import { useEffect, useRef, useState } from 'react'
import { Logo } from '@/components/brand/Logo'

export type Pilot404Labels = Record<
  | 'scan' | 'new_match' | 'race_to' | 'start' | 'back' | 'red' | 'blue' | 'win' | 'racks'
  | 'undo' | 'end' | 'match_log' | 'won_rack' | 'winner' | 'beat' | 'next_match' | 'done',
  string
>

type Side = 'a' | 'b'
type Screen = 'idle' | 'setup' | 'match' | 'winner'

// The app is laid out on the same 1180 x 820 reference canvas as the iPad build.
const CANVAS = { width: 1180, height: 820 }
const BEZEL = 24
const FRAME = { width: CANVAS.width + BEZEL * 2, height: CANVAS.height + BEZEL * 2 }

const SIDE_STYLE: Record<Side, { card: string; lead: string; dot: string }> = {
  a: { card: 'bg-[#230a10]/85', lead: 'border-[#e5484d]', dot: 'bg-[#e5484d]' },
  b: { card: 'bg-[#08162b]/85', lead: 'border-[#4477ee]', dot: 'bg-[#4477ee]' },
}

const AMBIENT =
  'radial-gradient(circle at 100% 0%, #005c12 0%, transparent 60%), radial-gradient(circle at 0% 100%, #5c0088 0%, transparent 65%), radial-gradient(circle at 100% 100%, #1a0068 0%, transparent 70%), #000'

const PRIMARY =
  'rounded-[28px] bg-[#5a9a22] text-white transition-transform duration-150 active:scale-[0.98] focus-visible:outline focus-visible:outline-4 focus-visible:outline-white'
const GLASS =
  'rounded-[22px] border border-white/15 bg-white/10 transition-transform duration-150 active:scale-[0.98] disabled:opacity-40 focus-visible:outline focus-visible:outline-4 focus-visible:outline-white'

function useClock(): string {
  const [time, setTime] = useState('--:--')
  useEffect(() => {
    const format = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Hong_Kong',
    })
    const tick = () => setTime(format.format(new Date()))
    tick()
    const id = setInterval(tick, 5000)
    return () => clearInterval(id)
  }, [])
  return time
}

export function Pilot404({ labels }: { labels: Pilot404Labels }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState({ scale: 0, rotated: false })
  const [screen, setScreen] = useState<Screen>('idle')
  const [raceTo, setRaceTo] = useState(3)
  const [racks, setRacks] = useState<Side[]>([])
  const time = useClock()

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const update = () => {
      const { clientWidth: w, clientHeight: h } = stage
      // On a phone held upright, turn the iPad sideways so the buttons stay tappable.
      const rotated = w < 640 && h > w
      const scale = rotated
        ? Math.min(w / FRAME.height, h / FRAME.width)
        : Math.min(w / FRAME.width, h / FRAME.height, 1)
      setFit({ scale, rotated })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  const score = (side: Side) => racks.filter((r) => r === side).length
  const name = (side: Side) => (side === 'a' ? labels.red : labels.blue)
  const winner: Side = score('a') >= score('b') ? 'a' : 'b'
  const loser: Side = winner === 'a' ? 'b' : 'a'

  const start = () => {
    setRacks([])
    setScreen('match')
  }
  const addRack = (side: Side) => {
    if (score(side) >= raceTo) return
    setRacks([...racks, side])
    if (score(side) + 1 === raceTo) setScreen('winner')
  }

  return (
    <div ref={stageRef} className="relative min-h-0 w-full flex-1 [font-family:'Good_Times',sans-serif]">
      <div
        className="absolute left-1/2 top-1/2 rounded-[56px] border-2 border-[#4a4a4e] bg-[#0b0b0c] shadow-[0_30px_80px_rgba(0,0,0,0.7)]"
        style={{
          width: FRAME.width,
          height: FRAME.height,
          padding: BEZEL - 2,
          visibility: fit.scale ? 'visible' : 'hidden',
          transform: `translate(-50%, -50%) rotate(${fit.rotated ? 90 : 0}deg) scale(${fit.scale})`,
        }}
      >
        <span aria-hidden className="absolute left-[8px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-[#1d2430]" />
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[32px] p-9" style={{ background: AMBIENT }}>
          <header className="relative flex h-14 shrink-0 items-center justify-between text-lg tracking-widest">
            <span data-cms-key="pilot404.race_to">
              {screen === 'match' || screen === 'winner' ? `${labels.race_to} ${raceTo}` : ''}
            </span>
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <Logo variant="full" theme="dark" size={48} />
            </span>
            <span className="flex items-center gap-3">
              <span className={`${GLASS} px-5 py-3`}>{time}</span>
              {screen === 'match' && (
                <button type="button" data-cms-key="pilot404.end" onClick={() => setScreen('idle')} className={`${GLASS} bg-[#8a5a30] px-5 py-3`}>
                  {labels.end}
                </button>
              )}
            </span>
          </header>

          {screen === 'idle' && (
            <div className="flex flex-1 flex-col items-center justify-between pb-4 pt-20">
              <div className="text-[210px] leading-none tracking-wide">{time}</div>
              <button type="button" data-cms-key="pilot404.scan" onClick={() => setScreen('setup')} className={`${PRIMARY} px-24 py-9 text-3xl tracking-widest`}>
                {labels.scan}
              </button>
            </div>
          )}

          {screen === 'setup' && (
            <div className="m-auto flex w-[620px] flex-col gap-8 rounded-[44px] border border-white/15 bg-white/10 p-12">
              <h1 data-cms-key="pilot404.new_match" className="text-4xl tracking-wider">{labels.new_match}</h1>
              <div className="flex gap-4">
                {[3, 5].map((n) => (
                  <button key={n} type="button" aria-pressed={raceTo === n} onClick={() => setRaceTo(n)} className={`${GLASS} flex-1 py-8 text-2xl ${raceTo === n ? '!bg-[#5aa014]' : ''}`}>
                    {labels.race_to} {n}
                  </button>
                ))}
              </div>
              <button type="button" data-cms-key="pilot404.start" onClick={start} className={`${PRIMARY} py-8 text-3xl tracking-widest`}>{labels.start}</button>
              <button type="button" data-cms-key="pilot404.back" onClick={() => setScreen('idle')} className="py-2 text-lg text-white/70">{labels.back}</button>
            </div>
          )}

          {screen === 'match' && (
            <>
              <div className="mt-6 grid min-h-0 flex-1 grid-cols-2 gap-10">
                {(['a', 'b'] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => addRack(side)}
                    className={`flex flex-col items-center justify-center rounded-[40px] border-[3px] ${SIDE_STYLE[side].card} ${score(side) > score(side === 'a' ? 'b' : 'a') ? SIDE_STYLE[side].lead : 'border-white/10'} transition-transform duration-150 active:scale-[0.98] focus-visible:outline focus-visible:outline-4 focus-visible:outline-white`}
                  >
                    <span className="text-5xl tracking-wider">{name(side)}</span>
                    <span className="text-[150px] leading-tight" aria-live="polite">{score(side)}</span>
                    <span className="text-base tracking-[0.2em] text-white/70">{labels.racks} / {raceTo}</span>
                    <span data-cms-key="pilot404.win" className="mt-6 w-[300px] rounded-[28px] bg-white/70 py-6 text-4xl text-[#111]">{labels.win}</span>
                  </button>
                ))}
              </div>
              <div className="mt-6 flex h-40 shrink-0 gap-6 rounded-[32px] border border-white/10 bg-white/10 p-5">
                <button type="button" data-cms-key="pilot404.undo" disabled={racks.length === 0} onClick={() => setRacks(racks.slice(0, -1))} className={`${GLASS} w-56 text-lg`}>
                  {labels.undo}
                </button>
                <div className="flex min-w-0 flex-1 flex-col gap-2 overflow-hidden">
                  <span data-cms-key="pilot404.match_log" className="text-sm tracking-widest text-white/60">{labels.match_log}</span>
                  {racks.map((side, i) => ({ side, i })).reverse().slice(0, 2).map(({ side, i }) => (
                    <span key={i} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-2 text-base">
                      <span aria-hidden className={`h-3 w-3 rounded-full ${SIDE_STYLE[side].dot}`} />
                      {name(side)} {labels.won_rack}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {screen === 'winner' && (
            <div className="flex flex-1 flex-col items-center justify-center gap-6">
              <span data-cms-key="pilot404.winner" className="text-xl tracking-[0.3em] text-[#5ab400]">{labels.winner}</span>
              <h1 className="text-7xl tracking-wider">{name(winner)}</h1>
              <div className="text-[130px] leading-none">{score(winner)} : {score(loser)}</div>
              <span className="text-2xl text-white/70">{labels.beat} {name(loser)}</span>
              <button type="button" data-cms-key="pilot404.next_match" onClick={start} className={`${PRIMARY} mt-8 w-[520px] py-8 text-3xl tracking-widest`}>{labels.next_match}</button>
              <button type="button" data-cms-key="pilot404.done" onClick={() => setScreen('idle')} className="py-2 text-lg text-white/70">{labels.done}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
