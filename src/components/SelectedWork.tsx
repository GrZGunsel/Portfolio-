import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ChevronDown, Globe, Monitor, Smartphone, Tablet, X, type LucideIcon } from 'lucide-react'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'

/*
 * Selected work (Kshitiz 2026-12-10): an Apple-style bento of featured projects; each tile opens its case study in a
 * drawer from the bottom. Built to scale to his 40+ UIs: the bento holds the featured six, the archive list the rest.
 * EVERY project and case study here is a PLACEHOLDER (invented name, copy and year, no metrics) until real ones replace
 * them. Most of the real work is under NDA (Kshitiz 2026-12-10), so screens stay drawn illustrations, never client screenshots.
 */

type Shot = 'dashboard' | 'mobile' | 'web'
type Project = {
  name: string
  kind: string
  year: string
  shot: Shot
  tile: string // bento footprint on large screens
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
    name: 'Kosh Lending',
    kind: 'Fintech · Web app',
    year: '2025',
    shot: 'dashboard',
    tile: 'lg:col-span-4 lg:row-span-2',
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
    name: 'Tara Health',
    kind: 'Healthcare · Mobile',
    year: '2025',
    shot: 'mobile',
    tile: 'lg:col-span-2 lg:row-span-2',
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
    name: 'Pahad Trails',
    kind: 'Travel · Website',
    year: '2024',
    shot: 'web',
    tile: 'lg:col-span-3',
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
    name: 'Saathi HR',
    kind: 'Enterprise · Web app',
    year: '2024',
    shot: 'dashboard',
    tile: 'lg:col-span-3',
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
    name: 'Mitra Pay',
    kind: 'Fintech · Mobile',
    year: '2023',
    shot: 'mobile',
    tile: 'lg:col-span-2',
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
    name: 'Lumbini Stays',
    kind: 'Hospitality · Website',
    year: '2023',
    shot: 'web',
    tile: 'lg:col-span-4',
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

// PLACEHOLDER: the archive stands in for the rest of the 40+ UIs.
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
const ARCHIVE_PREVIEW = 6
const platforms = ['All', 'Web app', 'Mobile', 'Website', 'Tablet'] as const
type Platform = (typeof platforms)[number]
const platformIcon: Record<string, LucideIcon> = { 'Web app': Monitor, Mobile: Smartphone, Website: Globe, Tablet }

const EASE_OUT = [0.23, 1, 0.32, 1] as const

export default function SelectedWork() {
  const still = useReducedMotion() ?? false
  const [open, setOpen] = useState<Project | null>(null)
  const [more, setMore] = useState(false)
  const [platform, setPlatform] = useState<Platform>('All')
  const matching = platform === 'All' ? archive : archive.filter(r => r.kind.endsWith(platform))
  const rows = more ? matching : matching.slice(0, ARCHIVE_PREVIEW)
  const hidden = matching.length - rows.length

  return (
    <section id="work" aria-labelledby="work-title" className="bg-canvas px-5 pt-[15rem] pb-32 text-ink sm:px-8">
      <div className="mx-auto max-w-[1180px]">
        <div className="text-center">
          <h2 id="work-title" className="text-[clamp(1.5rem,2.6vw,2.125rem)] leading-tight font-bold tracking-[-0.03em] text-balance">
            Selected work
          </h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-pretty text-ink-3">
            A few from 40+ interfaces I've designed. Most client work is under NDA, so screens are redrawn, not shown. Placeholder projects for now.
          </p>
        </div>

        {/* Bento: one hero tile, one tall phone tile, then pairs of different widths. */}
        <ul className="mt-14 grid grid-cols-1 gap-6 lg:auto-rows-[340px] lg:grid-cols-6 lg:gap-7">
          {projects.map((p, i) => (
            <motion.li
              key={p.name}
              className={p.tile}
              initial={still ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ duration: 0.7, delay: still ? 0 : [0, 0.08, 0, 0.06, 0, 0.06][i], ease: EASE_OUT }}
            >
              <Tile project={p} onOpen={() => setOpen(p)} />
            </motion.li>
          ))}
        </ul>

        <section aria-labelledby="project-archive-title" className="mt-20 grid gap-6 rounded-[22px] bg-studio p-4 sm:p-7 lg:mt-24 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-9 lg:p-9">
          <div>
            <h3 id="project-archive-title" className="text-[clamp(1.4rem,2.6vw,2.125rem)] leading-tight font-semibold tracking-[-0.04em]">More projects</h3>
            <p className="mt-2 max-w-[28ch] text-sm leading-relaxed text-ink-3">Placeholder entries while I prepare the project archive.</p>
            <div role="group" aria-label="Filter by platform" className="mt-4 grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap lg:grid lg:grid-cols-1">
              {platforms.map(p => {
                const count = p === 'All' ? archive.length : archive.filter(project => project.kind.endsWith(p)).length
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => { setPlatform(p); setMore(false) }}
                    aria-pressed={platform === p}
                    aria-controls="project-archive-list"
                    className={`press flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 text-left text-sm font-medium whitespace-nowrap ${
                      platform === p ? 'border-ink bg-ink text-white' : 'border-hairline bg-white text-ink-2 hover:border-ink/30'
                    }`}
                  >
                    {p}
                    <span aria-hidden="true" className={`text-xs tabular-nums ${platform === p ? 'text-white/75' : 'text-ink-3'}`}>{count}</span>
                  </button>
                )
              })}
            </div>
          </div>
          <div className="min-w-0">
            <p role="status" className="pb-2 text-xs font-medium text-ink-3 tabular-nums">Showing {rows.length} of {matching.length} {matching.length === 1 ? 'project' : 'projects'}</p>
            <ul id="project-archive-list" className="divide-y divide-hairline border-y border-hairline">
              {rows.map(r => {
                const [field, kind] = r.kind.split(' · ')
                const Icon = platformIcon[kind] ?? Monitor
                return (
                  <li key={r.name} className="grid min-h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5 sm:gap-4">
                    <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-white text-ink-3">
                      <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold leading-snug text-ink [overflow-wrap:anywhere] sm:text-base">{r.name}</span>
                      <span className="mt-0.5 block text-xs leading-snug text-ink-3 sm:text-sm">{field} · {kind}</span>
                    </span>
                    <span className="text-right text-xs text-ink-3 tabular-nums sm:text-sm">{r.year}</span>
                  </li>
                )
              })}
            </ul>
            {(more || hidden > 0) && <div className="mt-4 flex">
              <button
                type="button"
                onClick={() => setMore(v => !v)}
                aria-expanded={more}
                aria-controls="project-archive-list"
                className="press inline-flex h-11 w-40 items-center justify-center gap-1.5 rounded-xl border border-hairline bg-white text-[14px] font-semibold hover:border-ink/30"
              >
                {more ? 'Show fewer' : <>Show all <span className="text-ink-3 tabular-nums">({matching.length})</span></>}
                <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" className={`transition-transform duration-200 ${more ? 'rotate-180' : ''}`} />
              </button>
            </div>}
          </div>
        </section>
      </div>

      <CaseStudy project={open} onClose={() => setOpen(null)} />
    </section>
  )
}

/** The entire project tile opens the case study. The arrow marks that action visually. */
function Tile({ project: p, onOpen }: { project: Project; onOpen: () => void }) {
  const tall = p.tile.includes('row-span-2')
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-label={`${p.name}: open case study`}
      className={`group press relative flex h-full w-full flex-col overflow-hidden rounded-[28px] bg-studio p-7 text-left sm:p-10 ${tall ? 'min-h-[460px]' : 'min-h-[340px]'}`}
    >
      <span className="relative z-10 block max-w-[30ch]">
        <span className="block text-[13px] font-medium text-ink-3">{p.kind} · <span className="tabular-nums">{p.year}</span></span>
        <span className={`mt-1 block font-bold tracking-[-0.03em] text-balance ${tall ? 'text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.1]' : 'text-[21px] leading-tight'}`}>{p.name}</span>
        <span className="mt-1.5 block text-[15px] leading-snug text-ink-3">{p.tagline}</span>
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 top-[48%] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.02]">
        <Thumb shot={p.shot} />
      </span>
      <span aria-hidden="true" className="absolute right-6 bottom-6 z-10 grid size-9 place-items-center rounded-full bg-ink text-white shadow-[0_6px_16px_-6px_rgba(0,0,0,0.4)]">
        <ArrowUpRight size={18} strokeWidth={1.75} />
      </span>
    </button>
  )
}

/** The case study, in a drawer that rises from the bottom and leaves a sliver of the page above it. */
function CaseStudy({ project: p, onClose }: { project: Project | null; onClose: () => void }) {
  const scroller = useRef<HTMLDivElement>(null)
  return (
    <Sheet open={!!p} onOpenChange={o => !o && onClose()}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        // Focus the reading area, not the close button, so no focus ring flashes on open; Tab still reaches Close.
        onOpenAutoFocus={e => { e.preventDefault(); scroller.current?.focus({ preventScroll: true }) }}
        className="h-[96dvh] gap-0 rounded-t-[28px] data-[side=bottom]:h-[96dvh] border-0 bg-canvas p-0 data-[side=bottom]:data-closed:slide-out-to-bottom-full data-[side=bottom]:data-open:slide-in-from-bottom-full"
      >
        {p && (
          <>
            {/* Header row: grabber and close sit above the scroll area, so the scrollbar starts below the rounded corner. */}
            <div className="relative flex h-16 shrink-0 items-start justify-center pt-4">
              <span aria-hidden="true" className="h-1.5 w-10 rounded-full bg-ink/15" />
              <SheetClose className="press absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-studio text-ink outline-none hover:bg-[#e8e8ed] focus-visible:ring-2 focus-visible:ring-ink/30" aria-label="Close case study">
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              </SheetClose>
            </div>

            <div ref={scroller} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-16 outline-none [scrollbar-width:thin] sm:px-8">
              <article className="mx-auto max-w-[880px] pt-2">
                <p className="text-[13px] font-medium text-ink-3">{p.kind} · <span className="tabular-nums">{p.year}</span> · Placeholder case study</p>
                <SheetTitle className="mt-2 text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.05] font-bold tracking-[-0.04em] text-ink">{p.name}</SheetTitle>
                <SheetDescription className="mt-3 max-w-[52ch] text-[19px] leading-snug text-ink-3">{p.tagline}</SheetDescription>

                <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-hairline py-5 sm:grid-cols-4">
                  {[['Role', p.role], ['Team', p.team], ['Duration', p.duration], ['Platform', p.kind.split(' · ')[1]]].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-[12px] font-medium text-ink-3">{k}</dt>
                      <dd className="mt-0.5 text-[15px] font-semibold tracking-[-0.01em] text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>

                <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-[24px] bg-studio">
                  <div className="absolute inset-x-0 top-[10%] bottom-0"><Thumb shot={p.shot} /></div>
                  <span className="absolute top-4 left-4 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-medium text-ink-3">Redrawn illustration · original under NDA</span>
                </div>

                <h3 className="mt-12 text-[22px] font-bold tracking-[-0.025em] text-ink">The challenge</h3>
                <p className="mt-2 max-w-[62ch] text-[17px] leading-relaxed text-ink-3">{p.challenge}</p>

                <h3 className="mt-12 text-[22px] font-bold tracking-[-0.025em] text-ink">How I approached it</h3>
                <ol className="mt-4 grid gap-4 sm:grid-cols-3">
                  {p.approach.map((s, i) => (
                    <li key={s.title} className="rounded-[20px] bg-studio p-5">
                      <span className="text-[13px] font-semibold text-ink-3 tabular-nums">0{i + 1}</span>
                      <p className="mt-1 text-[17px] font-semibold tracking-[-0.02em] text-ink">{s.title}</p>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-ink-3">{s.text}</p>
                    </li>
                  ))}
                </ol>

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  {(['web', 'mobile'] as Shot[]).map(s => (
                    <div key={s} className="relative aspect-[4/3] overflow-hidden rounded-[24px] bg-studio">
                      <div className="absolute inset-x-0 top-[10%] bottom-0"><Thumb shot={s === 'web' ? p.shot : 'mobile'} /></div>
                    </div>
                  ))}
                </div>

                <h3 className="mt-12 text-[22px] font-bold tracking-[-0.025em] text-ink">What changed</h3>
                <p className="mt-2 max-w-[62ch] text-[17px] leading-relaxed text-ink-3">{p.outcome}</p>
              </article>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

/* ---------- drawn wireframe thumbnails: neutral, no invented content ---------- */

const bar = 'block rounded-full bg-[#d9dbe0]'

function Thumb({ shot }: { shot: Shot }) {
  if (shot === 'mobile') {
    return (
      <div className="absolute inset-0 flex items-end justify-center gap-4">
        {[0, 1].map(i => (
          <div key={i} className={`w-[34%] max-w-[180px] rounded-t-[26px] border-[5px] border-b-0 border-white bg-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.2)] ${i ? 'h-[82%]' : 'h-[96%]'}`}>
            <div className="h-full rounded-t-[20px] bg-[#fafafa] p-3">
              <span className={`${bar} h-2 w-1/2`} />
              <span className="mt-3 block h-[30%] rounded-xl bg-[#e6e8ec]" />
              <div className="mt-3 space-y-2">{[90, 70, 80, 60].map(w => <span key={w} className={`${bar} h-1.5`} style={{ width: `${w}%` }} />)}</div>
            </div>
          </div>
        ))}
      </div>
    )
  }
  if (shot === 'web') {
    return (
      <div className="absolute inset-x-[8%] top-0 bottom-0 rounded-t-[14px] bg-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.2)]">
        <div className="flex h-7 items-center gap-1.5 border-b border-black/[0.05] px-3">{[0, 1, 2].map(i => <span key={i} className="size-2 rounded-full bg-[#e2e3e7]" />)}</div>
        <div className="flex flex-col items-center px-[12%] pt-[6%]">
          <span className={`${bar} h-3 w-2/3`} />
          <span className={`${bar} mt-2.5 h-1.5 w-1/2 bg-[#e6e8ec]`} />
          <span className="mt-4 block h-5 w-24 rounded-full bg-[#c9ccd3]" />
          <span className="mt-[5%] block aspect-[16/6] w-full rounded-xl bg-[#eceef1]" />
        </div>
      </div>
    )
  }
  return (
    <div className="absolute inset-x-[8%] top-0 bottom-0 flex rounded-t-[14px] bg-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.2)]">
      <div className="w-[22%] border-r border-black/[0.05] p-3">
        <span className={`${bar} h-2.5 w-2/3`} />
        <div className="mt-4 space-y-2.5">{[80, 65, 75, 55].map(w => <span key={w} className={`${bar} h-1.5`} style={{ width: `${w}%` }} />)}</div>
      </div>
      <div className="flex-1 p-3">
        <span className={`${bar} h-2.5 w-1/3`} />
        <div className="mt-3 grid grid-cols-3 gap-2">{[0, 1, 2].map(i => <span key={i} className="block h-10 rounded-lg bg-[#f1f2f4]" />)}</div>
        <svg viewBox="0 0 200 60" preserveAspectRatio="none" className="mt-3 h-[38%] w-full" aria-hidden="true">
          <path d="M0 50 C30 44 45 48 70 36 S120 26 140 22 S180 12 200 8 L200 60 L0 60Z" fill="#eef0f3" />
          <path d="M0 50 C30 44 45 48 70 36 S120 26 140 22 S180 12 200 8" fill="none" stroke="#c4c7ce" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </div>
  )
}
