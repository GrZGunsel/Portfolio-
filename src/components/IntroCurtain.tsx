import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { preload } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Check, MousePointer2, Volume2, VolumeX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { person } from '@/data/site'
import { useScrollLock } from '@/lib/useScrollLock'
import { postcards } from '@/data/about-media'
import { hobbyCuts } from './introTiming'
import './intro.css'
import ClayAvatar from './ClayAvatar'

const IntroScene3D = lazy(() => import('./IntroScene3D'))

// The stage and shader share a 14s timeline. Stretch only the hobby sequence.
const ACT_AT = [0, 3200, 7800, 10300, 11950] as const
const DOCK_AT = 14000
const HOBBY_HOLD_MS = 3000

function stageTime(elapsed: number) {
  const duration = ACT_AT[2] - ACT_AT[1]
  const progress = Math.max(0, Math.min(1, (elapsed - ACT_AT[1]) / (duration + HOBBY_HOLD_MS)))
  return elapsed - progress * HOBBY_HOLD_MS
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const PULL_BACK = [0.45, 0, 0.18, 1] as const

// GPU-only lens transition (transform + opacity, never filter: blur).
const lensTransition = {
  initial: { opacity: 0, scale: 1.03 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.97 },
  transition: { duration: 0.44, ease: EASE_OUT },
}

type Props = { docked: boolean; onDock: () => void; onDone: () => void }
type Flight = { x: number; y: number; scale: number }

const IDENTITIES = ['Product Systems', 'Vibe Coding', 'Photography', '@Gunsel'] as const

const STEPS = [
  { label: 'Connected to design system', sub: 'Tokens mapped' },
  { label: 'Scanning flows & edge cases', sub: 'WCAG AA · 60fps', scanning: true },
  { label: 'Shipped in React & TypeScript', sub: 'Ready for production' },
]

function ActIntro() {
  for (const photo of PRINTS) {
    if (photo.src) preload(photo.src, { as: 'image', fetchPriority: 'low' })
  }
  return (
    <motion.div {...lensTransition} className="intro-layout">
      <div className="intro-copy">
        <h2 className="intro-display">
          Hi, I’m
          <motion.span
            className="block text-brand"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.48, ease: EASE_OUT }}
          >
            Kshitiz.
          </motion.span>
        </h2>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.38, duration: 0.45, ease: EASE_OUT }}
        >
          <p className="intro-role">{person.role} &amp; Lecturer</p>
          <p className="mt-1 text-[clamp(0.875rem,1.25vw,1.25rem)] text-ink-2">{person.location}</p>
        </motion.div>
      </div>
      <motion.div
        className="intro-art"
        initial={{ opacity: 0, scale: 0.92, rotate: -4 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ delay: 0.18, duration: 0.64, ease: EASE_OUT }}
      >
        <img src="/assets/hero-clay-portrait.webp" width={1216} height={1293} alt="" fetchPriority="high" className="size-full object-contain" />
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 border-[1.5px] border-brand"
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.86, duration: 0.24, ease: EASE_OUT }}
        >
          {['-top-1 -left-1', '-top-1 -right-1', '-bottom-1 -left-1', '-bottom-1 -right-1'].map(corner => (
            <span key={corner} className={`absolute size-2 border border-brand bg-white ${corner}`} />
          ))}
          <span className="absolute bottom-full left-0 mb-2 text-xs font-semibold text-brand">Auto layout</span>
        </motion.div>
        {['Figma', 'React'].map((label, index) => (
          <motion.div
            key={label}
            aria-hidden="true"
            initial={{ opacity: 0, x: index ? 32 : -24, y: 22 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ delay: index ? 1.14 : 0.63, duration: 0.62, ease: EASE_OUT }}
            className={`absolute flex items-start ${index ? 'intro-react-pointer top-[84%] left-[89%] text-ink' : 'intro-figma-pointer top-[22%] -left-[10%] text-brand'}`}
          >
            <MousePointer2 size={21} className="fill-current stroke-white drop-shadow-sm" />
            <span className={`mt-4 -ml-1 rounded-full px-3 py-1 text-sm font-semibold text-white ${index ? 'bg-ink' : 'bg-brand'}`}>{label}</span>
          </motion.div>
        ))}
      </motion.div>
      <motion.ul
        aria-label="Disciplines"
        className="intro-disciplines"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.72, duration: 0.45 }}
      >
        {IDENTITIES.map(label => <li key={label}>{label}</li>)}
      </motion.ul>
    </motion.div>
  )
}

const HOBBIES = [
  { line: 'Behind', accent: 'the lens.' },
  { line: 'On the', accent: 'trail.' },
  { line: 'In game,', accent: '@Gunsel.' },
] as const

const PRINTS = [postcards[2], postcards[3], postcards[1]]

function ActHobbies({ beat, ready }: { beat: number; ready: boolean }) {
  const title = HOBBIES[beat]
  return (
    <motion.div {...lensTransition} className="intro-layout">
      <div className="intro-copy">
        <motion.h2 key={beat} className="intro-display intro-hobby-title">
          {[title.line, title.accent].map((line, index) => (
            <span key={line} className="block overflow-hidden py-[0.09em] -my-[0.09em]">
              <motion.span
                className={index ? 'block text-brand' : 'block'}
                initial={{ y: '112%', rotate: 3 }}
                animate={{ y: 0, rotate: 0 }}
                transition={{ duration: 0.48, delay: index * 0.085, ease: EASE_OUT }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </motion.h2>
      </div>
      <div className="intro-art intro-hobbies" aria-hidden="true">
        {!ready && beat !== 1 && (
          <motion.div
            className="intro-clay-fallback"
            style={{ backgroundPosition: beat === 0 ? 'right top' : 'left bottom' }}
            initial={{ opacity: 0, scale: 0.92, rotate: -14 }}
            animate={{ opacity: 1, scale: 1, rotate: 5 }}
            transition={{ duration: 0.6, ease: EASE_OUT }}
          />
        )}
        <AnimatePresence>
          {beat === 1 && PRINTS.map((photo, index) => {
            const side = [-1, 1, 0][index]
            return (
              <motion.div
                key={photo.src}
                className="intro-print"
                initial={{ opacity: 0, y: '34%', rotateX: 32, rotate: side * 3, scale: 0.94 }}
                animate={{ opacity: 1, x: side * 56 + '%', y: side ? '5%' : '-5%', rotateX: 0, rotate: side ? side * 14 : -3, scale: 1 }}
                exit={{ opacity: 0, x: '-115%', y: '-32%', rotate: -24, transition: { duration: 0.25 } }}
                transition={{ duration: 0.54, delay: index * 0.065, ease: EASE_OUT }}
              >
                <img src={photo.src} width={photo.width} height={photo.height} alt="" className="size-full object-cover" />
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
      {beat === 1 && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: EASE_OUT }}
        />
      )}
    </motion.div>
  )
}

function ActSplitPipeline() {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const t1 = window.setTimeout(() => setStep(1), 380)
    const t2 = window.setTimeout(() => setStep(2), 980)
    const t3 = window.setTimeout(() => setStep(3), 1620)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [])

  return (
    <motion.div
      key="act-split"
      {...lensTransition}
      className="intro-pipeline relative grid size-full grid-cols-1 grid-rows-2 items-center md:grid-cols-2 md:grid-rows-1"
    >
      {/* Light half (top on mobile, left on md+) */}
      <div className="flex flex-col items-center justify-center px-6 pt-8 pb-6 md:px-12 md:py-8">
        <div className="w-full max-w-[400px] space-y-2.5 sm:space-y-3">
          <h2 className="mb-[3svh] text-[min(10vw,8svh)] leading-none font-bold tracking-[-0.06em]">Figma</h2>
          <div className="intro-task-secondary rounded-[16px] border border-black/8 bg-white/80 px-4 py-2.5 text-[13px] text-ink-2 sm:py-3 sm:text-[14px]">
            User flows &amp; edge cases
          </div>
          <div className="rounded-[18px] border border-brand/35 bg-white px-5 py-3.5 shadow-[0_18px_40px_-14px_rgb(0_102_204/0.28)] sm:py-4">
            <p className="text-[13px] font-semibold text-brand">Active sprint</p>
            <p className="mt-1 text-[15px] font-semibold tracking-[-0.02em] text-ink sm:text-[16px]">
              Unified design system &amp; UI
            </p>
          </div>
          <div className="intro-task-secondary rounded-[16px] border border-black/8 bg-white/80 px-4 py-2.5 text-[13px] text-ink-2 sm:py-3 sm:text-[14px]">
            Interactive prototype checks
          </div>
        </div>
      </div>

      {/* Exact center seam bridge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 z-20 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand text-white shadow-[0_0_28px_rgb(59_130_246/0.65)]"
      >
        <ArrowRight size={18} strokeWidth={2} className="rotate-90 md:rotate-0" />
      </div>

      {/* Obsidian dark half (bottom on mobile, right on md+) */}
      <div className="flex flex-col items-center justify-center px-6 pt-6 pb-16 text-white md:px-14 md:py-8">
        <div className="w-full max-w-[400px] space-y-4 sm:space-y-5">
          <h2 className="mb-[3svh] text-[min(10vw,8svh)] leading-none font-bold tracking-[-0.06em]">React</h2>
          {STEPS.map((item, idx) => {
            const done = step > idx
            return (
              <div key={item.label} className="space-y-2">
                <div className="flex items-center gap-3">
                  <span
                    className={`grid size-6 shrink-0 place-items-center rounded-[7px] transition-colors duration-200 ${
                      done ? 'bg-brand text-white' : 'border border-white/25 bg-white/10 text-white/45'
                    }`}
                  >
                    <Check size={13} strokeWidth={2.4} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={`text-[14px] font-semibold transition-colors sm:text-[15px] ${done ? 'text-white' : 'text-white/65'}`}>
                      {item.label}
                    </p>
                    <p className="intro-step-detail text-[12px] text-white/55 sm:text-[13px]">{item.sub}</p>
                  </div>
                </div>
                {item.scanning && (
                  <div className="ml-9 h-[3px] overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      initial={{ scaleX: 0.15 }}
                      animate={{ scaleX: step >= 2 ? 1 : 0.45 }}
                      transition={{ duration: 0.65, ease: EASE_OUT }}
                      className="h-full origin-left rounded-full bg-brand-on-dark"
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}

/** Beat 3 (10.30-11.95s): Deep sapphire `[ Design · Code · Teach ]` signature snap. */
function ActBrackets() {
  const [collapsed, setCollapsed] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setCollapsed(true), 980)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <motion.div
      key="act-brackets"
      {...lensTransition}
      className="flex flex-col items-center px-6 text-center text-white"
    >
      <div className="flex items-center justify-center text-[min(8.1vw,12svh)] leading-none font-bold tracking-[-0.04em]">
        <motion.span
          animate={{ x: collapsed ? '2.1em' : '0em' }}
          transition={{ duration: 0.36, ease: EASE_OUT }}
          className="text-[#7cc0ff]"
        >
          [
        </motion.span>
        <motion.span
          animate={{ opacity: collapsed ? 0 : 1, scaleX: collapsed ? 0.25 : 1 }}
          transition={{ duration: 0.32, ease: EASE_OUT }}
          className="inline-block origin-center px-3 whitespace-nowrap"
        >
          Design · Code · Teach
        </motion.span>
        <motion.span
          animate={{ x: collapsed ? '-2.1em' : '0em' }}
          transition={{ duration: 0.36, ease: EASE_OUT }}
          className="text-[#7cc0ff]"
        >
          ]
        </motion.span>
      </div>

    </motion.div>
  )
}

export default function IntroCurtain({ docked, onDock, onDone }: Props) {
  const still = useReducedMotion()
  const portrait = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const sound = useRef<HTMLButtonElement>(null)
  const skip = useRef<HTMLButtonElement>(null)
  const callbacks = useRef({ onDock, onDone })
  callbacks.current = { onDock, onDone }

  const elapsedRef = useRef(0)
  const [flight, setFlight] = useState<Flight | null>(null)
  const [act, setAct] = useState(0)
  const [sceneReady, setSceneReady] = useState(false)
  const [hobbyIndex, setHobbyIndex] = useState(0)
  const [soundOn, setSoundOn] = useState(false)

  useScrollLock(true)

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
    if (still) {
      callbacks.current.onDone()
      return
    }

    const start = performance.now()
    let raf = 0
    let lastAct = 0
    let lastHobby = 0
    let firedDock = false

    skip.current?.focus({ preventScroll: true })

    const tick = (now: number) => {
      const elapsed = now - start
      const ms = stageTime(elapsed)
      elapsedRef.current = ms

      if (progressBarRef.current) {
        const pct = Math.min(1, elapsed / (DOCK_AT + HOBBY_HOLD_MS))
        progressBarRef.current.style.transform = `scaleX(${pct.toFixed(4)})`
      }

      let nextAct = 0
      for (let i = ACT_AT.length - 1; i >= 0; i--) {
        if (ms >= ACT_AT[i]) {
          nextAct = i
          break
        }
      }
      const hobby = ms < hobbyCuts[0] ? 0 : ms < hobbyCuts[1] ? 1 : 2
      if (hobby !== lastHobby) {
        lastHobby = hobby
        setHobbyIndex(hobby)
      }
      if (nextAct !== lastAct) {
        lastAct = nextAct
        setAct(nextAct)
      }
      if (!firedDock && ms >= DOCK_AT) {
        firedDock = true
        const from = portrait.current?.getBoundingClientRect()
        const to = document.getElementById('hero-portrait')?.getBoundingClientRect()
        if (from?.width && to?.width && to.bottom > 0 && to.top < window.innerHeight) {
          setFlight({
            x: to.left + to.width / 2 - (from.left + from.width / 2),
            y: to.top + to.height / 2 - (from.top + from.height / 2),
            scale: to.width / from.width,
          })
        }
        callbacks.current.onDock()
      }
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') callbacks.current.onDone()
    }
    window.addEventListener('keydown', onKey)
    const introTrack = audio.current

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKey)
      introTrack?.pause()
    }
  }, [still])

  if (still) return null

  // WebGL-unavailable safe backdrop per act
  const fallbackBg =
    act === 3
      ? 'bg-[#05122b]'
      : act === 2
        ? 'bg-gradient-to-b md:bg-gradient-to-r from-[#f5f8ff] from-50% to-[#09090b] to-50%'
        : 'bg-canvas'

  // Control contrast per act & viewport:
  // Act 2 sits over obsidian bottom on mobile, light left / dark right on md+.
  const soundClass =
    act === 3
      ? 'border-white/25 bg-black/50 text-white hover:bg-black/75 hover:text-white'
      : act === 2
        ? 'border-white/25 bg-black/50 text-white hover:bg-black/75 hover:text-white md:border-black/12 md:bg-white/85 md:text-ink md:backdrop-blur-md md:hover:bg-white'
        : 'border-black/12 bg-white/85 text-ink backdrop-blur-md hover:bg-white'

  const skipClass =
    act === 2 || act === 3
      ? 'border-white/25 bg-white text-ink hover:bg-white/90'
      : 'border-black/12 bg-white/85 text-ink backdrop-blur-md hover:bg-white'

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio introduction"
      className={`fixed inset-0 z-[60] grid min-h-0 place-items-center overflow-hidden text-ink transition-colors duration-300 ${fallbackBg}`}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return
        event.preventDefault()
        if (document.activeElement === skip.current) sound.current?.focus()
        else skip.current?.focus()
      }}
      initial={false}
      animate={{ opacity: docked ? 0 : 1 }}
      transition={{ delay: docked ? 0.78 : 0, duration: 0.34, ease: EASE_OUT }}
      onAnimationComplete={() => {
        if (docked) onDone()
      }}
    >
      <audio
        ref={audio}
        src="/assets/intro-synth.m4a"
        preload="none"
        onPlaying={() => setSoundOn(true)}
        onPause={() => setSoundOn(false)}
        onEnded={() => setSoundOn(false)}
      />

      <Suspense fallback={null}>
        <IntroScene3D onReady={setSceneReady} elapsedRef={elapsedRef} docked={docked} />
      </Suspense>

      <div className="relative z-10 flex size-full items-center justify-center">
        <AnimatePresence mode="wait">
          {!docked && act === 0 && <ActIntro />}
          {!docked && act === 1 && <ActHobbies beat={hobbyIndex} ready={sceneReady} />}
          {!docked && act === 2 && <ActSplitPipeline />}
          {!docked && act === 3 && <ActBrackets />}
        </AnimatePresence>
      </div>

      {/* Dedicated centered layer for Beat 4: completely decoupled from Acts 0-3 exit so handoff rect never shifts */}
      {act === 4 && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
          <motion.div
            id="intro-portrait"
            ref={portrait}
            className="relative z-10 w-[min(70vw,38svh,25rem)] will-change-transform lg:w-[min(46svh,26rem)]"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={
              docked && flight
                ? { ...flight, opacity: 1 }
                : { x: 0, y: 0, scale: 1, opacity: docked ? 0 : 1 }
            }
            transition={{ duration: docked ? 0.88 : 0.58, ease: docked ? PULL_BACK : EASE_OUT }}
          >
            <img
              src="/assets/hero-clay-portrait.webp"
              width={1216}
              height={1293}
              alt=""
              fetchPriority="high"
              draggable={false}
              className="block h-auto w-full [mask-image:linear-gradient(to_bottom,#000_0%,#000_86%,transparent_100%)]"
            />
          </motion.div>

          <motion.div
            className="mt-5 flex items-center gap-3 text-left"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: docked ? 0 : 1, y: docked ? -6 : 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
          >
            <span className="size-9 shrink-0">
              {!docked && <ClayAvatar priority className="size-full ring-1 ring-black/10" />}
            </span>
            <div className="min-w-0">
              <h2 className="text-[clamp(1rem,2.4vw,1.5rem)] leading-tight font-semibold tracking-[-0.03em] text-ink">
                {person.name}
              </h2>
              <p className="mt-0.5 text-[13px] font-medium text-ink-2 sm:text-sm">
                {person.role} &amp; Lecturer
              </p>
            </div>
          </motion.div>
        </div>
      )}

      {/* Whisper-thin 2px viewport bottom progress ribbon */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-30 h-[2px] transition-opacity duration-200 ${
          docked ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-brand will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <Button
        ref={sound}
        type="button"
        variant="outline"
        size="icon-lg"
        onClick={toggleSound}
        aria-label={soundOn ? 'Mute intro music' : 'Play intro music'}
        aria-pressed={soundOn}
        title={soundOn ? 'Sound on' : 'Sound off'}
        className={`absolute left-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-30 size-11 rounded-full transition-colors duration-300 active:scale-[0.97] ${soundClass}`}
      >
        {soundOn ? <Volume2 size={17} strokeWidth={1.75} aria-hidden="true" /> : <VolumeX size={17} strokeWidth={1.75} aria-hidden="true" />}
      </Button>

      <Button
        ref={skip}
        type="button"
        variant="outline"
        onClick={onDone}
        className={`absolute right-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-30 min-h-11 rounded-full px-4 text-[13px] font-medium transition-colors duration-300 active:scale-[0.97] ${skipClass}`}
      >
        Skip <Kbd className="bg-studio text-[13px] text-ink-2">Esc</Kbd>
      </Button>
    </motion.div>
  )
}
