import { useRef, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowUpRight, ChevronDown, X } from 'lucide-react'
import { useMedia } from '@/lib/useMedia'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import SectionHead from './SectionHead'

/*
 * Selected work (Kshitiz 2026-12-10): an Apple-style bento of featured projects; each tile opens its case study in a
 * drawer from the bottom. Built to scale to his 40+ UIs: the bento holds the featured six, the archive list the rest.
 * EVERY project and case study here is a PLACEHOLDER (invented name, copy and year, no metrics) until real ones replace
 * them. Most of the real work is under NDA (Kshitiz 2026-12-10), so screens stay drawn illustrations, never client screenshots.
 */

type Shot = 'dashboard' | 'mobile' | 'web'
// Each project owns one colour: the tile, its redrawn screen and its case-study drawer all wear it.
type Tint = { bg: string; accent: string }
const TINTS: Tint[] = [
  { bg: '#dcecfb', accent: '#2f7fd8' },
  { bg: '#ffe2d3', accent: '#e0703a' },
  { bg: '#fff0b8', accent: '#c28f00' },
  { bg: '#e6e1fc', accent: '#7a62e0' },
  { bg: '#d5f2de', accent: '#2e9a55' },
  { bg: '#fde0ec', accent: '#d6457f' },
]
const tintOf = (p: Project) => TINTS[projects.indexOf(p) % TINTS.length]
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
const platforms = ['All', 'Web app', 'Mobile', 'Website', 'Tablet'] as const
type Platform = (typeof platforms)[number]


type Entry = { name: string; kind: string; year: string; project?: Project }
// One list for everything: the six featured projects (with case studies) first, then the archive.
const entries: Entry[] = [...projects.map(p => ({ name: p.name, kind: p.kind, year: p.year, project: p })), ...archive]
const PREVIEW = 10

export default function SelectedWork() {
  const still = useReducedMotion() ?? false
  const fine = useMedia('(hover: hover) and (pointer: fine)')
  const [open, setOpen] = useState<Project | null>(null)
  const [more, setMore] = useState(false)
  const [platform, setPlatform] = useState<Platform>('All')
  const matching = platform === 'All' ? entries : entries.filter(e => e.kind.endsWith(platform))
  const rows = more ? matching : matching.slice(0, PREVIEW)

  return (
    <section id="work" aria-labelledby="work-title" className="bg-canvas px-5 pt-28 pb-32 text-ink sm:px-8 lg:pt-40">
      <div className="mx-auto max-w-[1180px]">
        <SectionHead
          id="work-title"
          title="Selected work"
          lead="A few from 40+ interfaces I’ve designed. Most client work is under NDA, so screens are redrawn, not shown. Placeholder projects for now."
        />

        <div role="group" aria-label="Filter by platform" className="mt-12 flex flex-wrap gap-x-6 gap-y-2 lg:mt-16">
          {platforms.map(p => {
            const count = p === 'All' ? entries.length : entries.filter(e => e.kind.endsWith(p)).length
            return (
              <button
                key={p}
                type="button"
                onClick={() => { setPlatform(p); setMore(false) }}
                aria-pressed={platform === p}
                aria-controls="work-index"
                className="press min-h-11 text-[15px] font-medium text-ink-3 hover:text-ink-2 aria-pressed:text-ink"
              >
                {p}<sup className="ml-0.5 text-[10px] tabular-nums">{count}</sup>
              </button>
            )
          })}
        </div>

        <Index rows={rows} onOpen={setOpen} fine={fine} still={still} />

        {matching.length > PREVIEW && (
          <button
            type="button"
            onClick={() => setMore(v => !v)}
            aria-expanded={more}
            aria-controls="work-index"
            className="press mt-8 inline-flex h-11 w-44 items-center justify-center gap-1.5 rounded-full border border-hairline text-[14px] font-semibold hover:border-ink/30"
          >
            {more ? 'Show fewer' : <>Show all <span className="text-ink-3 tabular-nums">({matching.length})</span></>}
            <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" className={`transition-transform duration-200 ${more ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      <CaseStudy project={open} onClose={() => setOpen(null)} />
    </section>
  )
}

/*
 * The index (Kshitiz 2026-12-11: minimal, but not boring). Big project names, one per row, each rising out of its line as
 * it scrolls in. On a mouse, hovering a featured project dims the rest and a preview of its redrawn screen follows the cursor.
 */
function Index({ rows, onOpen, fine, still }: { rows: Entry[]; onOpen: (p: Project) => void; fine: boolean; still: boolean }) {
  const list = useRef<HTMLUListElement>(null)
  const [hover, setHover] = useState<Project | null>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const follow = { stiffness: 320, damping: 32, mass: 0.6 }
  const x = useSpring(mx, follow)
  const y = useSpring(my, follow)

  return (
    <div className="relative mt-6">
      <ul
        id="work-index"
        ref={list}
        className="border-t border-hairline"
        onPointerMove={e => {
          const r = list.current?.getBoundingClientRect()
          if (r) { mx.set(e.clientX - r.left); my.set(e.clientY - r.top) }
        }}
        onPointerLeave={() => setHover(null)}
      >
        {rows.map((entry, i) => (
          <Row key={entry.name} entry={entry} index={i} still={still} dim={!!hover && hover !== entry.project}
            onHover={() => setHover(fine ? entry.project ?? null : null)} onOpen={onOpen} />
        ))}
      </ul>
      {fine && !still && (
        <motion.div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-20 -mt-[130px] ml-[48px] aspect-[4/3] w-[340px]" style={{ x, y }}>
          <motion.div
            className="relative size-full overflow-hidden rounded-[20px] shadow-[0_30px_60px_-25px_rgba(0,0,0,0.35)]"
            initial={false}
            animate={{ opacity: hover ? 1 : 0, scale: hover ? 1 : 0.85 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
          >
            {projects.map(p => (
              <div key={p.name} className="absolute inset-0 transition-opacity duration-200" style={{ background: tintOf(p).bg, opacity: hover === p ? 1 : 0 }}>
                <div className="absolute inset-x-[8%] top-[12%] bottom-0"><Thumb shot={p.shot} accent={tintOf(p).accent} /></div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}

function Row({ entry, index, still, dim, onHover, onOpen }: {
  entry: Entry; index: number; still: boolean; dim: boolean; onHover: () => void; onOpen: (p: Project) => void
}) {
  const row = useRef<HTMLLIElement>(null)
  const { scrollYProgress } = useScroll({ target: row, offset: ['start end', 'start 72%'] })
  const rise = useTransform(scrollYProgress, [0, 1], ['105%', '0%'])
  const { project } = entry
  const inner = (
    <>
      <span className="pt-2 text-[13px] text-ink-3 tabular-nums">{String(index + 1).padStart(2, '0')}</span>
      <span className="min-w-0">
        <span className="block overflow-hidden pb-[0.06em]">
          <motion.span
            className="block text-[clamp(1.875rem,5vw,4.25rem)] leading-[1.02] font-semibold tracking-[-0.05em] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-3"
            style={still ? undefined : { y: rise }}
          >
            {entry.name}
          </motion.span>
        </span>
        <span className="mt-1 block text-[14px] text-ink-3 sm:hidden">{entry.kind}</span>
      </span>
      <span className="flex items-center gap-5 pt-2 text-[14px] text-ink-3">
        <span className="hidden sm:inline">{entry.kind}</span>
        <span className="tabular-nums">{entry.year}</span>
        <span className="grid size-9 place-items-center">
          {project && <ArrowUpRight size={18} strokeWidth={1.75} aria-hidden="true" className="text-ink transition-transform duration-200 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:rotate-45" />}
        </span>
      </span>
    </>
  )
  const grid = 'grid w-full grid-cols-[2.5rem_minmax(0,1fr)_auto] items-start gap-3 py-6 text-left sm:gap-6 lg:py-8'
  return (
    <li ref={row} className="border-b border-hairline transition-opacity duration-200" style={{ opacity: dim ? 0.3 : 1 }} onPointerEnter={onHover}>
      {project
        ? <button type="button" onClick={() => onOpen(project)} aria-haspopup="dialog" aria-label={`${entry.name}: open case study`} className={`group press ${grid}`}>{inner}</button>
        : <div className={grid}>{inner}</div>}
    </li>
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

                <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-[24px]" style={{ background: tintOf(p).bg }}>
                  <div className="absolute inset-x-0 top-[10%] bottom-0"><Thumb shot={p.shot} accent={tintOf(p).accent} /></div>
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
                    <div key={s} className="relative aspect-[4/3] overflow-hidden rounded-[24px]" style={{ background: tintOf(p).bg }}>
                      <div className="absolute inset-x-0 top-[10%] bottom-0"><Thumb shot={s === 'web' ? p.shot : 'mobile'} accent={tintOf(p).accent} /></div>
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

/* ---------- drawn screens: greys plus the project accent on the one element that matters; no invented content ---------- */

const bar = 'block rounded-full bg-[#d9dbe0]'

function Thumb({ shot, accent }: { shot: Shot; accent: string }) {
  const soft = `${accent}26` // accent at 15% for fills
  if (shot === 'mobile') {
    return (
      <div className="absolute inset-0 flex items-end justify-center gap-4">
        {[0, 1].map(i => (
          <div key={i} className={`w-[34%] max-w-[180px] rounded-t-[26px] border-[5px] border-b-0 border-white bg-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.2)] ${i ? 'h-[82%]' : 'h-[96%]'}`}>
            <div className="h-full rounded-t-[20px] bg-[#fafafa] p-3">
              <span className={`${bar} h-2 w-1/2`} />
              <span className="mt-3 block h-[30%] rounded-xl" style={{ background: i ? soft : accent }} />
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
          <span className="mt-4 block h-5 w-24 rounded-full" style={{ background: accent }} />
          <span className="mt-[5%] block aspect-[16/6] w-full rounded-xl" style={{ background: soft }} />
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
        <div className="mt-3 grid grid-cols-3 gap-2">{[0, 1, 2].map(i => <span key={i} className="block h-10 rounded-lg" style={{ background: i ? '#f1f2f4' : soft }} />)}</div>
        <svg viewBox="0 0 200 60" preserveAspectRatio="none" className="mt-3 h-[38%] w-full" aria-hidden="true">
          <path d="M0 50 C30 44 45 48 70 36 S120 26 140 22 S180 12 200 8 L200 60 L0 60Z" fill={soft} />
          <path d="M0 50 C30 44 45 48 70 36 S120 26 140 22 S180 12 200 8" fill="none" stroke={accent} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </div>
  )
}
