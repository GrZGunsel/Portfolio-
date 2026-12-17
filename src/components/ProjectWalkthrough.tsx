import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ProjectScreen } from '@/data/projects'
import type { createScreenMotion } from '@/lib/screenMotion'

const viewportHeight = 'h-screen supports-[height:100dvh]:h-dvh'
const stepDuration = 3000
/** Matches SCREEN_INTRO_MS in screenMotion, kept here so the page does not import three.js up front. */
const introDuration = 5400
const appleEase = [0.16, 1, 0.3, 1] as const

type PresentationProps = { name: string; screens: ProjectScreen[]; preview: string; category?: string; description?: string }

export default function ProjectPresentation({ name, screens, preview, category, description }: PresentationProps) {
  const reducedMotion = useReducedMotion()
  const [showIntro, setShowIntro] = useState(true)
  const canPlayIntro = !reducedMotion && screens.length >= 3
  const finish = useCallback(() => setShowIntro(false), [])

  function skip() {
    finish()
    requestAnimationFrame(() => document.getElementById('walkthrough-title')?.focus({ preventScroll: true }))
  }

  return showIntro && canPlayIntro
    ? <ProjectIntro name={name} screens={screens} preview={preview} category={category} description={description} onFinish={finish} onSkip={skip} />
    : <ProjectWalkthrough name={name} screens={screens} onReplay={canPlayIntro ? () => setShowIntro(true) : undefined} />
}

function ProjectIntro({ name, screens, preview, category, description, onFinish, onSkip }: PresentationProps & { onFinish: () => void; onSkip: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)
  const hero = screens.find(screen => screen.src === preview) ?? screens[0]

  useEffect(() => {
    const timer = window.setTimeout(onFinish, introDuration)
    return () => window.clearTimeout(timer)
  }, [onFinish])

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    let cancelled = false
    let dispose: (() => void) | undefined
    const supporting = screens.filter(screen => screen !== hero)
    const left = supporting[Math.floor(supporting.length / 4)]
    const right = supporting[Math.floor(supporting.length * 3 / 4)]
    const load = async (screen: ProjectScreen) => {
      const image = new Image()
      image.src = screen.src
      await image.decode()
      return image
    }

    Promise.all([import('@/lib/screenMotion'), load(left), load(hero), load(right)]).then(([{ createScreenIntro }, first, main, last]) => {
      if (cancelled) return
      setLive(true)
      dispose = createScreenIntro(element, [first, main, last], () => setLive(false))
    }).catch(() => {
      if (!cancelled) setLive(false)
    })

    return () => {
      cancelled = true
      dispose?.()
    }
  }, [hero, screens])

  return (
    <section data-project-intro aria-labelledby="project-intro-title" className={`relative isolate flex ${viewportHeight} flex-col overflow-hidden bg-black px-4 pt-16 pb-4 text-[#f5f5f7] sm:px-8 lg:pt-20 lg:pb-6`}>
      {/* A soft stage light below the devices, tinted with the project's accent. */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2.4, delay: .6, ease: appleEase }}
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[75%]"
        style={{ background: 'radial-gradient(ellipse 55% 60% at 50% 78%, color-mix(in srgb, color-mix(in srgb, var(--accent) 55%, #6b8cff) 34%, transparent), transparent 72%)' }}
      />
      <div className="mx-auto max-w-4xl shrink-0 text-center">
        {category && (
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .9, ease: appleEase }}
            className="text-[clamp(0.95rem,1.4vw,1.2rem)] font-semibold tracking-[-0.01em] text-white/55"
          >
            {category}
          </motion.p>
        )}
        <motion.h2
          id="project-intro-title"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: .08, ease: appleEase }}
          className="mt-1 text-[clamp(2.5rem,6vw,5rem)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance"
        >
          {name}
        </motion.h2>
        {description && (
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: .35, ease: appleEase }}
            className="mx-auto mt-3 max-w-[52ch] text-[clamp(1rem,1.3vw,1.2rem)] leading-snug font-medium tracking-[-0.01em] text-pretty text-white/60"
          >
            {description}
          </motion.p>
        )}
      </div>
      <div className="relative mx-auto min-h-0 w-full max-w-[1500px] flex-1">
        <img src={hero.src} width={hero.width} height={hero.height} alt={hero.alt} className={`absolute inset-0 size-full object-contain object-top p-[6%] transition-opacity duration-300 ${live ? 'opacity-0' : ''}`} />
        <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full transition-opacity duration-300 ${live ? '' : 'opacity-0'}`} />
      </div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .8, delay: 1.2 }} className="mx-auto shrink-0">
        <Button type="button" variant="outline" onClick={onSkip} className="min-h-11 rounded-full border-white/20 bg-white/5 px-5 text-[#f5f5f7] backdrop-blur hover:bg-white/12 hover:text-white focus-visible:ring-white/60">
          Skip intro <ArrowRight aria-hidden="true" />
        </Button>
      </motion.div>
    </section>
  )
}

function ProjectWalkthrough({ name, screens, onReplay }: { name: string; screens: ProjectScreen[]; onReplay?: () => void }) {
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [rendererReady, setRendererReady] = useState(false)
  const [animating, setAnimating] = useState(false)
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const animator = useRef<ReturnType<typeof createScreenMotion> | null>(null)
  const direction = useRef(1)
  const reducedMotion = useReducedMotion()
  const visible = useInView(section, { amount: .25 })
  const screen = screens[active]

  useEffect(() => {
    const element = canvas.current
    if (!element || reducedMotion) return
    let cancelled = false
    import('@/lib/screenMotion').then(({ createScreenMotion }) => {
      if (cancelled) return
      animator.current = createScreenMotion(element)
      setRendererReady(true)
    }).catch(() => {
      // The full-size HTML image remains the primary view without WebGL.
    })
    return () => {
      cancelled = true
      animator.current?.dispose()
      animator.current = null
    }
  }, [reducedMotion])

  useEffect(() => {
    const motion = animator.current
    const element = image.current
    if (!rendererReady || !motion || !element || reducedMotion) return
    let cancelled = false
    setAnimating(false)
    element.decode().then(() => {
      if (!cancelled) motion.play(element, direction.current, () => setAnimating(true), () => setAnimating(false))
    }).catch(() => {
      if (!cancelled) setAnimating(false)
    })
    return () => {
      cancelled = true
      motion.stop()
    }
  }, [rendererReady, reducedMotion, screen])

  useEffect(() => {
    if (!playing || !visible) return
    const timer = window.setTimeout(() => {
      if (active === screens.length - 1) setPlaying(false)
      else {
        direction.current = 1
        setActive(active + 1)
      }
    }, stepDuration)
    return () => window.clearTimeout(timer)
  }, [active, playing, screens.length, visible])

  function select(next: number) {
    setPlaying(false)
    direction.current = Math.sign(next - active) || 1
    setActive(next)
  }

  function togglePlayback() {
    if (!playing && active === screens.length - 1) {
      direction.current = 1
      setActive(0)
    }
    setPlaying(!playing)
  }

  return (
    <section ref={section} id="walkthrough" aria-labelledby="walkthrough-title" className={`${viewportHeight} bg-[#0b0d11] text-zinc-100`}>
      <div className="mx-auto flex h-full max-w-[1640px] flex-col gap-3 px-4 pt-16 pb-4 sm:px-8 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-8 lg:px-12 lg:pt-20 lg:pb-6">
        <div className="flex min-h-0 min-w-0 shrink-0 flex-col lg:pt-3">
          <h2 id="walkthrough-title" tabIndex={-1} className="text-[clamp(1.5rem,3vw,2.125rem)] leading-tight font-semibold tracking-[-0.035em]">{name}</h2>
          <nav aria-label="Design screens" className="mt-3 flex min-h-0 gap-2 overflow-x-auto pb-2 lg:mt-5 lg:flex-col lg:gap-1 lg:overflow-x-hidden lg:overflow-y-auto lg:pb-0">
            {screens.map((item, index) => (
              <button key={item.src} type="button" aria-current={active === index ? 'step' : undefined} onClick={() => select(index)} className="press min-h-11 shrink-0 rounded-lg px-3 text-left text-sm font-medium whitespace-nowrap text-zinc-400 hover:bg-white/8 hover:text-white aria-[current=step]:bg-white/12 aria-[current=step]:text-white focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white">
                {item.title}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <figure className="flex min-h-0 flex-1 flex-col rounded-[20px] border border-white/12 bg-[#101318] p-2 sm:p-4">
            <div className="relative min-h-0 flex-1">
              <img ref={image} src={screen.src} alt={screen.alt} width={screen.width} height={screen.height} className={`absolute inset-0 size-full object-contain ${animating && !reducedMotion ? 'opacity-0' : ''}`} />
              <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full ${animating && !reducedMotion ? '' : 'opacity-0'}`} />
            </div>
          </figure>
          <div className="mt-2 flex shrink-0 flex-wrap items-center justify-between gap-x-5 gap-y-1 lg:mt-4 lg:gap-y-3">
            <div aria-live={playing ? 'off' : 'polite'} className="min-w-0">
              <p className="text-sm font-medium">{screen.title}</p>
              <p className="mt-1 text-sm text-zinc-400">{screen.description}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <StageIconButton aria-label="Previous screen" disabled={active === 0} onClick={() => select(active - 1)}>
                <ArrowLeft aria-hidden="true" />
              </StageIconButton>
              <StageIconButton aria-label={playing ? 'Pause walkthrough' : 'Play walkthrough'} onClick={togglePlayback}>
                {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              </StageIconButton>
              <StageIconButton aria-label="Next screen" disabled={active === screens.length - 1} onClick={() => select(active + 1)}>
                <ArrowRight aria-hidden="true" />
              </StageIconButton>
              {onReplay && (
                <StageIconButton aria-label="Replay intro" onClick={onReplay}>
                  <RotateCcw aria-hidden="true" />
                </StageIconButton>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** A round icon control on the dark walkthrough stage. */
function StageIconButton({ className, ...props }: React.ComponentProps<typeof Button>) {
  return <Button type="button" variant="ghost" size="icon-lg" className={`size-11 rounded-full text-zinc-100 hover:bg-white/10 hover:text-white ${className ?? ''}`} {...props} />
}
