import { scrollReveal } from '@/lib/scrollReveal'
import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { featuredProjectIds, portfolioProjects, projectDetailUrl, type PortfolioProject } from '@/data/projects'
import SectionHead from './SectionHead'
import AnimatedTitle from './AnimatedTitle'

const TINTS = ['sky', 'peach', 'sand', 'sage', 'mist', 'peach']

export default function SelectedWork() {
  const still = useReducedMotion() ?? false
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
          {bentoOrder().map(project => <BentoTile key={project.id} project={project} />)}
        </ul>
      </div>
    </section>
  )
}

/*
 * Bento layout, desktop (12 columns): wide + narrow rows that alternate sides, then two half-width tiles.
 * Phones stack in this order; tablets use two equal columns.
 */
/** lag: how much later a tile lands than the first tile of its row. */
type BentoSlot = { span: string; height: string; feature?: boolean; lag?: number; darkBackground?: string }
const BENTO: Record<string, BentoSlot> = {
  harmonia: { span: 'lg:col-span-7', height: 'lg:h-[520px]', feature: true, darkBackground: '#201c15' },
  'education-portal': { span: 'lg:col-span-5', height: 'lg:h-[520px]', lag: 0.12 },
  'retailer-app': { span: 'lg:col-span-5', height: 'lg:h-[520px]' },
  layacut: { span: 'lg:col-span-7', height: 'lg:h-[520px]', feature: true, lag: 0.12, darkBackground: '#17191b' },
  'task-management': { span: 'lg:col-span-7', height: 'lg:h-[520px]', feature: true },
  m3ta: { span: 'lg:col-span-5', height: 'lg:h-[520px]', lag: 0.12, darkBackground: '#172622' },
  'sasto-loan': { span: 'lg:col-span-6', height: 'lg:h-[520px]' },
  'love-the-padel': { span: 'lg:col-span-6', height: 'lg:h-[520px]', lag: 0.12 },
}

const TILE_COPY: Record<string, string> = {
  harmonia: 'A home for your music, from the first import to the next playlist.',
  layacut: 'Footage, music and a multitrack timeline. One editing workspace.',
  'education-portal': 'Classes, assignments and campus resources in one student app.',
  'retailer-app': 'A clearer view of products, points and rewards.',
  'task-management': 'From backlog to done, with the whole team in view.',
  m3ta: 'A clearer home for your crypto wallet.',
  'sasto-loan': 'Compare the options. Understand the numbers.',
}


function bentoOrder() {
  return portfolioProjects
    .filter(project => featuredProjectIds.includes(project.id))
    .sort((a, b) => featuredProjectIds.indexOf(a.id) - featuredProjectIds.indexOf(b.id))
}

function BentoTile({ project }: { project: PortfolioProject }) {
  const slot = BENTO[project.id] ?? { span: 'lg:col-span-6', height: 'lg:h-[520px]' }
  const mobile = project.previewMode === 'mobile'
  const dark = Boolean(slot.darkBackground)
  const still = useReducedMotion() ?? false
  const lag = slot.lag ?? 0

  return (
    <li id={`work-${project.id}`} className={`scroll-mt-24 ${slot.span}`}>
      <motion.a
        href={projectDetailUrl(project)}
        initial={still ? false : { transform: 'translateY(14px)', opacity: 0.78 }}
        whileInView={still ? undefined : { transform: 'translateY(0px)', opacity: 1 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ delay: lag * 0.5, duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        style={{ background: slot.darkBackground ?? 'var(--studio)' }}
        aria-label={`${project.name}: open project page`}
        className={`group relative flex h-[440px] w-full flex-col overflow-hidden rounded-[28px] text-left ring-1 ring-black/[0.04] transition-shadow duration-300 hover:shadow-[0_24px_48px_-28px_rgb(0_0_0/0.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus motion-reduce:transition-none sm:h-[480px] ${slot.height}`}
      >
        {/* Copy */}
        <div className="relative z-10 flex items-start justify-between gap-2 p-5 pb-6 sm:gap-4 sm:p-8 lg:p-10">
          <div className="min-w-0">
            <span className={`flex flex-wrap items-center gap-2 text-[13px] font-medium tracking-[0.02em] ${dark ? 'text-white/75' : 'text-ink-2'}`}>
              {project.category}
              <span aria-hidden="true" className={`size-1 rounded-full ${dark ? 'bg-white/25' : 'bg-ink/25'}`} />{mobile ? 'Mobile app' : project.platform ? 'Desktop app' : 'Web design'}
            </span>
            <h3 className={`mt-3 font-semibold tracking-[-0.035em] ${dark ? 'text-white' : 'text-ink'} ${slot.feature ? 'text-[clamp(1.5rem,2.4vw,2.125rem)] leading-[1.1]' : 'type-title'}`}>{project.name}</h3>
            <p className={`mt-3 max-w-[42ch] text-[14px] leading-[1.65] ${dark ? 'text-white/65' : 'text-ink-2'}`}>{TILE_COPY[project.id] ?? project.description}</p>
          </div>
          <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full border transition-colors duration-300 motion-reduce:transition-none sm:size-10 ${dark ? 'border-white/15 bg-white/5 text-white group-hover:bg-white group-hover:text-ink' : 'border-hairline bg-canvas/85 text-ink group-hover:bg-ink group-hover:text-canvas'}`}>
            <ArrowUpRight size={18} strokeWidth={1.75} />
          </span>
        </div>

        {/* Phone previews crop naturally; desktop windows retain a consistent inset. */}
        <div className="relative min-h-0 flex-1">
          {mobile && project.walkthrough?.length ? (
            <div className="absolute inset-x-6 top-2 bottom-6 flex justify-center sm:bottom-8">
              <ProjectMedia project={project} className={`h-full w-auto max-w-full rounded-[18px] object-contain shadow-[0_24px_48px_-20px_rgb(0_0_0/0.45)] ${dark ? 'ring-1 ring-white/10' : ''}`} />
            </div>
          ) : mobile ? (
            <div className="absolute top-2 left-1/2 w-[52%] max-w-[220px] min-w-[160px] -translate-x-1/2 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-3 motion-reduce:transition-none">
              <div className="overflow-hidden rounded-[30px] bg-[#1c1c1e] p-[6px] shadow-[0_24px_48px_-20px_rgb(0_0_0/0.45)]">
                <ProjectMedia project={project} className="aspect-[430/932] w-full rounded-[25px] object-cover object-top" />
              </div>
            </div>
          ) : (
            <div className="absolute inset-x-6 top-0 bottom-6 flex transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-1 motion-reduce:transition-none sm:inset-x-8 sm:bottom-8 lg:inset-x-10 lg:bottom-10">
              <div className={`flex min-h-0 w-full flex-col overflow-hidden rounded-[12px] shadow-[0_24px_48px_-24px_rgb(0_0_0/0.4)] ring-1 ${dark ? 'bg-[#101113] ring-white/10' : 'bg-white ring-black/[0.06]'}`}>
                <div aria-hidden="true" className={`flex h-7 shrink-0 items-center gap-1.5 border-b px-3 ${dark ? 'border-white/[0.06] bg-[#1b1d20]' : 'border-black/[0.06] bg-[#fafafa]'}`}>
                  <span className="size-2 rounded-full bg-[#ff5f57]" /><span className="size-2 rounded-full bg-[#febc2e]" /><span className="size-2 rounded-full bg-[#28c840]" />
                </div>
                <ProjectMedia project={project} className={`min-h-0 w-full flex-1 ${project.id === 'sasto-loan' ? 'object-cover object-top' : 'object-contain object-center'}`} />
              </div>
            </div>
          )}
        </div>
      </motion.a>
    </li>
  )
}

/** Tile media uses the project thumbnail. Promo videos play on the project page. */
function ProjectMedia({ project, className }: { project: PortfolioProject; className: string }) {
  return <img src={project.preview} width={project.previewWidth} height={project.previewHeight} alt={project.previewAlt ?? `${project.name} interface design`} loading="lazy" decoding="async" className={className} />
}

function ProjectCard({ project, index }: { project: PortfolioProject; index: number }) {
  const still = useReducedMotion() ?? false
  return (
    <motion.li {...scrollReveal(still)} id={`work-${project.id}`} className="scroll-mt-24">
      <a href={projectDetailUrl(project)} aria-label={`${project.name}: open project page`}
        className="group block w-full rounded-[24px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus">
        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[24px] p-6 sm:p-8" style={{ background: `var(--pastel-${project.previewTint ?? TINTS[index % TINTS.length]})` }}>
          <div className={`overflow-hidden bg-white shadow-[0_20px_40px_-20px_rgb(0_0_0/0.3)] transition-transform duration-300 group-hover:scale-[1.025] motion-reduce:transition-none ${project.previewMode === 'mobile' ? 'h-full aspect-[430/932] max-w-[75%] rounded-[20px] ring-[5px] ring-[#252527]' : 'aspect-[16/10] w-full rounded-[8px] ring-1 ring-black/5'}`}>
            <ProjectMedia project={project} className={`size-full ${project.walkthrough?.length ? 'object-contain' : 'object-cover object-top'}`} />
          </div>
          <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full bg-canvas/95 px-3 py-2 text-[13px] font-semibold text-ink shadow-sm">View project<ArrowUpRight size={14} aria-hidden="true" /></span>
        </div>
        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="type-title inline-flex items-center gap-2 text-ink">{project.name}<ArrowUpRight size={17} strokeWidth={1.75} aria-hidden="true" className="text-ink-3" /></h3>
          <span className="type-meta">{project.category}</span>
        </div>
        <p className="type-small mt-2 max-w-[56ch] text-ink-2">{project.description}</p>
      </a>
    </motion.li>
  )
}

export function ProjectArchive() {
  const still = useReducedMotion() ?? false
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
          {projects.map(project => <ProjectCard key={project.id} project={project} index={portfolioProjects.indexOf(project)} />)}
        </ul>
      </div>
    </main>
  )
}
