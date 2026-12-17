import { memo, type ReactNode, type RefObject } from 'react'
import {
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Clock,
  FileCheck,
  GraduationCap,
  Home,
  LayoutGrid,
  MapPin,
  MessageCircle,
  Search,
  Wifi,
  type LucideIcon,
} from 'lucide-react'
import { DESIGN_W, SCREEN_H, SCREEN_W } from './phone'

/* ---------- Education Portal Screens (430 × 932 Figma Design) ---------- */

export const C = {
  text: '#07090f',
  sub: '#5b6170',
  ter: '#9095a1',
  info: '#2563eb',
  navy: '#0b2a7a',
  red: '#e5484d',
  amber: '#f5a524',
  green: '#1da54a',
}
export const card = 'flex w-full flex-col overflow-hidden rounded-[14px] border border-[#0b2a7a14] bg-white p-3.5'

export type Tone = 'green' | 'amber' | 'red' | 'blue' | 'neutral'
export const tones: Record<Tone, [string, string, string]> = {
  green: ['#e9f8ee', '#157a3a', '#1da54a'],
  amber: ['#fff6e5', '#7a560f', '#f5a524'],
  red: ['#fdecec', '#b42318', '#e5484d'],
  blue: ['#e8eefc', '#1d3fae', '#2563eb'],
  neutral: ['#f3f4f6', '#5b6170', '#9095a1'],
}

export const kpiCards: [LucideIcon, string, string, string, Tone][] = [
  [CalendarCheck, '98%', 'Attendance', '49 of 50 classes', 'green'],
  [FileCheck, '12 / 14', 'Assignments done', '2 still to submit', 'blue'],
  [Clock, '2', 'Due this week', 'Next: Thursday, 11:59 PM', 'amber'],
  [GraduationCap, '3.62', 'Semester 3 GPA', 'Results are out', 'blue'],
]
/** Classes attended and held, Sunday to Friday. */
export const week: [string, number, number][] = [
  ['Sun', 4, 4],
  ['Mon', 5, 5],
  ['Tue', 3, 4],
  ['Wed', 5, 5],
  ['Thu', 4, 4],
  ['Fri', 2, 2],
]
export const schedule: [string, string, string, Tone][] = [
  ['Database Systems', 'Lecture · Annapurna Block · 9:30', 'Ongoing', 'blue'],
  ['Data Structures in Python', 'Lab · Everest Block · 11:00', 'Next', 'neutral'],
  ['UI/UX Design Studio', 'Workshop · Studio 2 · 1:30', 'Later', 'neutral'],
  ['Mentor check-in', 'Counselling · Room 104 · 3:00', 'Booked', 'green'],
]
const deadlines: [string, string, string, string, boolean][] = [
  ['Data Structures in Python', 'Implement lists, tuples and dictionaries to manage student data efficiently.', 'Sep 04', 'Thu, Sep 11', true],
  ['Relational Database Design', 'Design a normalised schema and ER diagrams for a college management system.', 'Sep 04', 'Mon, Sep 15', false],
  ['Web UI Prototype', 'Build a simple homepage layout using HTML and CSS, focused on structure.', 'Aug 28', 'Submitted', false],
]
const homeTabs: [LucideIcon, string][] = [
  [Home, 'Home'],
  [ClipboardList, 'Assignments'],
  [BookOpen, 'Library'],
  [LayoutGrid, 'More'],
]

function PhoneStatusBar() {
  return (
    <div className="flex h-[59px] w-full items-center px-2.5">
      <span className="flex-1 pt-[5px] text-center text-[18px] leading-7 font-medium">1:47</span>
      <span className="w-[126px]" />
      <span className="flex flex-1 items-center justify-center gap-[5px] pt-[5px]">
        <span className="flex h-3 items-end gap-[2px]">
          {[5, 7, 9, 12].map((b) => (
            <span key={b} className="w-[3px] rounded-[1px] bg-current" style={{ height: b }} />
          ))}
        </span>
        <Wifi size={17} strokeWidth={2.5} />
        <span className="relative h-[13px] w-[27px] rounded-[4px] border-[1.5px] border-current/40 p-[1.5px]">
          <span className="block size-full rounded-[2px] bg-current" />
          <span className="absolute top-[3px] -right-[4px] h-[4px] w-[2px] rounded-r-[1px] bg-current/40" />
        </span>
      </span>
    </div>
  )
}

function PhoneBottomDock({ activeTab }: { activeTab: number }) {
  return (
    <>
      <div className="absolute bottom-[22px] left-5 flex h-[72px] w-[390px] items-center justify-between rounded-full border border-[#e3e6ee] bg-white/95 px-2 shadow-[0_8px_24px_-12px_#0b2a7a33]">
        {homeTabs.map(([Icon, label], i) => (
          <span
            key={label}
            className={`flex h-14 w-[90px] flex-col items-center justify-center gap-1 rounded-full text-[12px] leading-4 font-medium ${
              i === activeTab ? 'bg-[#e8eefc]' : ''
            }`}
            style={{ color: i === activeTab ? C.navy : C.sub }}
          >
            <Icon size={20} strokeWidth={2} />
            {label}
          </span>
        ))}
      </div>
      <span className="absolute bottom-2 left-1/2 h-[5px] w-[139px] -translate-x-1/2 rounded-full bg-[#090a0b]" />
    </>
  )
}

/** A screen drawn at the 430px design width and scaled into the phone. */
function DesignFrame({ children }: { children: ReactNode }) {
  const k = SCREEN_W / DESIGN_W
  return (
    <div className="relative size-full overflow-hidden bg-[#fafafb] text-left" style={{ color: C.text }}>
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width: DESIGN_W, height: SCREEN_H / k, transform: `scale(${k})` }}
      >
        {children}
      </div>
    </div>
  )
}

function ScreenHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="absolute inset-x-0 top-0 z-10 bg-[#fafafb]/95 pb-4">
      <PhoneStatusBar />
      <div className="mx-auto flex w-[390px] items-center justify-between pt-2">
        <div>
          <h4 className="text-[22px] leading-7 font-semibold tracking-[-0.3px]">{title}</h4>
          <span className="text-[13px]" style={{ color: C.sub }}>
            {eyebrow}
          </span>
        </div>
        {children}
      </div>
      <div className="mx-auto mt-4 flex h-11 w-[390px] items-center gap-2 rounded-full bg-[#eef0f4] px-4 text-[14px]" style={{ color: C.ter }}>
        <Search size={17} strokeWidth={2} />
        Search
      </div>
    </div>
  )
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <span className="text-[14px] leading-5 font-semibold tracking-[-0.14px]">{children}</span>
}

function DeadlineCard({ title, body, assigned, due, urgent }: { title: string; body: string; assigned: string; due: string; urgent: boolean }) {
  return (
    <div className={`${card} gap-2.5`}>
      <span className="grid size-9 place-items-center rounded-full bg-[#e8eefc]" style={{ color: C.info }}>
        <ClipboardList size={17} strokeWidth={2} />
      </span>
      <span className="text-[15px] leading-5 font-semibold tracking-[-0.15px]">{title}</span>
      <span className="line-clamp-2 text-[12px] leading-4" style={{ color: C.sub }}>
        {body}
      </span>
      <span className="flex items-center justify-between border-t border-[#eef0f4] pt-2.5 text-[12px] leading-4">
        <span style={{ color: C.sub }}>
          Assigned: <b className="font-semibold" style={{ color: C.text }}>{assigned}</b>
        </span>
        <span style={{ color: C.sub }}>
          {due === 'Submitted' ? '' : 'Due: '}
          <b className="font-semibold" style={{ color: urgent ? C.red : due === 'Submitted' ? C.green : C.text }}>{due}</b>
        </span>
      </span>
    </div>
  )
}

export function HomeScreen({
  scrollOffsetRef,
}: {
  scrollOffsetRef?: RefObject<HTMLDivElement | null>
} = {}) {
  return (
    <DesignFrame>
      <div ref={scrollOffsetRef} className="absolute top-[132px] left-5 flex w-[390px] flex-col gap-4 pb-32">
        <div className="flex items-center gap-2.5 rounded-[12px] bg-[#fdecec] px-3.5 py-3 text-[13px] font-medium" style={{ color: tones.red[1] }}>
          <Bell size={16} strokeWidth={2.2} />
          <span className="flex-1">Semester 3 results are out</span>
          <span className="font-semibold underline underline-offset-2">View result</span>
        </div>

        <div className={`${card} gap-3`}>
          <div className="grid grid-cols-2 divide-x divide-[#eef0f4]">
            {kpiCards.slice(0, 2).map(([Icon, value, label, , tone]) => (
              <div key={label} className="flex items-center gap-3 px-1 first:pl-0 last:pl-4">
                <span className="grid size-10 place-items-center rounded-full" style={{ background: tones[tone][0], color: tones[tone][2] }}>
                  <Icon size={18} strokeWidth={2} />
                </span>
                <span className="flex flex-col">
                  <span className="text-[20px] leading-7 font-semibold tracking-[-0.2px] tabular-nums">{value}</span>
                  <span className="text-[12px] leading-4" style={{ color: C.sub }}>{label}</span>
                </span>
              </div>
            ))}
          </div>
          <span className="border-t border-[#eef0f4] pt-2.5 text-[13px]" style={{ color: C.sub }}>
            You’re doing great. Keep showing up!
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <SectionLabel>Today’s schedule</SectionLabel>
          <div className="flex flex-col gap-2 rounded-[14px] bg-[#dfe7fb] p-4">
            <span className="flex items-start justify-between gap-2">
              <span className="flex flex-col gap-0.5">
                <span className="text-[17px] leading-6 font-semibold tracking-[-0.2px]" style={{ color: C.navy }}>Database Systems</span>
                <span className="text-[12px] leading-4" style={{ color: C.sub }}>Types of databases (relational, NoSQL)</span>
              </span>
              <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold" style={{ color: C.navy }}>Ongoing</span>
            </span>
            <span className="mt-1 flex flex-col gap-1.5 text-[12px] leading-4" style={{ color: C.sub }}>
              <span className="font-semibold" style={{ color: C.info }}>Lecture</span>
              <span className="flex items-center gap-1.5"><MapPin size={13} strokeWidth={2} /> Annapurna Block</span>
              <span className="flex items-center gap-1.5"><Clock size={13} strokeWidth={2} /> 9:30 – 10:30</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="flex items-center justify-between">
            <SectionLabel>Deadline assignments</SectionLabel>
            <TextButton>See all</TextButton>
          </span>
          <div className="flex gap-3">
            <div className="w-[300px] shrink-0">
              <DeadlineCard title={deadlines[0][0]} body={deadlines[0][1]} assigned={deadlines[0][2]} due={deadlines[0][3]} urgent={deadlines[0][4]} />
            </div>
            <div className="w-[300px] shrink-0">
              <DeadlineCard title={deadlines[1][0]} body={deadlines[1][1]} assigned={deadlines[1][2]} due={deadlines[1][3]} urgent={deadlines[1][4]} />
            </div>
          </div>
        </div>

        <div className={`${card} gap-3`}>
          <CardHead title="Classes this week" sub="23 of 24 attended" />
          <div className="grid h-[90px] grid-cols-6 items-end gap-3 px-1">
            {week.map(([day, attended, held], i) => (
              <span key={day} className="flex h-full flex-col items-center justify-end gap-1.5">
                <span className="w-7 rounded-t-[6px]" style={{ height: attended * 13, background: attended < held ? C.amber : i === 3 ? C.navy : C.info }} />
                <span className="text-[11px] leading-3" style={{ color: C.ter }}>{day}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <SectionLabel>Events at college</SectionLabel>
          <div className="relative h-[140px] overflow-hidden rounded-[14px] bg-gradient-to-br from-[#dfe7fb] to-[#c8bdf0]">
            <span className="absolute bottom-3 left-3.5 rounded-full bg-white/90 px-3 py-1 text-[12px] font-semibold" style={{ color: C.navy }}>
              Cultural night · Friday, 5 PM
            </span>
          </div>
        </div>
      </div>

      {/* Top bar */}
      <div className="absolute inset-x-0 top-0 flex h-[132px] flex-col items-center gap-3 bg-[#fafafb]/95 pb-4">
        <PhoneStatusBar />
        <div className="flex w-[390px] items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full text-[14px] font-semibold text-white" style={{ background: C.navy }}>
              K
            </span>
            <div className="flex flex-col">
              <span className="text-[12px] leading-4" style={{ color: C.ter }}>
                Education Portal
              </span>
              <span className="text-[16px] leading-6 font-semibold tracking-[-0.16px]">Good afternoon, Kshitiz</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="grid size-10 place-items-center rounded-full border border-[#e3e6ee] bg-white">
              <Bell size={18} strokeWidth={2} />
            </span>
            <span className="grid size-10 place-items-center rounded-full border border-[#e3e6ee] bg-white">
              <MessageCircle size={18} strokeWidth={2} />
            </span>
          </div>
        </div>
      </div>

      <PhoneBottomDock activeTab={0} />
    </DesignFrame>
  )
}

export function AssignmentsScreen() {
  return (
    <DesignFrame>
      <ScreenHeader eyebrow="Assignments set for you" title="Assignments" />
      <div className="absolute top-[200px] left-5 flex w-[390px] flex-col gap-3">
        <div className="flex gap-2 text-[12px] font-semibold">
          <span className="rounded-full px-3.5 py-1.5 text-white" style={{ background: C.navy }}>Assigned · 2</span>
          <span className="rounded-full border border-[#e3e6ee] bg-white px-3.5 py-1.5" style={{ color: C.sub }}>Deadline</span>
          <span className="rounded-full border border-[#e3e6ee] bg-white px-3.5 py-1.5" style={{ color: C.sub }}>Handed in · 12</span>
        </div>
        {deadlines.map(([title, body, assigned, due, urgent]) => (
          <DeadlineCard key={title} title={title} body={body} assigned={assigned} due={due} urgent={urgent} />
        ))}
      </div>
      <PhoneBottomDock activeTab={1} />
    </DesignFrame>
  )
}

const coverBase = '/assets/projects/education-portal/books/'
const recommended = ['figma', 'ux-strategy', 'sdlc', 'graphic-design']
const programming = ['python', 'react', 'rust', 'java']

function BookCover({ name }: { name: string }) {
  return (
    <img
      src={`${coverBase}${name}.webp`}
      width={112}
      height={150}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      className="h-[150px] w-[112px] shrink-0 rounded-[8px] object-cover shadow-[0_8px_18px_-10px_#0b2a7a66] ring-1 ring-black/5"
    />
  )
}

export function LibraryScreen() {
  return (
    <DesignFrame>
      <ScreenHeader eyebrow="Books that might help you" title="Library">
        <BookOpen size={22} strokeWidth={2} style={{ color: C.navy }} />
      </ScreenHeader>
      <div className="absolute top-[200px] left-5 flex w-[410px] flex-col gap-4">
        <div className={`${card} w-[390px] flex-row gap-3`}>
          <img src={`${coverBase}it.webp`} width={72} height={96} alt="" loading="lazy" decoding="async" draggable={false} className="h-[96px] w-[72px] shrink-0 rounded-[6px] object-cover ring-1 ring-black/5" />
          <span className="flex flex-col gap-1">
            <span className="text-[15px] leading-5 font-semibold">Introduction to IT</span>
            <span className="line-clamp-2 text-[12px] leading-4" style={{ color: C.sub }}>
              How computers, networks and other devices work together.
            </span>
            <span className="mt-auto text-[12px] font-semibold underline underline-offset-2" style={{ color: C.navy }}>Continue reading</span>
          </span>
        </div>
        <SectionLabel>Recommended for you</SectionLabel>
        <div className="flex gap-3">
          {recommended.map(name => <BookCover key={name} name={name} />)}
        </div>
        <SectionLabel>Programming</SectionLabel>
        <div className="flex gap-3">
          {programming.map(name => <BookCover key={name} name={name} />)}
        </div>
      </div>
      <PhoneBottomDock activeTab={2} />
    </DesignFrame>
  )
}

export function CardHead({ title, sub, children }: { title: string; sub: string; children?: ReactNode }) {
  return (
    <div className="flex w-full items-center gap-2">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 whitespace-nowrap">
        <span className="text-[14px] leading-5 font-semibold tracking-[-0.14px]">{title}</span>
        <span className="text-[12px] leading-4 tracking-[-0.12px]" style={{ color: C.sub }}>
          {sub}
        </span>
      </div>
      {children}
    </div>
  )
}

export function Total({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex items-baseline gap-1.5 whitespace-nowrap">
      <span className="text-[20px] leading-7 font-semibold tracking-[-0.2px] tabular-nums">{value}</span>
      <span className="text-[12px] leading-4 tracking-[-0.12px]" style={{ color: C.sub }}>
        {label}
      </span>
    </div>
  )
}

export function TextButton({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-9 items-center px-2 text-[13px] leading-[18px] font-semibold" style={{ color: C.navy }}>
      {children}
    </span>
  )
}

export function Legend({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <div className="flex w-full items-center gap-2 text-[12px] leading-4">
      <span className="size-2 rounded-full" style={{ background: color }} />
      <span className="flex-1" style={{ color: C.sub }}>
        {label}
      </span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  )
}

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  const [bg, fg, dot] = tones[tone]
  return (
    <span
      className="flex h-5 shrink-0 items-center gap-1 rounded-[6px] px-2 text-[12px] leading-4 font-medium whitespace-nowrap"
      style={{ background: bg, color: fg }}
    >
      <span className="size-1.5 rounded-full" style={{ background: dot }} />
      {children}
    </span>
  )
}

export function Row({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <div className="flex min-h-14 w-full items-center gap-3 border-b border-[#eef0f4] py-3 last:border-b-0">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[13px] leading-[18px] font-medium">{title}</span>
        <span className="truncate text-[12px] leading-4" style={{ color: C.sub }}>
          {sub}
        </span>
      </div>
      {children}
    </div>
  )
}

/** 120px radial: present, late and absent out of all classes, starting at 12 o'clock. */
export function AttendanceRing({ ringRef }: { ringRef?: RefObject<HTMLDivElement | null> } = {}) {
  const r = 52
  const c = 2 * Math.PI * r
  const parts: [number, string][] = [
    [47, C.green],
    [2, C.amber],
    [1, C.red],
  ]
  const total = parts.reduce((sum, [n]) => sum + n, 0)
  const gap = 3
  let start = 0
  return (
    <div className="relative size-[120px] shrink-0">
      <div ref={ringRef} className="size-full -rotate-90">
        <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#eef0f4" strokeWidth="14" />
          {parts.map(([n, color]) => {
            const len = (n / total) * c
            const el = (
              <circle
                key={color}
                cx="60"
                cy="60"
                r={r}
                fill="none"
                stroke={color}
                strokeWidth="14"
                strokeDasharray={`${Math.max(len - gap, 1)} ${c}`}
                strokeDashoffset={-start}
              />
            )
            start += len
            return el
          })}
        </svg>
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[18px] leading-7 font-semibold tracking-[-0.18px] tabular-nums">98%</span>
        <span className="text-[12px] leading-4" style={{ color: C.sub }}>
          attendance
        </span>
      </div>
    </div>
  )
}

/* ---------- The old student portal (Before) ---------- */

const LEGACY_METRICS = [
  ['Attend %', '98.0'],
  ['Assign', '12/14'],
  ['Due', '2'],
  ['GPA', '3.62'],
  ['Fees', 'PAID'],
  ['Books', '3'],
] as const

const LEGACY_NOTICES = [
  ['N-2231', 'SEM3_RESULT_PUB', 'EXAM'],
  ['N-2230', 'ASSIGN_DSPY_DUE', 'CS'],
  ['N-2228', 'LIB_RETURN_RMD', 'LIB'],
  ['N-2227', 'ROOM_CHG_ANNA', 'ADM'],
  ['N-2225', 'FEE_INSTALL_2', 'ACC'],
  ['N-2224', 'EVT_CULT_NIGHT', 'SA'],
  ['N-2221', 'TT_REV_WK12', 'ADM'],
  ['N-2219', 'ASSIGN_DB_DES', 'CS'],
] as const

export function LegacyScreen() {
  return (
    <div className="flex size-full flex-col bg-[#f3f4f6] pt-11 font-sans text-[#1f2937]">
      <div className="flex items-center justify-between border-y border-[#d1d5db] bg-[#e5e7eb] px-2.5 py-2">
        <span className="text-[12px] font-semibold tracking-tight text-[#111827]">
          Student Info System
        </span>
        <div className="flex gap-1 text-[12px] font-medium text-[#374151]">
          {['Print', 'Export'].map((btn) => (
            <span
              key={btn}
              className="rounded-[2px] border border-[#9ca3af] bg-white px-1.5 py-0.5"
            >
              {btn}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-6 border-b border-[#d1d5db] bg-[#f9fafb] text-[12px] font-medium text-[#4b5563]">
        {['Notices', 'Results', 'Attend', 'Fees', 'Library', 'Exams'].map((tab, i) => (
          <span
            key={tab}
            className={`truncate border-r border-[#d1d5db] py-1.5 text-center last:border-r-0 ${
              i === 0 ? 'bg-white font-semibold text-[#111827]' : ''
            }`}
          >
            {tab}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-1 p-2">
        {LEGACY_METRICS.map(([label, val]) => (
          <div key={label} className="border border-[#d1d5db] bg-white px-1.5 py-1.5 text-left">
            <div className="text-[12px] text-[#6b7280]">{label}</div>
            <div className="mt-0.5 font-mono text-[12px] font-semibold tabular-nums text-[#111827]">
              {val}
            </div>
          </div>
        ))}
      </div>

      <div className="mx-2 flex-1 overflow-hidden border border-[#d1d5db] bg-white">
        <div className="border-b border-[#d1d5db] bg-[#f9fafb] px-2 py-1 text-[12px] font-semibold text-[#374151]">
          NOTICE BOARD (ALL DEPTS)
        </div>
        <table className="w-full border-collapse text-left text-[12px]">
          <thead>
            <tr className="border-b border-[#e5e7eb] bg-[#f9fafb] text-[12px] text-[#6b7280]">
              <th className="px-2 py-1 font-medium">ID</th>
              <th className="px-1 py-1 font-medium">NOTICE</th>
              <th className="px-2 py-1 text-right font-medium">DEPT</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {LEGACY_NOTICES.map(([id, notice, dept]) => (
              <tr key={id} className="border-b border-[#f3f4f6] last:border-b-0">
                <td className="px-2 py-1.5 text-[#374151] tabular-nums">{id}</td>
                <td className="max-w-[110px] truncate px-1 py-1.5 text-[#4b5563]">{notice}</td>
                <td className="px-2 py-1.5 text-right font-semibold text-[#374151]">{dept}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-[#d1d5db] bg-[#e5e7eb] px-2.5 pt-2 pb-5 text-[12px] text-[#4b5563]">
        <span className="font-mono tabular-nums">1–8 of 412</span>
        <div className="flex gap-1">
          <span className="rounded-[2px] border border-[#9ca3af] bg-white px-1.5 py-0.5">
            Prev
          </span>
          <span className="rounded-[2px] border border-[#9ca3af] bg-white px-1.5 py-0.5">
            Next
          </span>
        </div>
      </div>
    </div>
  )
}

/* Memoised for the film: each screen is mounted several times and never changes. */
export const Dashboard = memo(HomeScreen)
export const LegacyDashboard = memo(LegacyScreen)
export const Assignments = memo(AssignmentsScreen)
export const Library = memo(LibraryScreen)
