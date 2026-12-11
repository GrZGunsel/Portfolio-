import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { contact } from '@/data/site'
import SectionHead from './SectionHead'
import { ProjectDetailVisuals, ProjectMockup, type ProjectId } from './selected-work/ProjectMockups'

/*
 * The home grid and project archive share the same featured projects and case-study drawer.
 * EVERY project and case study here is a PLACEHOLDER (invented name, copy and year, no metrics) until real ones replace
 * them. Most of the real work is under NDA (Kshitiz 2026-12-10), so screens stay drawn illustrations, never client screenshots.
 */

// Pastel family only (REVAMP-DIRECTION.md); inside drawn screens the one accent is brand blue.
const TINTS = ['sky', 'peach', 'sand', 'sage', 'mist', 'peach'].map(name => ({ bg: `var(--pastel-${name})` }))

type Project = {
  id: ProjectId
  name: string
  kind: string
  year: string
  tagline: string
  role: string
  team: string
  duration: string
  challenge: string
  approach: { title: string; text: string }[]
  outcome: string
}

// PLACEHOLDER: invented projects and case studies. Replace each with a real one (copy, year, screenshots).
const projects: Project[] = [
  {
    id: 'kosh-lending',
    name: 'Kosh Lending',
    kind: 'Fintech · Web app',
    year: '2025',
    tagline: 'One home screen for credit officers, instead of four.',
    role: 'Lead product designer',
    team: 'PM, 3 engineers, 1 designer',
    duration: '4 months',
    challenge: 'Officers jumped between four screens to answer one question each morning: which files need me today? Late files hid behind tables of numbers.',
    approach: [
      { title: 'Listen', text: 'Shadowed officers through a working morning and mapped every screen they opened before their first call.' },
      { title: 'Design', text: 'One home: portfolio trend, files sorted by risk, collections against target. Greys everywhere, one accent for what needs action.' },
      { title: 'Build', text: 'Shipped as a component set in code, so the engineers built from the same parts the prototype used.' },
    ],
    outcome: 'The morning check moved to a single screen, and late files now sit at the top of the page instead of inside a report.',
  },
  {
    id: 'tara-health',
    name: 'Tara Health',
    kind: 'Healthcare · Mobile',
    year: '2025',
    tagline: 'Booking a clinic visit in three taps.',
    role: 'Product designer',
    team: 'Founder, 2 engineers',
    duration: '10 weeks',
    challenge: 'Patients called the clinic to book because the old app asked for twelve fields before showing a single free slot.',
    approach: [
      { title: 'Listen', text: 'Sat at the front desk for two days and logged why people called instead of booking.' },
      { title: 'Design', text: 'Slots first, details later: pick a doctor and a time, then fill only what the clinic truly needs.' },
      { title: 'Build', text: 'Prototyped in code to test on real phones with older patients before a line of production code.' },
    ],
    outcome: 'Booking became a short, slot-first flow, and the front desk could point callers to the app with confidence.',
  },
  {
    id: 'pahad-trails',
    name: 'Pahad Trails',
    kind: 'Travel · Website',
    year: '2024',
    tagline: 'A trekking site that answers "can I do this?" first.',
    role: 'UI/UX designer',
    team: 'Agency team of 4',
    duration: '6 weeks',
    challenge: 'Trek pages led with photos and prices, but visitors wanted to know difficulty, days and season before anything else.',
    approach: [
      { title: 'Listen', text: 'Read a season of enquiry emails and grouped the questions people asked most.' },
      { title: 'Design', text: 'A fact strip at the top of every trek: days, max altitude, difficulty, best months.' },
      { title: 'Build', text: 'Handed over a token-based design system so new treks could be added without design work.' },
    ],
    outcome: 'Every trek page now opens with the answers people used to email about.',
  },
  {
    id: 'saathi-hr',
    name: 'Saathi HR',
    kind: 'Enterprise · Web app',
    year: '2024',
    tagline: 'Leave and attendance, without the spreadsheet.',
    role: 'Senior UI/UX designer',
    team: 'PM, 4 engineers, QA',
    duration: '5 months',
    challenge: 'Managers approved leave in one tool and checked attendance in a spreadsheet, so conflicts showed up only after the fact.',
    approach: [
      { title: 'Listen', text: 'Interviewed managers and HR about the week a team member was on leave and nobody knew.' },
      { title: 'Design', text: 'A team calendar where leave requests appear in context, with clashes flagged before approval.' },
      { title: 'Build', text: 'Specced every state (empty, pending, clash, approved) so nothing was improvised in code.' },
    ],
    outcome: 'Approvals now happen with the team calendar in view, so clashes are caught before they are approved.',
  },
  {
    id: 'mitra-pay',
    name: 'Mitra Pay',
    kind: 'Fintech · Mobile',
    year: '2023',
    tagline: 'Splitting bills between friends, settled in one place.',
    role: 'Product designer',
    team: 'Startup team of 5',
    duration: '3 months',
    challenge: 'Friends tracked who owed what in chat threads, and payments rarely matched the split.',
    approach: [
      { title: 'Listen', text: 'Collected real bill-splitting chats (with permission) to see how groups actually settle up.' },
      { title: 'Design', text: 'A shared tab per group with one clear balance per person and a single "settle" action.' },
      { title: 'Build', text: 'Paired with engineers on the payment states, so pending, failed and settled always read differently.' },
    ],
    outcome: 'Each group sees one balance per person, and settling up is a single action instead of a thread of messages.',
  },
  {
    id: 'lumbini-stays',
    name: 'Lumbini Stays',
    kind: 'Hospitality · Website',
    year: '2023',
    tagline: 'A guesthouse site that feels as calm as the stay.',
    role: 'UI/UX designer',
    team: 'Owner, 1 developer',
    duration: '5 weeks',
    challenge: 'A small guesthouse relied on travel platforms and had no site of its own that guests trusted enough to book direct.',
    approach: [
      { title: 'Listen', text: 'Asked past guests what made them choose a stay, and what made them hesitate.' },
      { title: 'Design', text: 'Quiet type, real photos, and the house rules and location answered up front.' },
      { title: 'Build', text: 'A small, fast static site the owner can update without help.' },
    ],
    outcome: 'The guesthouse has a site of its own to send guests to, with the questions they asked answered on the page.',
  },
]

const tintOf = (p: Project) => TINTS[projects.indexOf(p) % TINTS.length]

// PLACEHOLDER: the archive stands in for the rest of the ~40 UIs.
const archive: { name: string; kind: string; year: string }[] = [
  { name: 'Ledgerline', kind: 'Fintech · Web app', year: '2025' },
  { name: 'Hamro Kitchen', kind: 'Food · Mobile', year: '2025' },
  { name: 'Sajilo Fleet', kind: 'Logistics · Web app', year: '2025' },
  { name: 'Patan Museum Guide', kind: 'Culture · Mobile', year: '2024' },
  { name: 'Classnote', kind: 'Education · Web app', year: '2024' },
  { name: 'Goreto Rides', kind: 'Mobility · Mobile', year: '2024' },
  { name: 'Bazaar Seller Hub', kind: 'E-commerce · Web app', year: '2024' },
  { name: 'Sunaulo Insurance', kind: 'Fintech · Website', year: '2023' },
  { name: 'Kirana POS', kind: 'Retail · Tablet', year: '2023' },
  { name: 'Himal Weather', kind: 'Utility · Mobile', year: '2023' },
  { name: 'Clinic Queue', kind: 'Healthcare · Web app', year: '2022' },
  { name: 'Campus Connect', kind: 'Education · Mobile', year: '2022' },
  { name: 'Ticket Ghar', kind: 'Events · Website', year: '2022' },
  { name: 'Ward Office Portal', kind: 'Government · Website', year: '2021' },
]

const platforms = ['All', 'Web app', 'Mobile', 'Website', 'Tablet'] as const
type Platform = (typeof platforms)[number]

type Entry = { name: string; kind: string; year: string; project?: Project }
const entries: Entry[] = [...projects.map(p => ({ name: p.name, kind: p.kind, year: p.year, project: p })), ...archive]
type OpenCase = (project: Project, trigger: HTMLElement) => void

function useProjectCase() {
  const [open, setOpen] = useState<Project | null>(null)
  const opener = useRef<HTMLElement | null>(null)

  const openCase: OpenCase = (project, trigger) => {
    opener.current = trigger
    setOpen(project)
  }

  return { open, opener, openCase, selectCase: setOpen, closeCase: () => setOpen(null) }
}

function NdaWalkthrough() {
  return (
    <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-hairline pt-6 sm:flex-row sm:items-center lg:mt-16">
      <p className="type-small max-w-[60ch]">
        Most client products sit under NDA — sample reconstructions above mirror the real design decisions. Happy to walk through shipped work on a live call.
      </p>
      <a
        href={`mailto:${contact.email}?subject=${encodeURIComponent('NDA portfolio walkthrough')}`}
        className="press inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-1 text-[15px] font-semibold text-brand hover:underline"
      >
        Request NDA walkthrough
        <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
      </a>
    </div>
  )
}

export default function SelectedWork() {
  const { open, opener, openCase, selectCase, closeCase } = useProjectCase()

  return (
    <section id="work" aria-labelledby="work-title" className="section-y scroll-mt-20 bg-canvas text-ink">
      <div className="wrap">
        <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead
            id="work-title"
            title="Selected work"
            lead="Six sample products showing how I simplify complex flows. Open any case to see the thinking."
          />
          <Button asChild variant="outline" className="min-h-11 shrink-0 rounded-full px-5 font-semibold">
            <a href="/projects/">
              View all projects
              <ArrowRight aria-hidden="true" strokeWidth={1.75} />
            </a>
          </Button>
        </div>

        <ol aria-label="Featured projects" className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:mt-16 lg:gap-x-10 lg:gap-y-16">
          {projects.map((project, index) => (
            <EditorialCard
              key={project.id}
              project={project}
              wide={index === 0 || index === 3}
              onOpen={openCase}
            />
          ))}
        </ol>

        <NdaWalkthrough />
      </div>
      <CaseStudy project={open} onSelect={selectCase} onClose={closeCase} opener={opener} />
    </section>
  )
}

function EditorialCard({
  project,
  wide,
  onOpen,
}: {
  project: Project
  wide: boolean
  onOpen: OpenCase
}) {
  const tint = tintOf(project)
  return (
    <li id={`work-${project.id}`} className={wide ? 'scroll-mt-24 md:col-span-2' : 'scroll-mt-24'}>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${project.name}: read the case`}
        onClick={event => onOpen(project, event.currentTarget)}
        className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
      >
        <div
          aria-hidden="true"
          className={`relative overflow-hidden rounded-[24px] ${wide ? 'aspect-[16/10] sm:aspect-[21/10]' : 'aspect-[4/3]'}`}
          style={{ background: tint.bg }}
        >
          <div className="absolute inset-x-0 top-0 -bottom-1.5 transition-transform duration-300 ease-(--ease-out) [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
            <ProjectMockup id={project.id} mode="after" />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <span className="type-title inline-flex items-center gap-1.5 text-ink">
            <span>{project.name}</span>
            <ArrowUpRight
              size={17}
              strokeWidth={1.75}
              aria-hidden="true"
              className="shrink-0 text-ink-3 transition-[color,transform] duration-200 ease-(--ease-out) [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-brand motion-reduce:transition-none"
            />
          </span>
          <span className="type-meta shrink-0 tabular-nums">
            Sample · {project.kind} · {project.year}
          </span>
        </div>

        <p className="type-small mt-1.5 max-w-[56ch] text-ink-2">{project.tagline}</p>
      </button>
    </li>
  )
}

export function ProjectArchive() {
  const [platform, setPlatform] = useState<Platform>('All')
  const { open, opener, openCase, selectCase, closeCase } = useProjectCase()
  const rows = platform === 'All' ? entries : entries.filter(entry => entry.kind.endsWith(platform))
  const featuredCount = rows.filter(entry => !!entry.project).length

  return (
    <main aria-labelledby="archive-title" className="bg-canvas text-ink">
      <div className="wrap section-y">
        <h1 id="archive-title" className="text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.98] font-bold tracking-[-0.05em] text-balance">
          All projects
        </h1>
        <p className="type-body mt-5 max-w-[56ch]">
          Browse the sample projects by platform. Featured entries open a sample case study.
        </p>

        <div role="group" aria-label="Filter by platform" className="mt-12 flex flex-wrap gap-2 lg:mt-16">
          {platforms.map(item => {
            const count = item === 'All' ? entries.length : entries.filter(entry => entry.kind.endsWith(item)).length
            return (
              <Button
                key={item}
                type="button"
                variant="outline"
                aria-pressed={platform === item}
                aria-controls="work-index"
                onClick={() => setPlatform(item)}
                className="min-h-11 rounded-full px-4 font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
              >
                {item} <span className="text-[13px] tabular-nums opacity-80">{count}</span>
              </Button>
            )
          })}
        </div>

        <p role="status" className="type-meta mt-6 tabular-nums">
          Showing {rows.length} of {entries.length} · {featuredCount} {featuredCount === 1 ? 'case draft' : 'case drafts'}
        </p>

        <ul id="work-index" className="mt-3 min-h-[24rem] border-t border-hairline">
          {rows.map(entry => (
            <ProjectRow key={entry.name} entry={entry} onOpen={openCase} />
          ))}
        </ul>

        <NdaWalkthrough />
      </div>
      <CaseStudy project={open} onSelect={selectCase} onClose={closeCase} opener={opener} />
    </main>
  )
}

function ProjectRow({ entry, onOpen }: { entry: Entry; onOpen: OpenCase }) {
  const { project } = entry
  const rowClass =
    'group grid min-h-14 w-full grid-cols-[minmax(0,1fr)_3.75rem_auto] items-center gap-x-3 gap-y-1 px-2 py-4 text-left sm:grid-cols-[minmax(0,1fr)_minmax(0,12rem)_4rem_6.5rem] sm:px-4'
  const content = (
    <>
      <span className="min-w-0 font-semibold sm:text-lg">{entry.name}</span>
      <span className="type-meta col-start-1 row-start-2 sm:col-start-2 sm:row-start-1">{entry.kind}</span>
      <span className="type-meta col-start-2 row-start-1 tabular-nums sm:col-start-3">{entry.year}</span>
      {project ? (
        <span className="col-start-3 row-start-1 inline-flex items-center justify-end gap-1.5 sm:col-start-4">
          <span className="type-meta hidden text-brand sm:inline">Case draft</span>
          <ArrowUpRight
            className="text-brand transition-transform duration-150 ease-(--ease-out) group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
            size={18}
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </span>
      ) : (
        <span className="type-meta col-start-3 row-start-1 text-right sm:col-start-4">Listed</span>
      )}
    </>
  )

  return (
    <li className="border-b border-hairline">
      {project ? (
        <button
          type="button"
          aria-label={`${entry.name}: open case study`}
          aria-haspopup="dialog"
          className={`transition-[transform,background-color] duration-150 ease-(--ease-out) hover:bg-pastel-sky active:scale-[0.995] active:bg-pastel-sky focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus motion-reduce:transition-none motion-reduce:active:scale-100 ${rowClass}`}
          onClick={event => onOpen(project, event.currentTarget)}
        >
          {content}
        </button>
      ) : (
        <div className={rowClass}>{content}</div>
      )}
    </li>
  )
}

/** The case study, in a drawer that rises from the bottom and leaves a sliver of the page above it. */
function CaseStudy({
  project: p,
  onSelect,
  onClose,
  opener,
}: {
  project: Project | null
  onSelect: (project: Project) => void
  onClose: () => void
  opener: React.RefObject<HTMLElement | null>
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const currentIndex = p ? projects.findIndex(item => item.id === p.id) : -1
  const prevProject = currentIndex >= 0 ? projects[(currentIndex - 1 + projects.length) % projects.length] : null
  const nextProject = currentIndex >= 0 ? projects[(currentIndex + 1) % projects.length] : null

  useEffect(() => {
    if (!p) return
    scroller.current?.scrollTo({ top: 0, behavior: 'instant' })
  }, [p?.id])

  function onSheetKeyDown(e: React.KeyboardEvent) {
    if (!p || e.metaKey || e.ctrlKey || e.altKey) return
    const target = e.target as HTMLElement | null
    if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
    if (e.key === 'ArrowLeft' && prevProject) {
      e.preventDefault()
      onSelect(prevProject)
    } else if (e.key === 'ArrowRight' && nextProject) {
      e.preventDefault()
      onSelect(nextProject)
    }
  }

  return (
    <Sheet open={!!p} onOpenChange={o => !o && onClose()}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        onKeyDown={onSheetKeyDown}
        onOpenAutoFocus={e => {
          e.preventDefault()
          scroller.current?.focus({ preventScroll: true })
        }}
        onCloseAutoFocus={e => {
          const activeTrigger = p
            ? (document.querySelector(`#work-${p.id} button[aria-haspopup="dialog"]`) as HTMLElement | null)
            : null
          const target = activeTrigger ?? (opener.current?.isConnected ? opener.current : null)
          if (target) {
            e.preventDefault()
            target.focus({ preventScroll: true })
          }
        }}
        className="h-[96dvh] gap-0 rounded-t-[28px] border-0 bg-canvas p-0 data-[side=bottom]:h-[96dvh] data-[side=bottom]:data-closed:duration-[220ms] data-[side=bottom]:data-closed:slide-out-to-bottom-full data-[side=bottom]:data-open:duration-[360ms] data-[side=bottom]:data-open:slide-in-from-bottom-full motion-reduce:duration-150 motion-reduce:data-[side=bottom]:data-closed:slide-out-to-bottom-0 motion-reduce:data-[side=bottom]:data-open:slide-in-from-bottom-0"
      >
        {p && (
          <>
            <p role="status" aria-live="polite" className="sr-only">
              {p.name}, case {currentIndex + 1} of {projects.length}
            </p>

            {/* Quiet Apple bottom sheet header: centered grabber and top-right 44px Close */}
            <div className="relative flex h-16 shrink-0 items-center justify-center px-4 sm:px-6">
              <span aria-hidden="true" className="h-1.5 w-10 rounded-full bg-ink/15" />
              <SheetClose
                className="press absolute right-4 grid size-11 place-items-center rounded-full bg-studio text-ink hover:bg-black/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:right-6"
                aria-label="Close case study"
              >
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              </SheetClose>
            </div>

            <div
              ref={scroller}
              tabIndex={-1}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-[calc(4rem+env(safe-area-inset-bottom,0px))] outline-none [scrollbar-width:thin] sm:px-8"
            >
              <article className="mx-auto max-w-[880px]">
                <SheetTitle className="text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.05] font-bold tracking-[-0.04em] text-ink">
                  {p.name}
                </SheetTitle>
                <p className="type-meta mt-2 tabular-nums">
                  {p.kind} · {p.year} · Sample case study
                </p>
                <SheetDescription className="type-body mt-4 max-w-[56ch]">{p.tagline}</SheetDescription>

                <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-hairline py-5 sm:grid-cols-4">
                  {[
                    ['Role', p.role],
                    ['Team', p.team],
                    ['Duration', p.duration],
                    ['Platform', p.kind.split(' · ')[1]],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="type-meta">{k}</dt>
                      <dd className="type-small mt-0.5 font-semibold text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>

                <figure className="mt-8">
                  <div
                    className="relative aspect-[4/3] overflow-hidden rounded-[24px] sm:aspect-[16/9]"
                    style={{ background: tintOf(p).bg }}
                  >
                    <ProjectMockup id={p.id} mode="after" />
                  </div>
                  <figcaption className="type-meta mt-3">
                    Redrawn sample illustration · original client work under NDA
                  </figcaption>
                </figure>

                <h3 className="type-h3 mt-12 text-ink">The challenge</h3>
                <p className="type-body mt-3 max-w-[62ch]">{p.challenge}</p>

                <h3 className="type-h3 mt-12 text-ink">How I approached it</h3>
                <ol className="mt-4 grid gap-4 sm:grid-cols-3">
                  {p.approach.map((s, i) => (
                    <li key={s.title} className="rounded-[20px] bg-studio p-5">
                      <span className="type-meta tabular-nums">0{i + 1}</span>
                      <p className="type-title mt-1.5 text-ink">{s.title}</p>
                      <p className="type-small mt-2">{s.text}</p>
                    </li>
                  ))}
                </ol>

                <div className="mt-8">
                  <ProjectDetailVisuals id={p.id} />
                </div>

                <h3 className="type-h3 mt-12 text-ink">What changed</h3>
                <p className="type-body mt-3 max-w-[62ch]">{p.outcome}</p>

                {prevProject && nextProject && (
                  <nav
                    aria-label="Case study pagination"
                    className="mt-14 flex items-center justify-between gap-4 border-t border-hairline pt-8"
                  >
                    <button
                      type="button"
                      onClick={() => onSelect(prevProject)}
                      className="press group inline-flex min-h-11 items-center gap-3 rounded-lg px-1 py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    >
                      <ArrowLeft
                        size={17}
                        strokeWidth={1.75}
                        aria-hidden="true"
                        className="shrink-0 text-ink-3 transition-[color,transform] duration-150 ease-(--ease-out) [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-brand motion-reduce:transition-none"
                      />
                      <span>
                        <span className="type-meta block">Previous</span>
                        <span className="block text-[15px] font-semibold text-ink transition-colors duration-150 group-hover:text-brand">
                          {prevProject.name}
                        </span>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelect(nextProject)}
                      className="press group inline-flex min-h-11 items-center gap-3 rounded-lg px-1 py-1 text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    >
                      <span>
                        <span className="type-meta block">Next</span>
                        <span className="block text-[15px] font-semibold text-ink transition-colors duration-150 group-hover:text-brand">
                          {nextProject.name}
                        </span>
                      </span>
                      <ArrowRight
                        size={17}
                        strokeWidth={1.75}
                        aria-hidden="true"
                        className="shrink-0 text-ink-3 transition-[color,transform] duration-150 ease-(--ease-out) [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-brand motion-reduce:transition-none"
                      />
                    </button>
                  </nav>
                )}
              </article>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
