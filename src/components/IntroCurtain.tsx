import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, LoaderCircle, Volume2, VolumeX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import ClayAvatar from './ClayAvatar'
import { person } from '@/data/site'
import { useMedia } from '@/lib/useMedia'

const beats = [900, 1820, 2750]
const dockAt = 5000
const settle = [0.22, 1, 0.36, 1] as const
const pullBack = [0.45, 0, 0.18, 1] as const
const hobbies = [
  { label: 'Vibe Coder', position: 'left top' },
  { label: 'Photographer', position: 'right top' },
  { label: 'Gamer', position: 'left bottom' },
  { label: 'Traveller', position: 'right bottom' },
]

// What the progress line says while the intro plays, timed to the beats above.
const STEPS: [number, string][] = [
  [0, 'Setting up the canvas'],
  [beats[0], 'Designing the screens'],
  [beats[1], 'Running the checks'],
  [beats[2], 'Adding the little things'],
]

/** The intro shown as a build in progress: a step label, a percentage and a bar that reach "Ready" at the hand-off. */
function IntroProgress({ docked }: { docked: boolean }) {
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    const start = performance.now()
    let frame = 0
    const tick = () => {
      const ms = Math.min(dockAt, performance.now() - start)
      setElapsed(ms)
      if (ms < dockAt) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  const t = elapsed / dockAt
  // Quick start, steady finish: reads as real work rather than a timer.
  const pct = Math.round((1 - (1 - t) ** 1.7) * 100)
  const done = pct >= 100
  const label = done ? 'Ready' : [...STEPS].reverse().find(([at]) => elapsed >= at)![1]

  return (
    <motion.div
      className="absolute inset-x-0 top-[calc(0.75rem+env(safe-area-inset-top))] z-20 mx-auto w-[min(22rem,calc(100%-2.5rem))] lg:top-auto lg:bottom-[calc(1.25rem+env(safe-area-inset-bottom))]"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: docked ? 0 : 1, y: docked ? 6 : 0 }}
      transition={{ delay: docked ? 0 : 0.4, duration: 0.4, ease: settle }}
    >
      <div
        role="progressbar"
        aria-label="Loading the portfolio"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={`${label}, ${pct}%`}
        className="rounded-full border border-white/10 bg-[#1c1d24]/90 px-4 py-2 backdrop-blur lg:rounded-2xl lg:py-3"
      >
        <div className="flex items-center justify-between gap-3 text-[12px]">
          <span className="flex min-w-0 items-center gap-2 font-medium text-white/85">
            {done ? (
              <span className="grid size-4 place-items-center rounded-full bg-[#a99af5] text-[#14151a]"><Check size={11} strokeWidth={2} aria-hidden="true" /></span>
            ) : (
              <LoaderCircle size={15} strokeWidth={2} className="shrink-0 animate-spin text-[#a99af5] motion-reduce:animate-none" aria-hidden="true" />
            )}
            <span className="truncate">{label}{done ? '' : '…'}</span>
          </span>
          <span className="font-semibold text-white tabular-nums">{pct}%</span>
        </div>
        <div className="mt-1.5 h-[3px] overflow-hidden rounded-full bg-white/10 lg:mt-2.5 lg:h-1">
          <div className="h-full origin-left rounded-full bg-gradient-to-r from-[#a99af5] to-white" style={{ transform: `scaleX(${pct / 100})` }} />
        </div>
      </div>
    </motion.div>
  )
}

type Props = { docked: boolean; onDock: () => void; onDone: () => void }
type Flight = { x: number; y: number; scale: number }

function DesignSample({ finished }: { finished: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-white/15 bg-[#22232b] text-left text-xs lg:rounded-2xl">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5">
        <p className="font-semibold text-white">Loan review</p>
        <p className="text-[10px] text-white/65">Illustrative</p>
      </div>
      <div className="grid grid-cols-2 gap-2 px-3 py-2.5 lg:grid-cols-1 lg:gap-3">
        {['Income evidence', 'Risk checks'].map((label, index) => (
          <div key={label} className={`flex items-center gap-1.5 rounded-md border px-2 py-1.5 ${finished ? 'border-white/10 bg-white/5 text-white' : 'border-dashed border-white/25 text-white/65'}`}>
            <motion.span
              className="grid size-4 shrink-0 place-items-center rounded-full bg-[#a99af5] text-[#14151a]"
              initial={false}
              animate={{ scale: finished ? 1 : 0.92, opacity: finished ? 1 : 0 }}
              transition={{ delay: finished ? index * 0.09 : 0, duration: 0.26, ease: settle }}
            >
              <Check size={11} strokeWidth={1.75} aria-hidden="true" />
            </motion.span>
            {label}
          </div>
        ))}
        <motion.div
          className="col-span-2 grid min-h-6 place-items-center rounded-md bg-[#d6ceff] py-1 text-[11px] font-semibold text-[#24203b] lg:col-span-1"
          initial={false}
          animate={{ clipPath: finished ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)', opacity: finished ? 1 : 0 }}
          transition={{ duration: 0.32, ease: settle, delay: finished ? 0.12 : 0 }}
        >
          Ready for review
        </motion.div>
      </div>
    </div>
  )
}

export default function IntroCurtain({ docked, onDock, onDone }: Props) {
  const portrait = useRef<HTMLDivElement>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const sound = useRef<HTMLButtonElement>(null)
  const skip = useRef<HTMLButtonElement>(null)
  const callbacks = useRef({ onDock, onDone })
  callbacks.current = { onDock, onDone }
  const [flight, setFlight] = useState<Flight | null>(null)
  const [beat, setBeat] = useState(0)
  const [soundOn, setSoundOn] = useState(false)
  const wide = useMedia('(min-width: 1024px)')
  const showDesign = !docked && beat >= 1 && (wide || beat < 3)
  const showHobbies = !docked && beat >= 3

  async function toggleSound() {
    const track = audio.current
    if (!track) return
    if (!track.paused) {
      track.pause()
      return
    }
    try {
      track.volume = 0.5
      await track.play()
    } catch {
      setSoundOn(false)
    }
  }

  useEffect(() => {
    const root = document.documentElement
    const introTrack = audio.current
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    skip.current?.focus({ preventScroll: true })
    const sceneTimers = beats.map((time, index) => window.setTimeout(() => setBeat(index + 1), time))

    const timer = window.setTimeout(() => {
      const from = portrait.current?.getBoundingClientRect()
      const to = document.getElementById('hero-portrait')?.getBoundingClientRect()
      if (from?.width && to?.width && to.bottom > 0 && to.top < innerHeight) {
        setFlight({
          x: to.left + to.width / 2 - (from.left + from.width / 2),
          y: to.top + to.height / 2 - (from.top + from.height / 2),
          scale: to.width / from.width,
        })
      }
      callbacks.current.onDock()
    }, dockAt)

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') callbacks.current.onDone()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      sceneTimers.forEach(sceneTimer => window.clearTimeout(sceneTimer))
      window.removeEventListener('keydown', onKey)
      root.style.overflow = previousOverflow
      introTrack?.pause()
    }
  }, [])

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio introduction"
      className="fixed inset-0 z-[60] grid place-items-center overflow-hidden bg-[#14151a] px-5 pt-16 pb-24 text-white lg:pt-0 lg:pb-14"
      onKeyDown={event => {
        if (event.key !== 'Tab') return
        event.preventDefault()
        if (document.activeElement === skip.current) sound.current?.focus()
        else skip.current?.focus()
      }}
      initial={false}
      animate={{ opacity: docked ? 0 : 1 }}
      transition={{ delay: docked ? 0.68 : 0, duration: 0.27, ease: settle }}
      onAnimationComplete={() => { if (docked) onDone() }}
    >
      <audio
        ref={audio}
        src="/assets/intro-synth.m4a"
        preload="none"
        onPlaying={() => setSoundOn(true)}
        onPause={() => setSoundOn(false)}
        onEnded={() => setSoundOn(false)}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-canvas"
        initial={false}
        animate={{ opacity: docked ? 1 : 0 }}
        transition={{ delay: docked ? 0.34 : 0, duration: 0.35, ease: settle }}
      />

      <div className="relative flex w-full max-w-[82rem] flex-col items-center text-center">
        <motion.div
          ref={portrait}
          className="relative z-10 w-[min(74vw,34svh,26rem)] lg:w-[min(50svh,31rem)]"
          initial={false}
          animate={docked && flight ? { ...flight, opacity: 1 } : { x: 0, y: 0, scale: 1, opacity: docked ? 0 : 1 }}
          transition={{ duration: 0.75, ease: pullBack }}
        >
          <motion.img
            src="/assets/hero-clay-portrait.webp"
            width={1216}
            height={1293}
            alt=""
            fetchPriority="high"
            draggable={false}
            className="block h-auto w-full [mask-image:linear-gradient(to_bottom,#000_0%,#000_86%,transparent_100%)]"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: settle }}
          />
        </motion.div>

        <motion.div
          className="mt-4 flex max-w-full items-center gap-3 text-left sm:mt-5"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: docked ? 0 : 1, y: docked ? -8 : 0 }}
          transition={{ delay: docked ? 0 : 0.16, duration: docked ? 0.22 : 0.48, ease: settle }}
        >
          <span className="size-9 shrink-0 sm:size-10">
            {!docked && <ClayAvatar priority className="size-full ring-1 ring-white/25" />}
          </span>
          <div className="min-w-0">
            <h2 className="text-[clamp(1rem,2.6vw,1.75rem)] leading-tight font-semibold tracking-[-0.035em]">Hi, I’m {person.name}.</h2>
            <p className="mt-1 text-sm font-medium leading-tight text-white/85 sm:text-base">I’m a UI/UX Designer.</p>
          </div>
        </motion.div>

        <div className="relative mt-4 h-[108px] w-full max-w-[21rem] lg:static lg:mt-0 lg:h-0">
          <motion.div
            aria-hidden={!showDesign}
            className="pointer-events-none absolute inset-x-0 top-0 lg:inset-x-auto lg:top-[46%] lg:right-[calc(50%+clamp(7rem,26svh,15rem))] lg:w-[clamp(10rem,18vw,15rem)]"
            initial={false}
            animate={{ opacity: showDesign ? 1 : 0, y: showDesign ? 0 : 12, scale: showDesign ? 1 : 0.96 }}
            transition={{ duration: 0.36, ease: settle }}
          >
            <DesignSample finished={beat >= 2} />
          </motion.div>

          <ul aria-label="Coding and hobbies" aria-hidden={!showHobbies} className="pointer-events-none absolute inset-x-0 top-0 grid grid-cols-4 gap-1.5 lg:inset-x-auto lg:top-[34%] lg:left-[calc(50%+clamp(7rem,26svh,15rem))] lg:w-[clamp(10rem,18vw,15rem)] lg:grid-cols-2 lg:gap-2">
            {hobbies.map(({ label, position }, index) => (
              <motion.li
                key={label}
                className="min-w-0 overflow-hidden rounded-lg border border-white/15 bg-[#262730] lg:rounded-xl"
                initial={false}
                animate={{ opacity: showHobbies ? 1 : 0, y: showHobbies ? 0 : 13, scale: showHobbies ? 1 : 0.94 }}
                transition={{ delay: showHobbies ? [0, 0.06, 0.15, 0.21][index] : 0, duration: 0.34, ease: settle }}
              >
                <span aria-hidden="true" className="block aspect-square bg-[url('/assets/intro-clay-interests.jpg')] bg-size-[200%_200%] bg-no-repeat" style={{ backgroundPosition: position }} />
                <span className="grid min-h-7 place-items-center px-0.5 py-1 text-[10px] leading-tight font-medium text-white/90 lg:text-xs">{label}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>

      <IntroProgress docked={docked} />

      <Button
        ref={sound}
        type="button"
        variant="outline"
        onClick={toggleSound}
        aria-label="Intro music"
        aria-pressed={soundOn}
        className="absolute left-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-20 min-h-11 w-[108px] rounded-full border-white/25 bg-[#202129] text-[13px] font-medium text-white hover:bg-[#30313a] hover:text-white"
      >
        {soundOn ? <Volume2 size={16} strokeWidth={1.75} aria-hidden="true" /> : <VolumeX size={16} strokeWidth={1.75} aria-hidden="true" />}
        {soundOn ? 'Sound on' : 'Sound off'}
      </Button>
      <Button
        ref={skip}
        variant="outline"
        onClick={onDone}
        className="absolute right-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-20 min-h-11 w-[128px] rounded-full bg-white text-[13px] font-normal text-ink-2"
      >
        Skip intro <Kbd className="text-[10px]">Esc</Kbd>
      </Button>
    </motion.div>
  )
}
