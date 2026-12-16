import { scrollReveal } from '@/lib/scrollReveal'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate, motion, useDragControls, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetOverlay, SheetTitle } from '@/components/ui/sheet'
import { portfolioProjects, sampleCaseStudies, type PortfolioProject } from '@/data/projects'
import { useScrollLock } from '@/lib/useScrollLock'
import SectionHead from './SectionHead'
import AnimatedTitle from './AnimatedTitle'

const TINTS = ['sky', 'peach', 'sand', 'sage', 'mist', 'peach']

type OpenProject = (project: PortfolioProject, trigger: HTMLButtonElement) => void

function useProjectDrawer() {
  const [selected, setSelected] = useState<PortfolioProject | null>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const open: OpenProject = (project, element) => {
    trigger.current = element
    setSelected(project)
  }
  return { selected, setSelected, trigger, open }
}

export default function SelectedWork() {
  const still = useReducedMotion() ?? false
  const drawer = useProjectDrawer()
  return (
    <section id="work" aria-labelledby="work-title" className="section-y scroll-mt-20 bg-canvas text-ink">
      <div className="wrap">
        <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead id="work-title" title="Selected work" lead="A selection of my product designs. Open a project to explore the screens and the thinking behind them." />
          <Button asChild variant="outline" className="min-h-11 shrink-0 rounded-full px-5 font-semibold">
            <motion.a {...scrollReveal(still, 0.1)} href="/projects/">View all projects<ArrowRight aria-hidden="true" strokeWidth={1.75} /></motion.a>
          </Button>
        </div>
        <ul aria-label="Featured projects" className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:mt-16 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-10">
          {bentoOrder().map(project => <BentoTile key={project.id} project={project} index={portfolioProjects.indexOf(project)} onOpen={drawer.open} />)}
        </ul>
      </div>
      <ProjectDrawer {...drawer} />
    </section>
  )
}

/*
 * Bento layout, desktop (12 columns): wide + narrow rows that alternate sides, then two halves.
 * Phones stack in this order; tablets use two equal columns.
 */
/** lag: how much later a tile lands than the first tile of its row. */
type BentoSlot = { span: string; height: string; feature?: boolean; lag?: number }
const BENTO: Record<string, BentoSlot> = {
  harmonia: { span: 'lg:col-span-7', height: 'lg:h-[520px]', feature: true },
  'gym-app': { span: 'lg:col-span-5', height: 'lg:h-[520px]', lag: 0.12 },
  'retailer-app': { span: 'lg:col-span-5', height: 'lg:h-[520px]' },
  layacut: { span: 'lg:col-span-7', height: 'lg:h-[520px]', feature: true, lag: 0.12 },
  'task-management': { span: 'lg:col-span-7', height: 'lg:h-[520px]', feature: true },
  m3ta: { span: 'lg:col-span-5', height: 'lg:h-[520px]', lag: 0.12 },
  'sasto-loan': { span: 'lg:col-span-6', height: 'lg:h-[520px]' },
  lumbini: { span: 'lg:col-span-6', height: 'lg:h-[520px]', lag: 0.12 },
}
const BENTO_ORDER = ['harmonia', 'gym-app', 'retailer-app', 'layacut', 'task-management', 'm3ta', 'sasto-loan', 'lumbini']

const TILE_COPY: Record<string, string> = {
  harmonia: 'A home for your music, from the first import to the next playlist.',
  layacut: 'Footage, music and a multitrack timeline. One editing workspace.',
  'gym-app': 'Your next workout. Your progress. A little momentum.',
  'retailer-app': 'A clearer view of products, points and rewards.',
  'task-management': 'From backlog to done, with the whole team in view.',
  m3ta: 'A clearer home for your crypto wallet.',
  'sasto-loan': 'Compare the options. Understand the numbers.',
  lumbini: 'Turning sector data into a clearer picture of progress.',
}


function bentoOrder() {
  const rank = (id: string) => (BENTO_ORDER.includes(id) ? BENTO_ORDER.indexOf(id) : BENTO_ORDER.length)
  return [...portfolioProjects].sort((a, b) => rank(a.id) - rank(b.id))
}

function BentoTile({ project, index, onOpen }: { project: PortfolioProject; index: number; onOpen: OpenProject }) {
  const slot = BENTO[project.id] ?? { span: 'lg:col-span-6', height: 'lg:h-[520px]' }
  const mobile = project.previewMode === 'mobile'
  const dark = project.id === 'harmonia' || project.id === 'layacut'
  const still = useReducedMotion() ?? false
  const lag = slot.lag ?? 0

  return (
    <li id={`work-${project.id}`} className={`scroll-mt-24 ${slot.span}`}>
      <motion.button
        initial={still ? false : { transform: 'translateY(14px)', opacity: 0.78 }}
        whileInView={still ? undefined : { transform: 'translateY(0px)', opacity: 1 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ delay: lag * 0.5, duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        style={{ background: dark ? (project.id === 'harmonia' ? '#201c15' : '#17191b') : `var(--pastel-${TINTS[index % TINTS.length]})` }}
        type="button"
        aria-haspopup="dialog"
        aria-label={`${project.name}: open project details`}
        onClick={event => onOpen(project, event.currentTarget)}
        className={`group relative flex h-[440px] w-full flex-col overflow-hidden rounded-[28px] text-left ring-1 ring-black/[0.04] transition-shadow duration-300 hover:shadow-[0_24px_48px_-28px_rgb(0_0_0/0.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus motion-reduce:transition-none sm:h-[480px] ${slot.height}`}
      >
        {/* Copy */}
        <div className="relative z-10 flex items-start justify-between gap-2 p-5 pb-6 sm:gap-4 sm:p-8 lg:p-10">
          <div className="min-w-0">
            <span className={`flex flex-wrap items-center gap-2 text-[13px] font-medium tracking-[0.02em] ${dark ? 'text-white/75' : 'text-ink-2'}`}>
              {project.category}
              <span aria-hidden="true" className={`size-1 rounded-full ${dark ? 'bg-white/25' : 'bg-ink/25'}`} />{mobile ? 'Mobile app' : project.platform ? 'Desktop app' : 'Web design'}
              {project.video && <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-0.5 text-[13px] font-semibold text-ink"><Play size={11} fill="currentColor" aria-hidden="true" />Promo</span>}
            </span>
            <h3 className={`mt-3 font-semibold tracking-[-0.035em] ${dark ? 'text-white' : 'text-ink'} ${slot.feature ? 'text-[clamp(1.5rem,2.4vw,2.125rem)] leading-[1.1]' : 'type-title'}`}>{project.name}</h3>
            <p className={`mt-3 max-w-[42ch] text-[14px] leading-[1.65] ${dark ? 'text-white/65' : 'text-ink-2'}`}>{TILE_COPY[project.id] ?? project.description}</p>
          </div>
          <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full border transition-colors duration-300 motion-reduce:transition-none sm:size-10 ${dark ? 'border-white/15 bg-white/5 text-white group-hover:bg-white group-hover:text-ink' : 'border-black/5 bg-white/65 text-ink group-hover:bg-ink group-hover:text-white'}`}>
            <ArrowUpRight size={18} strokeWidth={1.75} />
          </span>
        </div>

        {/* Phone previews crop naturally; desktop windows retain a consistent inset. */}
        <div className="relative min-h-0 flex-1">
          {mobile ? (
            <div className="absolute top-2 left-1/2 w-[52%] max-w-[220px] min-w-[160px] -translate-x-1/2 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-3 motion-reduce:transition-none">
              <div className="overflow-hidden rounded-[30px] bg-[#1c1c1e] p-[6px] shadow-[0_24px_48px_-20px_rgb(0_0_0/0.45)]">
                <ProjectMedia project={project} className="aspect-[430/932] w-full rounded-[25px] object-cover object-top" />
              </div>
            </div>
          ) : (
            <div className="absolute inset-x-6 top-0 bottom-6 flex transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-1 motion-reduce:transition-none sm:inset-x-8 sm:bottom-8 lg:inset-x-10 lg:bottom-10">
              <div className={`flex min-h-0 w-full flex-col overflow-hidden rounded-[12px] shadow-[0_24px_48px_-24px_rgb(0_0_0/0.4)] ring-1 ${dark ? 'bg-[#101113] ring-white/10' : 'bg-white ring-black/[0.06]'}`}>
                <div aria-hidden="true" className="flex h-7 shrink-0 items-center gap-1.5 border-b border-black/[0.06] bg-[#fafafa] px-3">
                  <span className="size-2 rounded-full bg-[#ff5f57]" /><span className="size-2 rounded-full bg-[#febc2e]" /><span className="size-2 rounded-full bg-[#28c840]" />
                </div>
                <ProjectMedia project={project} className={`min-h-0 w-full flex-1 ${project.id === 'sasto-loan' ? 'object-cover object-top' : 'object-contain object-center'}`} />
              </div>
            </div>
          )}
        </div>
      </motion.button>
    </li>
  )
}

/**
 * Tile media: the promo video when a project has one, otherwise the screenshot.
 * The video loads only near the viewport, plays only while mostly visible, and never autoplays
 * for visitors who prefer reduced motion (they see the poster).
 */
function ProjectMedia({ project, className }: { project: PortfolioProject; className: string }) {
  const still = useReducedMotion() ?? false
  const ref = useRef<HTMLVideoElement>(null)
  const video = project.video

  useEffect(() => {
    const el = ref.current
    if (!el || still) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.5) {
        el.preload = 'auto'
        el.play().catch(() => {})
      } else {
        el.pause()
      }
    }, { threshold: [0, 0.5] })
    io.observe(el)
    return () => io.disconnect()
  }, [still, video?.src])

  if (!video) {
    return <img src={project.preview} width={project.previewWidth} height={project.previewHeight} alt={`${project.name} interface design`} loading="lazy" decoding="async" className={className} />
  }
  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      poster={video.poster ?? project.preview}
      aria-label={`${project.name} promo video`}
      className={className}
    >
      {video.webm && <source src={video.webm} type="video/webm" />}
      <source src={video.src} type="video/mp4" />
    </video>
  )
}

function ProjectCard({ project, index, onOpen }: { project: PortfolioProject; index: number; onOpen: OpenProject }) {
  const still = useReducedMotion() ?? false
  return (
    <motion.li {...scrollReveal(still)} id={`work-${project.id}`} className="scroll-mt-24">
      <button type="button" aria-haspopup="dialog" aria-label={`${project.name}: open project details`} onClick={event => onOpen(project, event.currentTarget)}
        className="group block w-full rounded-[24px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus">
        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[24px] p-6 sm:p-8" style={{ background: `var(--pastel-${TINTS[index % TINTS.length]})` }}>
          <div className={`overflow-hidden bg-white shadow-[0_20px_40px_-20px_rgb(0_0_0/0.3)] transition-transform duration-300 group-hover:scale-[1.025] motion-reduce:transition-none ${project.previewMode === 'mobile' ? 'h-full aspect-[430/932] max-w-[75%] rounded-[20px] ring-[5px] ring-[#252527]' : 'aspect-[16/10] w-full rounded-[8px] ring-1 ring-black/5'}`}>
            <img src={project.preview} width={project.previewWidth} height={project.previewHeight} alt={`${project.name} interface design`} loading="lazy" decoding="async" className="size-full object-cover object-top" />
          </div>
          <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-2 text-[13px] font-semibold text-ink shadow-sm">View project<ArrowUpRight size={14} aria-hidden="true" /></span>
        </div>
        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="type-title inline-flex items-center gap-2 text-ink">{project.name}<ArrowUpRight size={17} strokeWidth={1.75} aria-hidden="true" className="text-ink-3" /></h3>
          <span className="type-meta">{project.category}</span>
        </div>
        <p className="type-small mt-2 max-w-[56ch] text-ink-2">{project.description}</p>
      </button>
    </motion.li>
  )
}

export function ProjectArchive() {
  const still = useReducedMotion() ?? false
  const drawer = useProjectDrawer()
  const [category, setCategory] = useState('All')
  const categories = ['All', ...new Set(portfolioProjects.map(project => project.category))]
  const projects = category === 'All' ? portfolioProjects : portfolioProjects.filter(project => project.category === category)
  return (
    <main aria-labelledby="archive-title" className="bg-canvas text-ink">
      <div className="wrap section-y">
        <AnimatedTitle as="h1" id="archive-title" title="All projects" className="text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.98] font-bold tracking-[-0.05em]" />
        <motion.p {...scrollReveal(still, 0.08)} className="type-body mt-5 max-w-[56ch]">Explore my product designs. Open a project for screens and a case-study overview.</motion.p>
        <motion.div {...scrollReveal(still, 0.14)} role="group" aria-label="Filter projects by category" className="mt-10 flex flex-wrap gap-2">
          {categories.map(item => <Button key={item} variant="outline" aria-pressed={category === item} aria-controls="project-list" onClick={() => setCategory(item)} className="min-h-11 rounded-full px-4 font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">{item}</Button>)}
        </motion.div>
        <p role="status" className="type-meta mt-6">Showing {projects.length} of {portfolioProjects.length} projects</p>
        <ul id="project-list" className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-2">
          {projects.map(project => <ProjectCard key={project.id} project={project} index={portfolioProjects.indexOf(project)} onOpen={drawer.open} />)}
        </ul>
      </div>
      <ProjectDrawer {...drawer} />
    </main>
  )
}

function ProjectDrawer({ selected: project, setSelected, trigger }: ReturnType<typeof useProjectDrawer>) {
  const scroller = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const closing = useRef(false)
  const wasOpen = useRef(false)
  const activeAnim = useRef<ReturnType<typeof animate> | null>(null)
  const still = useReducedMotion() ?? false
  useScrollLock(Boolean(project))
  const dragY = useMotionValue(0)
  const dragControls = useDragControls()
  useEffect(() => {
    if (still) scroller.current?.querySelectorAll('video').forEach(video => video.pause())
  }, [still, project])
  const overlayOpacity = useTransform(dragY, v => {
    const h = panel.current?.offsetHeight || (typeof window !== 'undefined' ? window.innerHeight : 700)
    return Math.max(0, Math.min(1, 1 - v / Math.max(320, h)))
  })
  const index = project ? portfolioProjects.indexOf(project) : -1
  const story = project ? sampleCaseStudies[project.id] : null
  const shipped = project?.id === 'harmonia' || project?.id === 'layacut'

  useLayoutEffect(() => {
    if (project && !wasOpen.current) {
      wasOpen.current = true
      closing.current = false
      activeAnim.current?.stop()
      if (still) {
        dragY.set(0)
        return
      }
      dragY.set(window.innerHeight)
      activeAnim.current = animate(dragY, 0, { type: 'spring', stiffness: 320, damping: 34 })
    } else if (!project) {
      wasOpen.current = false
      closing.current = false
      activeAnim.current?.stop()
    }
  }, [project, still, dragY])

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0, behavior: 'instant' })
  }, [project?.id])

  function closeDrawer() {
    if (closing.current) return
    closing.current = true
    activeAnim.current?.stop()
    const travel = (panel.current?.offsetHeight ?? window.innerHeight) + 24
    if (still) {
      dragY.set(travel)
      setSelected(null)
      return
    }
    activeAnim.current = animate(dragY, travel, {
      duration: 0.24,
      ease: [0.32, 0.72, 0, 1],
      onComplete: () => setSelected(null),
    })
  }

  return (
    <Sheet open={!!project} onOpenChange={open => { if (!open) closeDrawer() }}>
      <SheetContent asChild side="bottom" showCloseButton={false} animated={false}
        overlay={
          <SheetOverlay unstyled asChild>
            <motion.div
              style={{ opacity: overlayOpacity }}
              className="fixed inset-0 z-50 overscroll-none bg-black/32"
            />
          </SheetOverlay>
        }
        onOpenAutoFocus={event => { event.preventDefault(); scroller.current?.focus({ preventScroll: true }) }}
        onCloseAutoFocus={event => {
          if (trigger.current?.isConnected) { event.preventDefault(); trigger.current.focus({ preventScroll: true }) }
        }}
        className="gap-0 overscroll-none rounded-t-[28px] border-0 bg-canvas p-0 text-ink data-[side=bottom]:h-[94dvh]">
        <motion.div ref={panel} style={{ y: dragY }}
          drag="y" dragListener={false} dragControls={dragControls}
          dragConstraints={{ top: 0 }} dragElastic={0.04} dragMomentum={false}
          onDragEnd={(_event, info) => {
            const threshold = Math.min(150, (panel.current?.offsetHeight ?? 600) * 0.2)
            if (info.offset.y > threshold || (info.offset.y > 30 && info.velocity.y > 600)) closeDrawer()
            else {
              activeAnim.current?.stop()
              activeAnim.current = animate(dragY, 0, still ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 })
            }
          }}>
        <div className="relative flex h-16 shrink-0 touch-none items-center justify-center px-5 cursor-grab active:cursor-grabbing"
          onPointerDown={event => {
            if (closing.current || (event.target as HTMLElement).closest('[data-drawer-close]')) return
            dragControls.start(event)
          }}>
          <button type="button" onClick={event => { if (event.detail === 0) closeDrawer() }} aria-label="Drag down to close project, or press Enter"
            className="grid h-11 w-24 touch-none place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
            <span aria-hidden="true" className="h-1.5 w-10 rounded-full bg-ink/15" />
          </button>
          <SheetClose data-drawer-close aria-label="Close project details" className="press absolute right-4 grid size-11 place-items-center rounded-full bg-studio focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"><X size={19} aria-hidden="true" /></SheetClose>
        </div>
        {project && story && (
          <div ref={scroller} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-8 pb-[calc(3rem+env(safe-area-inset-bottom))] outline-none sm:px-8">
            <article className="mx-auto max-w-[960px]">
              <p className="type-meta mb-4">{project.category} · {shipped ? 'Product overview' : 'Sample case study'}</p>
              <SheetTitle className="text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] font-bold tracking-[-0.04em] text-ink">{project.name}</SheetTitle>
              <SheetDescription className="type-body mt-4 max-w-[60ch]">{project.description}</SheetDescription>
              {!shipped && <p className="mt-5 inline-block rounded-full bg-studio px-3 py-1.5 text-[13px] text-ink-2">Sample narrative · final project details to follow</p>}

              <dl className={`my-8 grid grid-cols-2 gap-6 border-y border-hairline py-6 ${shipped ? 'sm:grid-cols-3' : 'sm:grid-cols-4'}`}>
                {[
                  ['Role', shipped ? 'Design & development' : 'UI/UX designer'],
                  ...(!shipped ? [['Timeline', '6 weeks (sample)']] : []),
                  ['Platform', project.platform ?? (project.previewMode === 'mobile' ? 'Mobile app' : 'Web')],
                  ['Deliverables', shipped ? 'Desktop application' : 'Flows, UI & prototype'],
                ].map(([label, value]) => <div key={label}><dt className="type-meta">{label}</dt><dd className="mt-1 text-[14px] font-semibold">{value}</dd></div>)}
              </dl>

              <figure className="rounded-[24px] p-6 sm:p-10" style={{ background: project.id === 'm3ta' ? 'var(--pastel-sage)' : `var(--pastel-${TINTS[index % TINTS.length]})` }}>
                <div className={`mx-auto overflow-hidden rounded-[12px] shadow-lg ${project.previewMode === 'mobile' ? 'aspect-[430/932] w-full max-w-[260px]' : 'aspect-[16/10] w-full'}`}>
                  {project.video ? (
                    <video key={project.id} controls playsInline muted autoPlay={!still} loop={!still} preload="metadata" poster={project.video.poster ?? project.preview} aria-label={`${project.name} promo video`} className="size-full bg-black object-cover object-top">
                      {project.video.webm && <source src={project.video.webm} type="video/webm" />}
                      <source src={project.video.src} type="video/mp4" />
                    </video>
                  ) : (
                    <img src={project.preview} width={project.previewWidth} height={project.previewHeight} alt={`${project.name} design preview`} className="size-full object-cover object-top" />
                  )}
                </div>
                <figcaption className="mt-5 text-center text-[13px] text-ink-2">{project.previewCaption ?? `${project.name} · Interface design`}</figcaption>
              </figure>

              {!shipped && <>
              <div className="mt-12 grid gap-10 sm:grid-cols-2">
                <motion.section {...scrollReveal(still)}><h3 className="type-h3">The challenge</h3><p className="type-body mt-4">{story.challenge}</p></motion.section>
                <motion.section {...scrollReveal(still, 0.06)}><h3 className="type-h3">The goal</h3><p className="type-body mt-4">{story.goal}</p></motion.section>
              </div>
              <section className="mt-12">
                <h3 className="type-h3">Design decisions</h3>
                <ol className="mt-5 grid gap-4 sm:grid-cols-3">{story.decisions.map((decision, i) => <motion.li key={decision} {...scrollReveal(still, i * 0.04)} className="rounded-[20px] bg-studio p-6"><span className="type-meta">0{i + 1}</span><p className="mt-4 text-[15px] leading-relaxed">{decision}</p></motion.li>)}</ol>
              </section>
              <motion.section {...scrollReveal(still)} className="mt-10 rounded-[24px] bg-studio p-6 sm:p-8"><h3 className="type-h3">Proposed outcome</h3><p className="type-body mt-4 max-w-[65ch]">{story.outcome}</p></motion.section>

              </>}

              {project.gallery && (
                <section className="mt-12" aria-label={`${project.name} detail screenshots`}>
                  <h3 className="type-h3">A closer look</h3>
                  <div className="mt-6 grid items-start gap-8 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                    {project.gallery.map(photo => (
                      <motion.figure {...scrollReveal(still)} key={photo.src}>
                        <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" className="h-auto w-full rounded-[12px] border border-hairline" />
                        <figcaption className="type-meta mt-3">{photo.caption}</figcaption>
                      </motion.figure>
                    ))}
                  </div>
                </section>
              )}

              <motion.nav {...scrollReveal(still)} aria-label="Project navigation" className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-6">
                <Button variant="outline" className="min-h-11 rounded-full" onClick={() => setSelected(portfolioProjects[(index - 1 + portfolioProjects.length) % portfolioProjects.length])}><ArrowLeft size={16} aria-hidden="true" />Previous project</Button>
                <Button variant="outline" className="min-h-11 rounded-full" onClick={() => setSelected(portfolioProjects[(index + 1) % portfolioProjects.length])}>Next project<ArrowRight size={16} aria-hidden="true" /></Button>
              </motion.nav>
            </article>
          </div>
        )}
        </motion.div>
      </SheetContent>
    </Sheet>
  )
}
