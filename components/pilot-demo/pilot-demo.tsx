'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowRight, Check, Clock, Flag, Pencil, Play, ScanQrCode, Undo2 } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { Logo } from '@/components/brand/Logo'
import type { PilotDemoLabels } from './label-keys'

type Side = 'a' | 'b'
type Screen = 'idle' | 'setup' | 'match' | 'winner'

// The app is laid out on the same 1180 x 820 reference canvas as the iPad build.
const CANVAS = { width: 1180, height: 820 }
// The landing page's iPad, with its screen cut out so the live demo shows through.
const FRAME = { src: '/pilot-intro/ipad-frame.webp', width: 1241, height: 884 }
const SCREEN = { left: 46, top: 46, width: 1151, height: 794 }
// Big monitors may enlarge the iPad a little; more than this softens the frame image.
const MAX_SCALE = 1.35

const SIDE_STYLE: Record<Side, { card: string; lead: string; dot: string; avatar: string }> = {
  a: { card: 'bg-[#230a10]/85', lead: 'border-[#e5484d]', dot: 'bg-[#e5484d]', avatar: 'border-[#e5484d] bg-[#a2566e]' },
  b: { card: 'bg-[#08162b]/85', lead: 'border-[#4477ee]', dot: 'bg-[#4477ee]', avatar: 'border-[#4477ee] bg-[#8f5547]' },
}

const CONFETTI = Array.from({ length: 42 }, (_, i) => ({
  left: (i * 137) % 100,
  delay: (i % 9) * 0.12,
  duration: 2.4 + (i % 5) * 0.35,
  turn: (i % 2 ? 1 : -1) * (180 + ((i * 53) % 360)),
  color: ['#5ab400', '#9b6bff', '#ffffff'][i % 3],
}))

const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2)

// Left edges of the four digit cards on the 1180px screen; the colon sits between the pairs.
const DIGIT_LEFT = [48, 309, 627, 888]
// Liquid glass as the room iPad draws it: a faint fill that brightens downwards and a hairline rim.
const SHEEN = 'linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.085) 55%, rgba(255,255,255,0.12) 100%)'
const RIM =
  'inset 0 0 0 1px rgba(255,255,255,0.09), inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -1.5px 0 rgba(255,255,255,0.16), 0 18px 44px rgba(0,0,0,0.28)'
const GLASS_SURFACE: CSSProperties = {
  background: SHEEN,
  backdropFilter: 'blur(14px) saturate(140%)',
  WebkitBackdropFilter: 'blur(14px) saturate(140%)',
  boxShadow: RIM,
}
const GREEN_GLASS: CSSProperties = { ...GLASS_SURFACE, background: 'rgba(90,140,46,0.96)' }

function FlipClock({ time }: { time: string }) {
  return (
    <>
      <span role="timer" className="sr-only">{time}</span>
      {time.replace(':', '').split('').map((char, i) => (
        <span
          key={i}
          aria-hidden
          className="absolute top-[230px] flex h-[323px] w-[244px] items-center justify-center rounded-[34px] text-[234px] leading-none"
          style={{ ...GLASS_SURFACE, left: DIGIT_LEFT[i] }}
        >
          <span className="absolute left-[9px] right-[9px] top-1/2 h-[3px] bg-black/40" />
          <span className="relative -translate-y-[12px] [text-shadow:0_8px_18px_rgba(0,0,0,0.25)]">{char}</span>
        </span>
      ))}
      {[340, 422].map((top) => (
        <span key={top} aria-hidden className="absolute left-[579px] h-[22px] w-[22px] rounded-full bg-white/10" style={{ top, boxShadow: RIM }} />
      ))}
    </>
  )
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

export function PilotDemo({ labels, rotate }: { labels: PilotDemoLabels; rotate: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState({ scale: 0, rotated: false })
  const [screen, setScreen] = useState<Screen>('idle')
  const [raceTo, setRaceTo] = useState(3)
  const [racks, setRacks] = useState<Side[]>([])
  // Typed names live only until the page is closed.
  const [typed, setTyped] = useState<Record<Side, string>>({ a: '', b: '' })
  const time = useClock()
  // Language switching lives in the room app only; tapping it says so.
  const [notice, setNotice] = useState(false)
  useEffect(() => {
    if (!notice) return
    const id = setTimeout(() => setNotice(false), 2200)
    return () => clearTimeout(id)
  }, [notice])
  const roomOnly = () => setNotice(true)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    let lastWidth = 0
    const update = () => {
      const { clientWidth: w, clientHeight: h } = stage
      // An on-screen keyboard shrinks the height; don't turn the iPad while someone is typing.
      if (w === lastWidth && stage.contains(document.activeElement) && document.activeElement instanceof HTMLInputElement) return
      lastWidth = w
      // On a phone held upright, turn the iPad sideways so the buttons stay tappable.
      const rotated = rotate && w < 640 && h > w
      const scale = rotated
        ? Math.min(w / FRAME.height, h / FRAME.width)
        : Math.min(w / FRAME.width, h / FRAME.height, MAX_SCALE)
      setFit({ scale, rotated })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [rotate])

  const score = (side: Side) => racks.filter((r) => r === side).length
  const defaultName = (side: Side) => (side === 'a' ? labels.player_a : labels.player_b)
  const name = (side: Side) => typed[side].trim() || defaultName(side)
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
        className="absolute left-1/2 top-1/2"
        style={{
          width: FRAME.width,
          height: FRAME.height,
          visibility: fit.scale ? 'visible' : 'hidden',
          transform: `translate(-50%, -50%) rotate(${fit.rotated ? 90 : 0}deg) scale(${fit.scale})`,
        }}
      >
        <div
          className="absolute flex origin-top-left flex-col overflow-hidden p-9"
          style={{
            left: SCREEN.left,
            top: SCREEN.top,
            width: CANVAS.width,
            height: CANVAS.height,
            transform: `scale(${SCREEN.width / CANVAS.width}, ${SCREEN.height / CANVAS.height})`,
            background: AMBIENT,
          }}
        >
          <header className="relative z-[1] flex h-14 shrink-0 items-center justify-between text-xl tracking-widest">
            <span data-cms-key="pilot404.game">
              {screen === 'match' ? `${labels.game} - ${labels.race_to} ${raceTo}` : screen === 'winner' ? labels.game : ''}
            </span>
            <span className={`absolute left-1/2 top-1/2 -translate-x-1/2 ${screen === 'idle' ? 'translate-y-[calc(-50%+54px)]' : '-translate-y-1/2'}`}>
              <Logo variant="full" theme="dark" size={screen === 'idle' ? 73 : 48} />
            </span>
            <span className="flex items-center gap-4">
              {screen !== 'idle' && (
                <span className="flex items-center gap-3 rounded-[22px] border border-[#2c8f3d] bg-[#12652a]/80 px-6 py-3">
                  <Clock size={22} />
                  {time}
                </span>
              )}
              {screen === 'match' && (
                <button type="button" data-cms-key="pilot404.end" onClick={() => setScreen('idle')} className={`${GLASS} flex items-center gap-3 !bg-[#8f5a38] px-6 py-3`}>
                  <Flag size={22} />
                  {labels.end}
                </button>
              )}
            </span>
          </header>

          {screen === 'idle' && (
            <>
              <FlipClock time={time} />
              <button type="button" onClick={roomOnly} style={{ ...GLASS_SURFACE, background: 'rgba(0,40,8,0.55)' }} className="absolute right-[25px] top-[9px] h-9 w-[55px] rounded-full text-[15px]">
                {labels.lang}
              </button>
              <motion.button
                type="button"
                data-cms-key="pilot404.scan"
                onClick={() => setScreen('setup')}
                style={GREEN_GLASS}
                className={`${PRIMARY} !rounded-[24px] absolute left-[296px] top-[646px] flex h-[77px] w-[588px] items-center justify-center gap-4 text-[23px] tracking-[0.12em]`}
                animate={reduceMotion ? undefined : { scale: [1, 1.02, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <span aria-hidden className="flex h-[41px] w-[41px] items-center justify-center rounded-[11px] bg-white/10">
                  <ScanQrCode size={26} />
                </span>
                {labels.scan}
              </motion.button>
              {notice ? (
                <p role="status" data-cms-key="pilot404.room_only" className="absolute left-1/2 top-[158px] -translate-x-1/2 whitespace-nowrap rounded-full bg-black/80 px-7 py-3 text-lg">
                  {labels.room_only}
                </p>
              ) : null}
            </>
          )}

          {screen === 'setup' && (
            <motion.div
              style={GLASS_SURFACE}
              className="m-auto flex w-[760px] flex-col gap-8 rounded-[48px] p-12"
              initial={reduceMotion ? false : { y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              <div className="flex items-center justify-between">
                <h1 data-cms-key="pilot404.new_match" className="text-4xl tracking-wider">{labels.new_match}</h1>
                <button type="button" data-cms-key="pilot404.back" onClick={() => setScreen('idle')} className={`${GLASS} px-8 py-4 text-lg`}>{labels.back}</button>
              </div>
              <div className="grid grid-cols-2 gap-6">
                {(['a', 'b'] as const).map((side) => (
                  <div key={side} className={`flex items-center gap-4 rounded-[28px] border-2 p-5 ${SIDE_STYLE[side].card} ${SIDE_STYLE[side].lead}`}>
                    <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 text-xl ${SIDE_STYLE[side].avatar}`}>{initials(name(side))}</span>
                    <input
                      type="text"
                      value={typed[side]}
                      onChange={(e) => setTyped({ ...typed, [side]: e.target.value })}
                      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                      placeholder={defaultName(side)}
                      aria-label={`${labels.rename} ${defaultName(side)}`}
                      maxLength={10}
                      autoComplete="off"
                      enterKeyHint="done"
                      className="w-full min-w-0 select-text [-webkit-user-select:text] border-b-2 border-white/25 bg-transparent py-2 text-2xl outline-none placeholder:text-white focus:border-white focus:placeholder:text-white/30"
                    />
                    <Pencil aria-hidden size={22} className="shrink-0 text-white/60" />
                  </div>
                ))}
              </div>
              <p data-cms-key="pilot404.rename" className="-mt-4 text-center text-base text-white/60">{labels.rename}</p>
              <div className="flex gap-5">
                {[3, 5].map((n) => (
                  <button key={n} type="button" aria-pressed={raceTo === n} onClick={() => setRaceTo(n)} className={`${GLASS} flex flex-1 items-center justify-center gap-3 py-8 text-2xl ${raceTo === n ? '!bg-[#5aa014]' : ''}`}>
                    {raceTo === n && <Check size={28} />}
                    {labels.race_to} {n}
                  </button>
                ))}
              </div>
              <button type="button" data-cms-key="pilot404.start" onClick={start} style={GREEN_GLASS} className={`${PRIMARY} flex items-center justify-center gap-4 py-8 text-3xl tracking-widest`}>
                <Play size={30} fill="currentColor" />
                {labels.start}
              </button>
            </motion.div>
          )}

          {screen === 'match' && (
            <>
              <div className="relative z-[1] mt-6 grid min-h-0 flex-1 grid-cols-2 gap-24">
                <span aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-4xl text-white/80">VS</span>
                {(['a', 'b'] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => addRack(side)}
                    style={{ boxShadow: RIM }}
                    className={`flex flex-col items-center justify-center rounded-[40px] border-[3px] ${SIDE_STYLE[side].card} ${score(side) > score(side === 'a' ? 'b' : 'a') ? SIDE_STYLE[side].lead : 'border-white/10'} transition-transform duration-150 active:scale-[0.98] focus-visible:outline focus-visible:outline-4 focus-visible:outline-white`}
                  >
                    <span className={`mb-3 flex h-[72px] w-[72px] items-center justify-center rounded-full border-[3px] text-2xl ${SIDE_STYLE[side].avatar}`}>{initials(name(side))}</span>
                    <span className="max-w-full truncate px-4 text-4xl tracking-wider">{name(side)}</span>
                    <motion.span
                      key={score(side)}
                      className="text-[150px] leading-tight"
                      aria-live="polite"
                      initial={reduceMotion ? false : { scale: 1.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                    >
                      {score(side)}
                    </motion.span>
                    <span className="text-base tracking-[0.2em] text-white/70">{labels.racks} / {raceTo}</span>
                    <span data-cms-key="pilot404.win" className="mt-4 w-[380px] rounded-[32px] bg-white/75 py-6 text-4xl text-[#111] shadow-[inset_0_2px_1px_white,inset_0_-8px_16px_rgba(0,0,0,0.12),0_12px_24px_rgba(0,0,0,0.35)]">{labels.win}</span>
                  </button>
                ))}
              </div>
              <div className="relative z-[1] mt-6 flex h-40 shrink-0 gap-6 rounded-[36px] border border-[#b070ff]/25 bg-[#8a2be2]/35 p-5">
                <button type="button" data-cms-key="pilot404.undo" disabled={racks.length === 0} onClick={() => setRacks(racks.slice(0, -1))} className={`${GLASS} flex w-64 items-center justify-center gap-3 !bg-[#9a28d8]/70 text-lg`}>
                  <Undo2 size={24} />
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
            <div className="relative z-[1] flex flex-1 flex-col items-center justify-center gap-3">
              {!reduceMotion && (
                <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                  {CONFETTI.map((c, i) => (
                    <motion.span
                      key={i}
                      className="absolute top-0 h-7 w-3"
                      style={{ left: `${c.left}%`, backgroundColor: c.color }}
                      initial={{ y: -40, rotate: 0 }}
                      animate={{ y: CANVAS.height + 40, rotate: c.turn }}
                      transition={{ duration: c.duration, delay: c.delay, ease: 'linear' }}
                    />
                  ))}
                </div>
              )}
              <span data-cms-key="pilot404.winner" className="text-xl tracking-[0.3em] text-[#5ab400]">{labels.winner}</span>
              <motion.span
                className={`flex h-44 w-44 items-center justify-center rounded-full border-[8px] !border-[#5ab400] text-5xl ${SIDE_STYLE[winner].avatar}`}
                initial={reduceMotion ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 14 }}
              >
                {initials(name(winner))}
              </motion.span>
              <h1 className="text-6xl tracking-wider">{name(winner)}</h1>
              <div className="text-[100px] leading-none">{score(winner)} : {score(loser)}</div>
              <span className="text-2xl text-white/70">{labels.beat} {name(loser)}</span>
              <button type="button" data-cms-key="pilot404.next_match" onClick={start} className={`${PRIMARY} relative mt-5 flex w-[620px] items-center justify-center gap-4 py-7 text-3xl tracking-widest`}>
                <ArrowRight size={34} />
                {labels.next_match}
              </button>
              <button type="button" data-cms-key="pilot404.done" onClick={() => setScreen('idle')} className="relative min-h-11 px-8 py-2 text-lg text-white/70">{labels.done}</button>
            </div>
          )}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={FRAME.src} alt="" aria-hidden draggable={false} className="pointer-events-none absolute inset-0 h-full w-full select-none" />
      </div>
    </div>
  )
}
