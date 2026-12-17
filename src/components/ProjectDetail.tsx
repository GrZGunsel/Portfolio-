import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { Apple, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, AudioWaveform, BookOpen, Calculator, Calendar, ChartColumn, Coins, Columns3, Crosshair, Dumbbell, FileText, Gift, HardDrive, History, Kanban, KeyRound, Layers, LayoutGrid, MapPin, MessageCircle, MicVocal, Music, RotateCcw, ScanText, Send, ShieldCheck, ShoppingBag, Ticket, TrendingUp, Trophy, UserCheck, Users, Wallet, type LucideIcon } from 'lucide-react'
import { findProject, portfolioProjects, projectDetailUrl, projectFigmaUrl, type PortfolioProject, type ProjectChart } from '@/data/projects'
import ProjectPresentation from './ProjectWalkthrough'
import AnimatedTitle from './AnimatedTitle'
import { EASE_OUT as ease } from '@/lib/motion'

const ProjectChartGraphic = lazy(() => import('./ProjectChartGraphic'))

const arrive = [0.16, 1, 0.3, 1] as const

/** One entrance for items in a list: rise 16px and sharpen into place, in order, once. Reduced motion: fade only. */
function rise(still: boolean, i = 0) {
  return {
    initial: still ? { opacity: 0 } : { opacity: 0, y: 16, filter: 'blur(4px)' },
    whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
    viewport: { once: true, amount: 0.35 },
    transition: { duration: still ? 0.3 : 0.55, ease: arrive, delay: Math.min(i * 0.07, 0.35) },
  }
}

const ICONS: Record<string, LucideIcon> = {
  'scan-text': ScanText, users: Users, 'mic-vocal': MicVocal, 'audio-waveform': AudioWaveform,
  crosshair: Crosshair, music: Music, layers: Layers, 'hard-drive': HardDrive,
  dumbbell: Dumbbell, 'chart-column': ChartColumn, apple: Apple, 'trending-up': TrendingUp,
  kanban: Kanban, 'user-check': UserCheck, columns: Columns3, calendar: Calendar,
  trophy: Trophy, gift: Gift, 'shopping-bag': ShoppingBag, history: History,
  'shield-check': ShieldCheck, 'layout-grid': LayoutGrid, calculator: Calculator, 'file-text': FileText,
  wallet: Wallet, send: Send, coins: Coins, 'key-round': KeyRound, 'map-pin': MapPin, ticket: Ticket,
  'book-open': BookOpen, 'message-circle': MessageCircle,
}

/** Built and running, rather than a design in Figma. */
const SHIPPED = new Set(['harmonia', 'layacut'])

/** The project id from /work/<id>/ (or ?id= while developing). */
export function projectIdFromLocation(): string | null {
  const match = window.location.pathname.match(/^\/work\/([^/]+)\/?/)
  if (match && match[1] !== 'index.html') return decodeURIComponent(match[1])
  return new URLSearchParams(window.location.search).get('id')
}

/**
 * One case-study page per project, rendered from projects.json. The work leads (promo or screens),
 * then the facts, the challenge, the numbers, how it works, what it does, how it is built, the
 * decisions, the outcome and the screens. Sections without data are left out, never filled.
 * Each page takes its project's accent for lines, bars and markers.
 */
export default function ProjectDetail({ id }: { id: string | null }) {
  const project = findProject(id)
  const accent = project?.accent ?? 'var(--brand)'
  useEffect(() => {
    if (project) document.title = `${project.name} | Kshitiz Moktan Tamang`
  }, [project])
  return (
    <div data-case style={{ '--accent': project?.darkAccent ? `light-dark(${accent}, ${project.darkAccent})` : accent } as React.CSSProperties}>
      <BackButton />
      {project ? <Detail key={project.id} project={project} /> : <NotFound />}
    </div>
  )
}

/** A small floating button, top left, back to the home page's work section. */
/** Tucks away while the visitor scrolls down to read and comes back as soon as they scroll up, like the main nav. */
function BackButton() {
  const [tucked, setTucked] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    let raf = 0
    const update = () => {
      raf = 0
      const y = window.scrollY
      if (Math.abs(y - last) < 6) return
      setTucked(y > last && y > 160)
      last = y
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [])
  return (
    <a href="/#work" aria-label="Back to home" data-tucked={tucked || undefined}
      className="press fixed top-[calc(env(safe-area-inset-top)+1rem)] left-4 z-50 grid size-11 place-items-center rounded-full bg-canvas/90 text-ink shadow-[0_6px_20px_-8px_rgb(0_0_0/0.35)] ring-1 ring-hairline backdrop-blur-md transition-[transform,opacity] duration-200 ease-out active:scale-[0.96] focus-visible:translate-y-0 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus data-tucked:-translate-y-[calc(100%+2rem)] data-tucked:opacity-0 motion-reduce:transition-none sm:left-6">
      <ArrowLeft size={19} strokeWidth={2} aria-hidden="true" />
    </a>
  )
}

function Detail({ project }: { project: PortfolioProject }) {
  const still = useReducedMotion() ?? false
  const index = portfolioProjects.indexOf(project)
  const next = portfolioProjects[(index + 1) % portfolioProjects.length]
  const prev = portfolioProjects[(index - 1 + portfolioProjects.length) % portfolioProjects.length]
  const figmaUrl = project.showFigmaLink ? projectFigmaUrl(project) : undefined
  const story = project.story
  const shipped = SHIPPED.has(project.id)
  const hasNumbers = (project.stats?.length ?? 0) > 0 || (project.charts?.length ?? 0) > 0

  return (
    <main id="case" className="overflow-x-clip bg-canvas text-ink">
      <ReadingProgress />
      {project.walkthrough?.length
        ? <ProjectPresentation name={project.name} screens={project.walkthrough} preview={project.preview} category={project.category} description={project.description} />
        : project.video ? <PromoStage project={project} /> : <WorkStage project={project} />}

      {/* Title and facts */}
      <section id="details" className="wrap relative z-10 scroll-mt-6 bg-canvas pt-20 pb-24 sm:pt-28">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div>
            <AnimatedTitle as="h1" title={project.name} className="max-w-[14ch] text-[clamp(2.75rem,6.2vw,5.5rem)] leading-[1] font-bold tracking-[-0.035em] text-balance" />
            <p className="mt-6 max-w-[48ch] text-[clamp(1.05rem,1.4vw,1.25rem)] leading-[1.55] text-ink-2">{project.description}</p>
            {figmaUrl && (
              <a href={figmaUrl} target="_blank" rel="noreferrer" className="press mt-8 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ink px-5 text-[14px] font-semibold text-canvas transition-transform duration-150 ease-out active:scale-[0.97]">
                Open the design in Figma<ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </div>
          <dl className="self-end border-t border-hairline text-[15px]">
            <Spec i={0} label="Status">
              <span className="inline-flex items-center gap-2 font-semibold">
                <span aria-hidden="true" className={`size-2 rounded-full ${shipped ? 'bg-(--accent)' : 'ring-[1.5px] ring-(--accent)'}`} />
                {shipped ? 'Shipped, built and running' : 'Design concept'}
              </span>
              {story?.sample && <span className="mt-1 block text-[13px] text-ink-2">Sample narrative. Final project details to follow.</span>}
            </Spec>
            <Spec i={1} label="Role">{project.details.role}</Spec>
            <Spec i={2} label="Platform">{project.details.platform}</Spec>
            <Spec i={3} label="Deliverables">{project.details.deliverables}</Spec>
            <Spec i={4} label="Built with">{project.details.tools.join(', ')}</Spec>
          </dl>
        </div>
      </section>

      {/* The challenge: the page's one scroll moment */}
      {story && (
        <section aria-label="The challenge and the goal" className="wrap pb-28 sm:pb-36">
          <div className={`grid items-center gap-12 ${project.illustration ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]' : ''}`}>
            <div>
              <ReadAlong text={story.challenge} />
              <p className="mt-10 max-w-[52ch] text-[clamp(1.05rem,1.5vw,1.3rem)] leading-[1.6] text-ink-2">
                <span className="font-semibold text-ink">The goal: </span>{story.goal}
              </p>
            </div>
            {project.illustration && <ClayArt src={project.illustration} />}
          </div>
        </section>
      )}

      {/* Numbers and charts */}
      {hasNumbers && (
        <section aria-labelledby="numbers-title" className="wrap pb-28 sm:pb-36">
          <SectionTitle id="numbers-title">{shipped ? 'What the numbers say' : 'The design in numbers'}</SectionTitle>
          {project.stats?.some(stat => stat.sample) && <p className="mt-3 text-[15px] text-ink-2">Sample figures for this design concept, not measured results.</p>}
          {project.stats && <Figures stats={project.stats} />}
          {project.charts && <Charts charts={project.charts} />}
        </section>
      )}

      {/* How it works */}
      {project.flow && (
        <section aria-labelledby="flow-title" className="wrap pb-28 sm:pb-36">
          <div className="flex items-end justify-between gap-6">
            <div>
              <SectionTitle id="flow-title">{project.flow.title}</SectionTitle>
              {story?.sample && <p className="mt-3 text-[15px] text-ink-2">The proposed flow for this design.</p>}
            </div>
          </div>
          <FlowTrack steps={project.flow.steps} />
        </section>
      )}

      {/* What it does */}
      {project.features && project.features.length > 0 && (
        <section aria-labelledby="features-title" className="wrap pb-28 sm:pb-36">
          <SectionTitle id="features-title">What it does</SectionTitle>
          <ul className="mt-10 grid border-t border-hairline md:grid-cols-2 md:gap-x-16">
            {project.features.map((feature, i) => {
              const Icon = (feature.icon && ICONS[feature.icon]) || Layers
              return (
                <motion.li {...rise(still, i)} key={feature.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 border-b border-hairline py-7">
                  <Icon size={22} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 text-(--accent)" />
                  <div>
                    <h3 className="text-[17px] font-semibold tracking-[-0.01em]">{feature.title}</h3>
                    <p className="mt-1.5 max-w-[46ch] text-[15px] leading-relaxed text-ink-2">{feature.body}</p>
                  </div>
                </motion.li>
              )
            })}
          </ul>
        </section>
      )}

      {/* How it is built */}
      {project.architecture && (
        <section aria-labelledby="arch-title" className="wrap pb-28 sm:pb-36">
          <div className="flex items-end justify-between gap-6">
            <div>
              <SectionTitle id="arch-title">{project.architecture.title}</SectionTitle>
              <p className="mt-3 text-[15px] text-ink-2">From what you see down to where the work happens.</p>
            </div>
          </div>
          <LayerDiagram layers={project.architecture.layers} />
        </section>
      )}

      {/* How it was built or designed */}
      {project.process && (
        <section aria-labelledby="process-title" className="wrap pb-28 sm:pb-36">
          <SectionTitle id="process-title">{project.process.title}</SectionTitle>
          {project.process.sample && <p className="mt-3 text-[15px] text-ink-2">A sample process for this design concept.</p>}
          <ProcessSteps steps={project.process.steps} />
          {project.process.screens?.length ? <ProcessScreens screens={project.process.screens} /> : null}
        </section>
      )}

      {/* Decisions */}
      {story && (
        <section aria-labelledby="decisions-title" className="wrap pb-28 sm:pb-36">
          <SectionTitle id="decisions-title">Decisions that shaped it</SectionTitle>
          <ul className="mt-10 border-t border-hairline">
            {story.decisions.map((decision, i) => (
              <motion.li {...rise(still, i)} key={decision} className="border-b border-hairline py-7 text-[clamp(1.15rem,1.9vw,1.55rem)] leading-[1.4] font-medium tracking-[-0.015em] text-balance">{decision}</motion.li>
            ))}
          </ul>
        </section>
      )}

      {/* Outcome: the one dark band */}
      {story && (
        <section aria-labelledby="outcome-title" className="bg-ink py-24 text-canvas sm:py-32">
          <div className="wrap grid items-center gap-8 lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
            <h2 id="outcome-title" className="text-[17px] font-semibold text-canvas/70">{story.sample ? 'Proposed outcome' : 'Outcome'}</h2>
            {/* The wrapper is what gets watched: a fully clipped element never counts as visible. */}
            <motion.div initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.5 }}>
              <motion.p
                variants={{
                  hidden: still ? { opacity: 0 } : { clipPath: 'inset(0 100% 0 0)', opacity: 0.4 },
                  shown: still ? { opacity: 1 } : { clipPath: 'inset(0 0% 0 0)', opacity: 1 },
                }}
                transition={{ duration: still ? 0.3 : 0.9, ease: arrive }}
                className="max-w-[30ch] text-[clamp(1.6rem,3.4vw,2.75rem)] leading-[1.18] font-semibold tracking-[-0.025em] text-balance">{story.outcome}</motion.p>
            </motion.div>
          </div>
        </section>
      )}

      {/* Screens */}
      {project.gallery && project.gallery.length > 0 && (
        <section id="screens" aria-labelledby="screens-title" className="wrap scroll-mt-24 py-28 sm:py-36">
          <SectionTitle id="screens-title">The screens</SectionTitle>
          <Screens shots={project.gallery} />
        </section>
      )}

      <NextProject next={next} prev={prev} />
    </main>
  )
}

type Shot = NonNullable<PortfolioProject['gallery']>[number]

/** "Jam. Share a code…" → title "Jam", body "Share a code…"; "Desktop homepage" → title only. */
function splitCaption(caption: string) {
  const dot = caption.indexOf('. ')
  if (dot > 0) return { title: caption.slice(0, dot), body: caption.slice(dot + 2) }
  const mid = caption.indexOf(' · ')
  if (mid > 0) return { title: caption.slice(0, mid), body: caption.slice(mid + 3) }
  return { title: caption, body: '' }
}

/**
 * The screens, told by scrolling: on desktop the list and stage stay pinned while the section scrolls,
 * and each stretch of scroll moves to the next screen (the stage cross-fades). Clicking a name scrolls
 * to its screen; arrow keys move too. On phones, a swipeable row instead.
 */
function Screens({ shots }: { shots: Shot[] }) {
  const still = useReducedMotion() ?? false
  const [active, setActive] = useState(0)
  const track = useRef<HTMLDivElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const n = shots.length
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', p => {
    const next = Math.min(n - 1, Math.max(0, Math.floor(p * n)))
    setActive(current => (current === next ? current : next))
  })
  const shot = shots[active]
  const tall = (s: Shot) => s.height > s.width

  /** Scroll the page to the middle of a screen's stretch. */
  const goTo = (i: number) => {
    const el = track.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const start = window.scrollY + rect.top
    const distance = rect.height - window.innerHeight
    window.scrollTo({ top: start + distance * ((i + 0.5) / n), behavior: still ? 'auto' : 'smooth' })
  }
  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = Math.min(n - 1, Math.max(0, active + step))
    goTo(next)
    tabs.current[next]?.focus()
  }

  return (
    <>
      {/* Desktop: a pinned list and stage, advanced by scrolling */}
      <div ref={track} className="relative mt-10 hidden lg:block" style={{ height: `calc(${n} * 38vh + 100svh)` }}>
        {/* Pinned for the whole stretch and centred in the window (clear of the nav), so no empty band shows beneath it. */}
        <div className="sticky top-0 flex h-svh items-center pt-20 pb-8">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
          <div role="tablist" aria-label="Screens" aria-orientation="vertical" onKeyDown={onKeyDown} className="flex flex-col gap-1">
            {shots.map((s, i) => {
              const { title, body } = splitCaption(s.caption)
              const selected = i === active
              return (
                <button key={s.src} ref={el => { tabs.current[i] = el }} type="button" role="tab" id={`screen-tab-${i}`} aria-selected={selected} aria-controls="screen-stage" tabIndex={selected ? 0 : -1}
                  onClick={() => goTo(i)}
                  className={`rounded-xl px-4 py-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${selected ? 'bg-studio' : 'hover:bg-studio/60'}`}>
                  <span className="flex items-center gap-2.5">
                    <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full transition-colors duration-150 ${selected ? 'bg-(--accent)' : 'bg-hairline'}`} />
                    <span className={`text-[15px] font-semibold transition-colors duration-150 ${selected ? 'text-ink' : 'text-ink-2'}`}>{title}</span>
                  </span>
                  {body && (
                    <span className={`grid pl-4 transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${selected ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                      <span className="overflow-hidden"><span className="mt-1 block text-[13.5px] leading-relaxed text-ink-2">{body}</span></span>
                    </span>
                  )}
                </button>
              )
            })}
            {/* where you are in the sequence */}
            <div aria-hidden="true" className="mt-4 ml-4 h-[2px] w-24 overflow-hidden rounded-full bg-hairline">
              <motion.span className="block h-full origin-left bg-(--accent)" style={{ scaleX: scrollYProgress }} />
            </div>
          </div>
          <div id="screen-stage" role="tabpanel" aria-labelledby={`screen-tab-${active}`} className="relative grid aspect-[16/10] max-h-[calc(100svh-8rem)] place-items-center overflow-hidden rounded-2xl bg-studio p-6 xl:p-8">
            <AnimatePresence mode="popLayout" initial={false}>
              {tall(shot) ? (
                // Phone screens sit in a phone, full height, so they read as phone screens and not as a zoomed crop.
                <motion.div key={shot.src}
                  initial={still ? false : { opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={still ? undefined : { opacity: 0, y: -24, scale: 0.98 }}
                  transition={{ duration: 0.35, ease }}
                  className="absolute inset-6 flex justify-center xl:inset-8">
                  <div style={{ aspectRatio: `${shot.width} / ${shot.height}` }} className="h-full max-w-full rounded-[36px] bg-[#1c1c1e] p-[6px] shadow-[0_24px_48px_-24px_rgb(0_0_0/0.45)]">
                    <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} decoding="async" className="size-full rounded-[30px] bg-black object-cover object-top" />
                  </div>
                </motion.div>
              ) : (
                <motion.img key={shot.src} src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} decoding="async"
                  initial={still ? false : { opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={still ? undefined : { opacity: 0, y: -24, scale: 0.98 }}
                  transition={{ duration: 0.35, ease }}
                  className="max-h-full w-auto max-w-full rounded-xl object-contain shadow-[0_24px_48px_-24px_rgb(0_0_0/0.4)] ring-1 ring-black/[0.06]" />
              )}
            </AnimatePresence>
          </div>
        </div>
        </div>
        {/* preload the rest so each change is instant */}
        <div aria-hidden="true" className="hidden">{shots.map(s => <img key={s.src} src={s.src} alt="" loading="lazy" />)}</div>
      </div>

      {/* Phones and tablets: a swipeable row */}
      <ul className="-mx-5 mt-8 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:hidden">
        {shots.map(s => {
          const { title, body } = splitCaption(s.caption)
          return (
            <li key={s.src} className={`shrink-0 snap-start ${tall(s) ? 'w-[60%] sm:w-[34%]' : 'w-[85%] sm:w-[70%]'}`}>
              <div className="grid place-items-center rounded-2xl bg-studio p-3">
                <img src={s.src} alt={s.alt} width={s.width} height={s.height} loading="lazy" decoding="async" className="h-auto w-full rounded-lg ring-1 ring-black/[0.06]" />
              </div>
              <p className="mt-3 text-[14px] font-semibold">{title}</p>
              {body && <p className="mt-0.5 text-[13px] leading-relaxed text-ink-2">{body}</p>}
            </li>
          )
        })}
      </ul>
    </>
  )
}

function Spec({ label, children, i = 0 }: { label: string; children: React.ReactNode; i?: number }) {
  const still = useReducedMotion() ?? false
  return (
    <motion.div {...rise(still, i + 2)} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4 border-b border-hairline py-4">
      <dt className="text-ink-2">{label}</dt>
      <dd>{children}</dd>
    </motion.div>
  )
}

/** Projects without a promo open on their project preview. */
function WorkStage({ project }: { project: PortfolioProject }) {
  const mobile = project.previewMode === 'mobile'
  const previewAlt = project.previewAlt ?? `${project.name} main screen`
  return (
    <section
      aria-label={`${project.name} preview`}
      className="bg-studio pt-24 pb-16 sm:pt-28 sm:pb-20"
      style={project.previewTint ? { backgroundColor: `var(--pastel-${project.previewTint})` } : undefined}
    >
      <div className="wrap">
        {mobile ? (
          <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-[44px] bg-[#1c1c1e] p-[8px] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.45)]">
            <img src={project.preview} width={project.previewWidth} height={project.previewHeight} alt={previewAlt} className="aspect-[430/932] w-full rounded-[36px] object-cover object-top" />
          </div>
        ) : (
          <div className="mx-auto max-w-[1180px] overflow-hidden rounded-2xl bg-white shadow-[0_40px_80px_-30px_rgb(0_0_0/0.4)] ring-1 ring-black/[0.06]">
            <img src={project.preview} width={project.previewWidth} height={project.previewHeight} alt={previewAlt} className="max-h-[78vh] w-full object-cover object-top" />
          </div>
        )}
      </div>
    </section>
  )
}

/** The challenge, set large; each word darkens as it scrolls past, like reading along. */
function ReadAlong({ text }: { text: string }) {
  const still = useReducedMotion() ?? false
  const ref = useRef<HTMLHeadingElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.6'] })
  const words = text.split(/\s+/)
  return (
    <h2 ref={ref} aria-label={text} className="max-w-[24ch] text-[clamp(1.9rem,4.2vw,3.6rem)] leading-[1.14] font-bold tracking-[-0.03em] text-balance">
      {words.map((word, i) => (
        <Word key={`${word}-${i}`} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} still={still}>{word}</Word>
      ))}
    </h2>
  )
}

function Word({ children, progress, range, still }: { children: string; progress: MotionValue<number>; range: [number, number]; still: boolean }) {
  const opacity = useTransform(progress, range, still ? [1, 1] : [0.55, 1])
  return <><motion.span aria-hidden="true" style={{ opacity }}>{children}</motion.span>{' '}</>
}

/** Clay art: the project's own illustration beside the challenge, never UI. */
function ClayArt({ src }: { src: string }) {
  return (
    <div className="mx-auto flex w-full max-w-[20rem] justify-center lg:mx-0 lg:justify-end">
      <img src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" draggable={false} className="h-auto max-w-full select-none" />
    </div>
  )
}

/** Real figures only, set as type on a hairline, with where each comes from. */
function Figures({ stats }: { stats: NonNullable<PortfolioProject['stats']> }) {
  const still = useReducedMotion() ?? false
  return (
    <dl className="mt-10 grid gap-x-10 gap-y-10 border-t border-hairline pt-8 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, i) => (
        <motion.div {...rise(still, i)} key={stat.label}>
          <dd className="text-[clamp(2.5rem,4.2vw,3.5rem)] leading-none font-bold tracking-[-0.035em] tabular-nums">
            <CountUp value={stat.value} decimals={stat.decimals ?? 0} delay={i * 0.08} /><span className="text-[0.4em] font-semibold tracking-[-0.01em] text-ink-2">{stat.suffix}</span>
          </dd>
          <dt className="mt-3 text-[15px] font-semibold">{stat.label}</dt>
          {stat.note && <p className="mt-1 max-w-[32ch] text-[14px] leading-relaxed text-ink-2">{stat.note}</p>}
        </motion.div>
      ))}
    </dl>
  )
}

/** Each chart in its own block: what it shows and where the numbers come from, then the chart. */
function Charts({ charts }: { charts: ProjectChart[] }) {
  return (
    <div className="mt-20 space-y-20 sm:space-y-24">
      {charts.map(chart => (
        <figure key={chart.title} className="grid gap-x-16 gap-y-8 border-t border-hairline pt-10 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
          <figcaption>
            <h3 className="text-[clamp(1.3rem,2vw,1.6rem)] leading-[1.2] font-bold tracking-[-0.02em]">{chart.title}</h3>
            <p className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-ink-2">{chart.caption}</p>
          </figcaption>
          <ChartPlot chart={chart} />
        </figure>
      ))}
    </div>
  )
}

function ChartPlot({ chart }: { chart: ProjectChart }) {
  const ref = useRef<HTMLDivElement>(null)
  const nearby = useInView(ref, { once: true, margin: '240px 0px' })
  const horizontal = chart.type !== 'radial' && chart.layout === 'horizontal'
  const placeholder = (
    <div
      aria-hidden="true"
      className={chart.type === 'radial' ? 'mx-auto aspect-square w-full max-w-[260px]' : horizontal ? 'w-full' : 'aspect-[16/9] w-full'}
      style={horizontal ? { height: Math.max(220, (chart.data?.length ?? 0) * 36) } : undefined}
    />
  )

  return (
    <div ref={ref} className="rounded-2xl bg-studio p-6 sm:p-8">
      {nearby ? <Suspense fallback={placeholder}><ProjectChartGraphic chart={chart} /></Suspense> : placeholder}
    </div>
  )
}

/** Steps on one track. The order is the information, so the steps are numbered; the track draws in once. */
function FlowTrack({ steps }: { steps: { label: string; detail: string }[] }) {
  const still = useReducedMotion() ?? false
  const ref = useRef<HTMLOListElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const n = steps.length
  return (
    <ol ref={ref} style={{ '--n': n } as React.CSSProperties} className="relative mt-12 grid gap-8 md:[grid-template-columns:repeat(var(--n),minmax(0,1fr))] md:gap-6">
      <span aria-hidden="true" className="absolute top-[5px] right-0 left-0 hidden h-px bg-hairline md:block" />
      <motion.span aria-hidden="true" initial={{ scaleX: still ? 1 : 0 }} animate={{ scaleX: inView || still ? 1 : 0 }} transition={{ duration: 1.1, ease }}
        className="absolute top-[5px] right-0 left-0 hidden h-px origin-left bg-(--accent) md:block" />
      <span aria-hidden="true" className="absolute top-1 bottom-1 left-[5px] w-px bg-(--accent) md:hidden" />
      {steps.map((step, i) => (
        <motion.li key={step.label}
          initial={still ? { opacity: 0 } : { opacity: 0, y: 12, filter: 'blur(4px)' }}
          animate={inView || still ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined}
          transition={{ duration: 0.5, ease: arrive, delay: still ? 0 : 0.15 + (i / Math.max(1, n - 1)) * 0.95 }}
          className="relative pl-8 md:pl-0">
          <span aria-hidden="true" className="absolute top-0 left-0 size-[11px] rounded-full border-2 border-(--accent) bg-canvas md:static md:block" />
          <p className="text-[13px] text-ink-2 tabular-nums md:mt-5">Step {i + 1}</p>
          <p className="mt-1 text-[19px] font-semibold tracking-[-0.015em]">{step.label}</p>
          <p className="mt-1.5 max-w-[24ch] text-[14px] leading-relaxed text-ink-2">{step.detail}</p>
        </motion.li>
      ))}
    </ol>
  )
}

/** The heading every case-study section opens with. */
function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} className="text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.1] font-bold tracking-[-0.03em]">{children}</h2>
}

/** The process in order: a numbered list, each step with what was done and the tool it was done in. */
function ProcessSteps({ steps }: { steps: { label: string; detail: string; tool?: string }[] }) {
  const still = useReducedMotion() ?? false
  return (
    <ol className="mt-10 border-t border-hairline">
      {steps.map((step, i) => (
        <motion.li {...rise(still, i)} key={step.label} className="grid gap-x-10 gap-y-2 border-b border-hairline py-7 md:grid-cols-[4rem_minmax(0,16rem)_minmax(0,1fr)_auto] md:items-baseline">
          <span className="text-[15px] font-semibold text-(--accent) tabular-nums">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="text-[19px] font-semibold tracking-[-0.015em]">{step.label}</h3>
          <p className="max-w-[56ch] text-[15px] leading-relaxed text-ink-2">{step.detail}</p>
          {step.tool && <span className="w-max rounded-lg bg-studio px-2.5 py-1 text-[13px] font-medium">{step.tool}</span>}
        </motion.li>
      ))}
    </ol>
  )
}

/** Full-length screens can be scrolled within their cards. */
function ProcessScreens({ screens }: { screens: NonNullable<NonNullable<PortfolioProject['process']>['screens']> }) {
  const still = useReducedMotion() ?? false
  return (
    <ul aria-label="Screens from the design" className="-mx-5 mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
      {screens.map((screen, i) => (
        <motion.li {...rise(still, i)} key={screen.src} className="w-[min(68vw,260px)] shrink-0 snap-start lg:w-auto">
          <figure>
            <div
              role="region"
              aria-label={screen.caption}
              tabIndex={0}
              className="h-[460px] overflow-y-auto rounded-[28px] bg-studio ring-1 ring-hairline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent) sm:h-[520px]"
            >
              <img
                src={screen.src}
                alt={screen.alt}
                width={screen.width}
                height={screen.height}
                loading="lazy"
                decoding="async"
                className="h-auto w-full"
              />
            </div>
            <figcaption className="mt-3 text-[15px] font-medium">{screen.caption}</figcaption>
          </figure>
        </motion.li>
      ))}
    </ul>
  )
}

/** The system as a stack, top (what you see) to bottom (where the work happens), joined by one line. */
function LayerDiagram({ layers }: { layers: { name: string; items: string[] }[] }) {
  const still = useReducedMotion() ?? false
  const ref = useRef<HTMLOListElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const n = layers.length
  return (
    <ol ref={ref} className="relative mt-10">
      <motion.span aria-hidden="true" initial={{ scaleY: still ? 1 : 0 }} animate={{ scaleY: inView || still ? 1 : 0 }} transition={{ duration: 1, ease: arrive }}
        className="absolute top-6 bottom-6 left-[11px] w-px origin-top bg-(--accent)" />
      {layers.map((layer, i) => (
        <motion.li key={layer.name}
          initial={still ? { opacity: 0 } : { opacity: 0, x: -10 }}
          animate={inView || still ? { opacity: 1, x: 0 } : undefined}
          transition={{ duration: 0.45, ease: arrive, delay: still ? 0 : 0.1 + (i / Math.max(1, n - 1)) * 0.8 }}
          className="relative grid gap-3 py-5 pl-10 sm:grid-cols-[12rem_minmax(0,1fr)] sm:items-center">
          <span aria-hidden="true" className={`absolute top-[26px] left-[6px] size-[11px] rounded-full ${i === 0 ? 'bg-(--accent)' : 'border-2 border-(--accent) bg-canvas'} sm:top-1/2 sm:-translate-y-1/2`} />
          <p className="text-[17px] font-semibold tracking-[-0.01em]">{layer.name}</p>
          <ul className="flex flex-wrap gap-2">
            {layer.items.map(item => <li key={item} className="rounded-lg bg-studio px-3 py-1.5 text-[14px]">{item}</li>)}
          </ul>
        </motion.li>
      ))}
    </ol>
  )
}

/** One large link to the next case study, a smaller one back to the previous. */
function NextProject({ next, prev }: { next: PortfolioProject; prev: PortfolioProject }) {
  const footerLink = 'press group inline-flex min-h-11 items-center gap-1.5 rounded-lg font-semibold text-ink-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus sm:gap-2.5'
  const clayIcon = 'size-8 shrink-0 object-contain sm:size-11'
  return (
    <nav aria-label="More projects" className="border-t border-hairline">
      <div className="wrap pt-20 pb-8 sm:pt-28 sm:pb-10">
        <a href={projectDetailUrl(next)} className="group grid items-center gap-8 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-focus md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div>
            <p className="text-[15px] text-ink-2">Next case study</p>
            <p className="mt-2 inline-flex items-center gap-3 text-[clamp(2.25rem,5vw,4rem)] leading-[1.02] font-bold tracking-[-0.035em]">
              {next.name}
              <ArrowRight aria-hidden="true" className="size-[0.6em] transition-transform duration-200 ease-out group-hover:translate-x-1.5" strokeWidth={2} />
            </p>
            <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-ink-2">{next.description}</p>
          </div>
          <div className="flex h-[260px] justify-center overflow-hidden rounded-2xl bg-studio">
            <img src={next.preview} alt="" aria-hidden="true" loading="lazy" decoding="async"
              className={`object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.02] motion-reduce:transition-none ${next.previewMode === 'mobile' ? 'mt-8 w-[170px] rounded-t-[26px] shadow-[0_20px_40px_-20px_rgb(0_0_0/0.35)]' : 'h-full w-full'}`} />
          </div>
        </a>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-hairline pt-4 text-[14px] sm:mt-10 sm:pt-5">
          <a href={projectDetailUrl(prev)} className={footerLink}>
            <ArrowLeft size={15} aria-hidden="true" className="shrink-0" />
            {prev.navigationIcon && <img src={prev.navigationIcon} alt="" loading="lazy" decoding="async" className={clayIcon} />}
            <span>{prev.name}</span>
          </a>
          <a href="/projects/" className={footerLink}>
            <img src="/assets/projects/clay-grid.webp" alt="" loading="lazy" decoding="async" className={clayIcon} />
            <span>All projects</span><ArrowRight size={15} aria-hidden="true" className="shrink-0" />
          </a>
        </div>
      </div>
    </nav>
  )
}

function CountUp({ value, decimals, delay }: { value: number; decimals: number; delay: number }) {
  const still = useReducedMotion() ?? false
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (still) { el.textContent = value.toFixed(decimals); return }
    if (!inView) return
    const controls = animate(0, value, { duration: 1.4, delay, ease, onUpdate: v => { el.textContent = v.toFixed(decimals) } })
    return () => controls.stop()
  }, [inView, still, value, decimals, delay])
  return <span ref={ref}>{still ? value.toFixed(decimals) : (0).toFixed(decimals)}</span>
}

/**
 * The promo fills the screen when the page opens and autoplays once, with no player controls:
 * only a "Skip to details" pill. When it ends it dims and invites the visitor down. Scrolling toward
 * the details shrinks the stage into a rounded card and fades it back, so the details rise over it.
 * Reduced motion: no autoplay and no scroll effect.
 */
function PromoStage({ project }: { project: PortfolioProject }) {
  const still = useReducedMotion() ?? false
  const video = project.video!
  const label = video.label?.toLowerCase() ?? 'promo'
  const ref = useRef<HTMLVideoElement>(null)
  const stage = useRef<HTMLElement>(null)
  const inView = useInView(stage, { amount: 0.35 })
  const [ended, setEnded] = useState(still)
  const [intro, setIntro] = useState(true)

  const { scrollYProgress } = useScroll({ target: stage, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], still ? [1, 1] : [1, 0.82])
  const radius = useTransform(scrollYProgress, [0, 0.5], still ? [0, 0] : [0, 16])
  // Gone entirely by the time the title reaches the top, so no shrunken strip is left above it.
  const opacity = useTransform(scrollYProgress, [0, 0.6], still ? [1, 1] : [1, 0])
  const y = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [0, 120])
  const [scrolled, setScrolled] = useState(false)
  const [gone, setGone] = useState(false)
  useMotionValueEvent(scrollYProgress, 'change', p => {
    setScrolled(p > 0.04)
    setGone(!still && p >= 0.6)
  })

  useEffect(() => {
    const el = ref.current
    if (!el || still) return
    el.play().catch(() => {})
    const t = window.setTimeout(() => setIntro(false), 2600)
    return () => window.clearTimeout(t)
  }, [still])

  // Scrolling the promo out of view pauses it; coming back resumes it unless it has finished.
  // (useInView starts false before its first measurement, so only pause after it has been seen.)
  const seen = useRef(false)
  useEffect(() => {
    const el = ref.current
    if (!el || still || ended) return
    if (inView) { seen.current = true; el.play().catch(() => {}) }
    else if (seen.current) el.pause()
  }, [inView, still, ended])

  const replay = () => { const el = ref.current; if (!el) return; setEnded(false); el.currentTime = 0; el.play().catch(() => {}) }
  const toDetails = () => document.getElementById('details')?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' })

  return (
    <section ref={stage} aria-label={`${project.name} ${label}`} className="relative h-[min(100svh,calc(62.5vw+9rem))] bg-canvas sm:h-svh sm:min-h-[460px]">
      <motion.div style={{ scale, borderRadius: radius, opacity, y }} className={`absolute inset-0 origin-top overflow-hidden bg-black text-white will-change-transform ${gone ? 'invisible' : ''}`}>
        <video
          ref={ref}
          muted
          playsInline
          autoPlay={!still}
          preload={still ? 'none' : 'auto'}
          poster={video.poster ?? project.preview}
          aria-label={`${project.name} ${label} video`}
          onEnded={() => setEnded(true)}
          className={`absolute inset-0 size-full object-contain transition-[opacity,filter] duration-700 motion-reduce:transition-none ${ended ? 'opacity-35 blur-[2px]' : 'opacity-100'}`}
        >
          {video.webm && <source src={video.webm} type="video/webm" />}
          <source src={video.src} type="video/mp4" />
        </video>

        {/* Opening label */}
        <AnimatePresence>
          {intro && !ended && (
            <motion.p key="intro" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}
              className="absolute top-6 left-20 rounded-full bg-black/45 px-3.5 py-2 text-[13px] font-medium text-white/85 backdrop-blur-md sm:top-8 sm:left-24">
              Now playing · {project.name} {label}
            </motion.p>
          )}
        </AnimatePresence>

        {/* While it plays: one quiet way out */}
        <AnimatePresence>
          {!ended && !scrolled && (
            <motion.button key="skip" type="button" onClick={toDetails}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { delay: still ? 0 : 1.2, duration: 0.5, ease } }} exit={{ opacity: 0, y: 10, transition: { duration: 0.2, ease } }}
              className="press absolute bottom-6 left-1/2 inline-flex min-h-11 -translate-x-1/2 items-center gap-2 rounded-full bg-black/45 px-5 text-[14px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-md hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:bottom-8">
              Skip to details<ArrowDown size={16} aria-hidden="true" className="case-nudge" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* End card: point the visitor down to the details */}
        <AnimatePresence>
          {ended && (
            <motion.div key="end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }}
              className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <motion.p initial={still ? false : { opacity: 0, y: 16, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.15, duration: 0.7, ease }}
                className="text-[13px] font-medium tracking-[0.08em] text-white/60 uppercase">{project.category}</motion.p>
              <motion.h2 initial={still ? false : { opacity: 0, y: 20, filter: 'blur(14px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.25, duration: 0.8, ease }}
                className="mt-3 text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.98] font-bold tracking-[-0.045em]">{project.name}</motion.h2>
              <motion.p initial={still ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.6, ease }}
                className="mt-4 max-w-[40ch] text-[clamp(1rem,1.5vw,1.2rem)] text-white/70">Scroll down for the story, the design decisions and the screens.</motion.p>
              <motion.div initial={still ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.5, ease }} className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button type="button" onClick={toDetails} className="press inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                  Scroll for the details<ArrowDown size={17} aria-hidden="true" className="case-nudge" />
                </button>
                <button type="button" onClick={replay} className="press inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-[15px] font-semibold text-white ring-1 ring-white/30 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                  <RotateCcw size={16} aria-hidden="true" />{still ? 'Play' : 'Replay'}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}

/** A thin bar along the top that fills as you read. */
function ReadingProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 })
  return <motion.div aria-hidden="true" style={{ scaleX }} className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-(--accent)" />
}

function NotFound() {
  return (
    <main id="main" className="wrap section-y text-ink">
      <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-bold tracking-[-0.04em]">Project not found</h1>
      <p className="type-body mt-4">That project link doesn’t match any project.</p>
      <a href="/projects/" className="press mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-semibold text-canvas">View all projects<ArrowRight size={15} aria-hidden="true" /></a>
    </main>
  )
}
