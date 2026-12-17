import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ProjectScreen } from '@/data/projects'
import type { createScreenMotion } from '@/lib/screenMotion'

const stepDuration = 3000
const introDuration = 4800

type PresentationProps = { name: string; screens: ProjectScreen[]; preview: string }

export default function ProjectPresentation({ name, screens, preview }: PresentationProps) {
  const reducedMotion = useReducedMotion()
  const [showIntro, setShowIntro] = useState(true)
  const canPlayIntro = !reducedMotion && screens.length >= 3
  const finish = useCallback(() => setShowIntro(false), [])

  function skip() {
    finish()
    requestAnimationFrame(() => document.getElementById('walkthrough-title')?.focus({ preventScroll: true }))
  }

  return showIntro && canPlayIntro
    ? <ProjectIntro name={name} screens={screens} preview={preview} onFinish={finish} onSkip={skip} />
    : <ProjectWalkthrough name={name} screens={screens} onReplay={canPlayIntro ? () => setShowIntro(true) : undefined} />
}

function ProjectIntro({ name, screens, preview, onFinish, onSkip }: PresentationProps & { onFinish: () => void; onSkip: () => void }) {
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
    <section data-project-intro aria-labelledby="project-intro-title" className="relative isolate flex min-h-svh flex-col overflow-hidden bg-[#090b0f] px-4 pt-20 pb-5 text-zinc-100 sm:px-8 sm:pt-24 sm:pb-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ background: 'radial-gradient(ellipse at 50% 65%, color-mix(in srgb, var(--accent) 20%, transparent), transparent 64%)' }} />
      <motion.h2 id="project-intro-title" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, ease: [.22, 1, .36, 1] }} className="mx-auto max-w-5xl text-center text-[clamp(2rem,6vw,5rem)] leading-[1.02] font-semibold tracking-[-0.055em] text-balance">
        {name}
      </motion.h2>
      <div className="relative mx-auto min-h-[260px] w-full max-w-[1680px] flex-1">
        <img src={hero.src} width={hero.width} height={hero.height} alt={hero.alt} className={`absolute inset-0 size-full object-contain p-[5%] transition-opacity duration-200 ${live ? 'opacity-0' : ''}`} />
        <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full transition-opacity duration-200 ${live ? '' : 'opacity-0'}`} />
      </div>
      <Button type="button" variant="outline" onClick={onSkip} className="mx-auto min-h-11 rounded-full border-white/20 bg-transparent px-5 text-zinc-100 hover:bg-white/10 hover:text-white focus-visible:ring-white/60">
        Skip intro <ArrowRight aria-hidden="true" />
      </Button>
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
    <section ref={section} id="walkthrough" aria-labelledby="walkthrough-title" className="bg-[#0b0d11] text-zinc-100">
      <div className="mx-auto max-w-[1640px] px-4 pt-20 pb-7 sm:px-8 sm:pb-10 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8 lg:px-12">
        <div className="min-w-0 lg:pt-3">
          <h2 id="walkthrough-title" tabIndex={-1} className="text-[clamp(1.5rem,3vw,2.125rem)] leading-tight font-semibold tracking-[-0.035em]">{name}</h2>
          <nav aria-label="Design screens" className="mt-5 flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
            {screens.map((item, index) => (
              <button key={item.src} type="button" aria-current={active === index ? 'step' : undefined} onClick={() => select(index)} className="press min-h-11 shrink-0 rounded-lg px-3 text-left text-sm font-medium whitespace-nowrap text-zinc-400 hover:bg-white/8 hover:text-white aria-[current=step]:bg-white/12 aria-[current=step]:text-white focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white">
                {item.title}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-4 min-w-0 lg:mt-0">
          <figure className="rounded-[20px] border border-white/12 bg-[#101318] p-2 sm:p-4">
            <div className="relative h-[clamp(16rem,52svh,40rem)] sm:h-[clamp(22rem,60svh,47rem)]">
              <img ref={image} src={screen.src} alt={screen.alt} width={screen.width} height={screen.height} className={`absolute inset-0 size-full object-contain ${animating && !reducedMotion ? 'opacity-0' : ''}`} />
              <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full ${animating && !reducedMotion ? '' : 'opacity-0'}`} />
            </div>
          </figure>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
            <div aria-live={playing ? 'off' : 'polite'} className="min-w-0">
              <p className="text-sm font-medium">{screen.title}</p>
              <p className="mt-1 text-sm text-zinc-400">{screen.description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Button type="button" variant="ghost" size="icon-lg" aria-label="Previous screen" disabled={active === 0} onClick={() => select(active - 1)} className="size-11 rounded-full text-zinc-100 hover:bg-white/10 hover:text-white">
                <ArrowLeft aria-hidden="true" />
              </Button>
              <Button type="button" variant="ghost" size="icon-lg" aria-label={playing ? 'Pause walkthrough' : 'Play walkthrough'} onClick={togglePlayback} className="size-11 rounded-full text-zinc-100 hover:bg-white/10 hover:text-white">
                {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              </Button>
              <Button type="button" variant="ghost" size="icon-lg" aria-label="Next screen" disabled={active === screens.length - 1} onClick={() => select(active + 1)} className="size-11 rounded-full text-zinc-100 hover:bg-white/10 hover:text-white">
                <ArrowRight aria-hidden="true" />
              </Button>
              {onReplay && (
                <Button type="button" variant="ghost" size="icon-lg" aria-label="Replay intro" onClick={onReplay} className="size-11 rounded-full text-zinc-100 hover:bg-white/10 hover:text-white">
                  <RotateCcw aria-hidden="true" />
                </Button>
              )}
              <a href={screen.src} target="_blank" rel="noreferrer" className="press ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-zinc-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white">
                Open full size <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
