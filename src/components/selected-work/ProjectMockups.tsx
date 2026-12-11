import type { ReactNode } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BarChart2,
  Calendar,
  CalendarCheck,
  CalendarX,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  CloudRain,
  Compass,
  FileSpreadsheet,
  FileText,
  HelpCircle,
  Inbox,
  Info,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Moon,
  Mountain,
  Phone,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  Users,
} from 'lucide-react'

export type ProjectId =
  | 'kosh-lending'
  | 'tara-health'
  | 'pahad-trails'
  | 'saathi-hr'
  | 'mitra-pay'
  | 'lumbini-stays'

const PASTEL_BY_PROJECT: Record<ProjectId, string> = {
  'kosh-lending': 'var(--pastel-sky)',
  'tara-health': 'var(--pastel-peach)',
  'pahad-trails': 'var(--pastel-sand)',
  'saathi-hr': 'var(--pastel-sage)',
  'mitra-pay': 'var(--pastel-mist)',
  'lumbini-stays': 'var(--pastel-peach)',
}

const ICON_STROKE = 1.75

/* ---------- Shared miniature stage primitives (whites, quiet greys, #0066cc brand blue only) ---------- */

function FillerBar({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`block rounded-full bg-[#e5e7eb] ${className}`} />
}

function WindowDots() {
  return (
    <div className="flex items-center gap-1 @2xl:gap-1.5" aria-hidden="true">
      <span className="size-1.5 rounded-full bg-[#d9dbe0] @md:size-2" />
      <span className="size-1.5 rounded-full bg-[#d9dbe0] @md:size-2" />
      <span className="size-1.5 rounded-full bg-[#d9dbe0] @md:size-2" />
    </div>
  )
}

function AppWindow({
  title,
  rightSlot,
  children,
}: {
  title: string
  rightSlot?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="absolute inset-x-[4.5%] top-[8.5%] bottom-0 flex flex-col overflow-hidden rounded-t-[13px] bg-white ring-1 ring-black/[0.08] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.18),0_2px_6px_rgba(0,0,0,0.06)] @md:inset-x-[6.5%] @md:top-[10.5%] @md:rounded-t-[16px] @2xl:inset-x-[7.5%] @2xl:top-[11.5%]">
      <div className="flex h-6 shrink-0 items-center justify-between border-b border-[#ededf0] bg-[#fafafa] px-2.5 @md:h-8 @md:px-3.5 @2xl:h-9 @2xl:px-4">
        <div className="flex min-w-0 items-center gap-2 @md:gap-2.5">
          <WindowDots />
          <span className="truncate text-[9.5px] font-semibold tracking-[-0.01em] text-[#1d1d1f] @md:text-[11px] @2xl:text-[12px]">
            {title}
          </span>
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
      <div className="flex min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  )
}

function BrowserWindow({
  url,
  children,
}: {
  url: string
  children: ReactNode
}) {
  return (
    <div className="absolute inset-x-[4.5%] top-[8.5%] bottom-0 flex flex-col overflow-hidden rounded-t-[13px] bg-white ring-1 ring-black/[0.08] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.18),0_2px_6px_rgba(0,0,0,0.06)] @md:inset-x-[6.5%] @md:top-[10.5%] @md:rounded-t-[16px] @2xl:inset-x-[7.5%] @2xl:top-[11.5%]">
      <div className="relative flex h-6 shrink-0 items-center border-b border-[#ededf0] bg-[#fafafa] px-2.5 @md:h-8 @md:px-3.5 @2xl:h-9 @2xl:px-4">
        <WindowDots />
        <div className="mx-auto flex max-w-[64%] items-center gap-1 rounded-full bg-[#f0f1f4] px-2.5 py-0.5 text-[8.5px] font-semibold text-[#6e6e73] @md:px-3 @md:py-1 @md:text-[10px] @2xl:text-[11px]">
          <Lock className="size-2 shrink-0 text-[#6e6e73] @md:size-2.5" strokeWidth={ICON_STROKE} aria-hidden="true" />
          <span className="truncate">{url}</span>
        </div>
        <div className="w-6 shrink-0 @md:w-8" aria-hidden="true" />
      </div>
      <div className="min-h-0 flex-1 overflow-hidden bg-white">{children}</div>
    </div>
  )
}

function PhoneFrame({
  className = '',
  elevated = true,
  children,
}: {
  className?: string
  elevated?: boolean
  children: ReactNode
}) {
  return (
    <div
      className={`flex flex-col overflow-hidden rounded-t-[24px] bg-[#1d1d1f] p-[4px] pb-0 ring-1 ring-black/15 @md:rounded-t-[32px] @md:p-[5px] @md:pb-0 ${
        elevated
          ? 'shadow-[0_24px_48px_-16px_rgba(0,0,0,0.22),0_2px_6px_rgba(0,0,0,0.08)]'
          : 'shadow-[0_14px_30px_-14px_rgba(0,0,0,0.16),0_1px_4px_rgba(0,0,0,0.05)]'
      } ${className}`}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-[20px] bg-white @md:rounded-t-[27px]">
        {/* Authentic iOS top status bar with Dynamic Island */}
        <div className="relative flex h-5 shrink-0 items-center justify-between px-3 pt-1 @md:h-7 @md:px-4 @md:pt-1.5">
          <span className="text-[8px] font-bold tracking-[-0.02em] text-[#1d1d1f] tabular-nums @md:text-[9.5px]">
            9:41
          </span>
          <span
            aria-hidden="true"
            className="absolute top-1.5 left-1/2 h-[7px] w-9 -translate-x-1/2 rounded-full bg-[#1d1d1f] @md:top-2 @md:h-[10px] @md:w-12"
          />
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="h-1.5 w-2.5 rounded-[2px] border border-[#1d1d1f]/50 p-[1px]">
              <span className="block h-full w-full rounded-[1px] bg-[#1d1d1f]" />
            </span>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
      </div>
    </div>
  )
}

/* ============================================================================================
 * 1. KOSH LENDING — Fintech Web App (Underwriting cockpit vs. 4-tab legacy table)
 * ============================================================================================ */

function KoshLendingAfter() {
  return (
    <AppWindow
      title="Underwriting"
      rightSlot={
        <span className="inline-flex items-center gap-1 rounded-full bg-[#0066cc]/10 px-2 py-0.5 text-[8.5px] font-semibold text-[#0066cc] tabular-nums @md:text-[10px]">
          <span className="size-1.5 rounded-full bg-[#0066cc]" />
          Priority queue
        </span>
      }
    >
      {/* Left compact navigation rail */}
      <div className="hidden w-[16%] shrink-0 flex-col gap-1.5 border-r border-[#ededf0] bg-[#fafafa] p-2 @md:flex @2xl:p-3">
        <div className="flex items-center gap-1.5 rounded-md bg-[#0066cc]/10 px-2 py-1.5 text-[#0066cc]">
          <Inbox className="size-3 shrink-0" strokeWidth={ICON_STROKE} aria-hidden="true" />
          <span className="truncate text-[10px] font-semibold @2xl:text-[11px]">Queue</span>
        </div>
        {[
          { Icon: FileText, w: 'w-9' },
          { Icon: ShieldCheck, w: 'w-11' },
          { Icon: BarChart2, w: 'w-8' },
        ].map(({ Icon, w }, idx) => (
          <div key={idx} className="flex items-center gap-1.5 px-2 py-1 text-[#6e6e73]">
            <Icon className="size-3 shrink-0" strokeWidth={ICON_STROKE} aria-hidden="true" />
            <FillerBar className={`h-1.5 ${w}`} />
          </div>
        ))}
      </div>

      {/* Center: Today's queue with pinned overdue borrower at top */}
      <div className="flex min-w-0 flex-1 flex-col p-2.5 @md:p-3.5 @2xl:p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold tracking-[-0.02em] text-[#1d1d1f] @md:text-[12px] @2xl:text-[13.5px]">
            Today&apos;s queue
          </span>
          <span className="hidden text-[8.5px] font-semibold text-[#6e6e73] @md:inline @md:text-[10px]">
            Urgent first
          </span>
        </div>

        <div className="mt-2 space-y-1.5 @md:mt-2.5 @md:space-y-2">
          {/* Pinned overdue file — focal hero row */}
          <div className="relative flex items-center justify-between gap-2 rounded-lg border border-[#0066cc]/25 bg-[#0066cc]/[0.05] px-2.5 py-2 @md:px-3 @md:py-2.5">
            <span aria-hidden="true" className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-full bg-[#0066cc]" />
            <div className="min-w-0 pl-1">
              <span className="block truncate text-[10px] font-bold text-[#1d1d1f] @md:text-[11.5px] @2xl:text-[12.5px]">
                R. Shrestha
              </span>
              <span className="mt-0.5 block truncate text-[8px] font-semibold text-[#6e6e73] tabular-nums @md:text-[9.5px]">
                LN-408 · Overdue
              </span>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0066cc] px-2 py-0.5 text-[8px] font-semibold text-white @md:px-2.5 @md:py-1 @md:text-[10px]">
              <AlertCircle className="size-2.5 shrink-0 @md:size-3" strokeWidth={ICON_STROKE} aria-hidden="true" />
              Action needed
            </span>
          </div>

          {/* Compact synchronized check strip on < @sm where the right split column is hidden */}
          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#ededf0] bg-[#fafafa] px-2.5 py-2 @sm:hidden">
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1 text-[8.5px] font-semibold text-[#1d1d1f]">
                <CheckCircle2 className="size-3 shrink-0 text-[#0066cc]" strokeWidth={ICON_STROKE} aria-hidden="true" />
                Income verified
              </span>
              <span className="inline-flex items-center gap-1 text-[8.5px] font-semibold text-[#1d1d1f]">
                <ShieldCheck className="size-3 shrink-0 text-[#0066cc]" strokeWidth={ICON_STROKE} aria-hidden="true" />
                Collateral check
              </span>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0066cc] px-2.5 py-1 text-[8.5px] font-semibold text-white">
              <span>Review decision</span>
              <ArrowRight className="size-2.5 shrink-0" strokeWidth={ICON_STROKE} aria-hidden="true" />
            </span>
          </div>

          {/* Second queue item */}
          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#ededf0] bg-white px-2.5 py-1.5 @md:px-3 @md:py-2">
            <div className="min-w-0">
              <span className="block truncate text-[9.5px] font-semibold text-[#1d1d1f] @md:text-[11px]">
                S. Gurung
              </span>
              <FillerBar className="mt-1.5 h-1.5 w-16" />
            </div>
            <span className="shrink-0 rounded-full bg-[#f5f5f7] px-2 py-0.5 text-[8.5px] font-semibold text-[#6e6e73] @md:text-[10px]">
              Review
            </span>
          </div>

          {/* Lower filler rows bleeding naturally off the bottom */}
          {[
            ['w-20', 'w-12'],
            ['w-24', 'w-14'],
            ['w-16', 'w-11'],
            ['w-22', 'w-10'],
          ].map(([topW, subW], i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-2 rounded-lg border border-[#f2f3f5] px-2.5 py-2 @md:px-3 @2xl:py-2.5"
            >
              <div className="space-y-1.5">
                <FillerBar className={`h-2 ${topW}`} />
                <FillerBar className={`h-1.5 ${subW} bg-[#f0f1f4]`} />
              </div>
              <FillerBar className="h-4 w-11 rounded-full bg-[#f2f3f5]" />
            </div>
          ))}
        </div>
      </div>

      {/* Right synchronized income evidence & risk checklist panel */}
      <div className="hidden w-[42%] shrink-0 flex-col border-l border-[#ededf0] bg-[#fafafa] p-2.5 @sm:flex @md:w-[39%] @md:p-3.5 @2xl:p-4">
        <div className="flex items-center justify-between gap-1">
          <span className="truncate text-[9.5px] font-bold text-[#1d1d1f] tabular-nums @md:text-[11px] @2xl:text-[12px]">
            File LN-408
          </span>
          <span className="text-[8px] font-semibold text-[#0066cc] @md:text-[9.5px]">Synced</span>
        </div>

        <div className="mt-2 space-y-1.5 @md:mt-2.5 @md:space-y-2">
          <div className="rounded-lg border border-[#e5e7eb] bg-white p-2 @md:p-2.5">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3 shrink-0 text-[#0066cc] @md:size-3.5" strokeWidth={ICON_STROKE} aria-hidden="true" />
              <span className="truncate text-[9px] font-semibold text-[#1d1d1f] @md:text-[10.5px] @2xl:text-[11.5px]">
                Income verified
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 pl-4.5">
              <FillerBar className="h-1.5 w-12 bg-[#e5e7eb]" />
              <FillerBar className="h-1.5 w-7 bg-[#f0f1f4]" />
            </div>
          </div>

          <div className="rounded-lg border border-[#e5e7eb] bg-white p-2 @md:p-2.5">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="size-3 shrink-0 text-[#0066cc] @md:size-3.5" strokeWidth={ICON_STROKE} aria-hidden="true" />
              <span className="truncate text-[9px] font-semibold text-[#1d1d1f] @md:text-[10.5px] @2xl:text-[11.5px]">
                Collateral check
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 pl-4.5">
              <FillerBar className="h-1.5 w-14 bg-[#e5e7eb]" />
            </div>
          </div>
        </div>

        <div className="mt-2.5 @md:mt-3">
          <div className="inline-flex w-full items-center justify-center gap-1 rounded-full bg-[#0066cc] px-2.5 py-1.5 text-[9px] font-semibold text-white @md:py-2 @md:text-[10.5px]">
            <span>Review decision</span>
            <ArrowRight className="size-2.5 shrink-0 @md:size-3" strokeWidth={ICON_STROKE} aria-hidden="true" />
          </div>
        </div>

        {/* Quiet lower document-evidence stub so tall Case Study viewports bleed cleanly */}
        <div className="mt-3 space-y-2 rounded-lg border border-[#ededf0] bg-white p-2.5 @2xl:mt-4 @2xl:p-3">
          <FillerBar className="h-2 w-2/3 bg-[#e5e7eb]" />
          <div className="space-y-1.5">
            <FillerBar className="h-1.5 w-full bg-[#f0f1f4]" />
            <FillerBar className="h-1.5 w-4/5 bg-[#f0f1f4]" />
            <FillerBar className="h-1.5 w-3/5 bg-[#f0f1f4]" />
          </div>
        </div>
      </div>
    </AppWindow>
  )
}

function KoshLendingBefore() {
  const rows = [
    { id: 'LN-402', w: 'w-14', status: 'Active', overdue: false },
    { id: 'LN-404', w: 'w-16', status: 'Active', overdue: false },
    { id: 'LN-406', w: 'w-12', status: 'Pending', overdue: false },
    { id: 'LN-408', w: 'w-15', status: 'Overdue', overdue: true },
    { id: 'LN-411', w: 'w-11', status: 'Active', overdue: false },
    { id: 'LN-413', w: 'w-16', status: 'Active', overdue: false },
    { id: 'LN-415', w: 'w-13', status: 'Pending', overdue: false },
    { id: 'LN-418', w: 'w-12', status: 'Active', overdue: false },
  ]
  return (
    <AppWindow
      title="Loan Console · Legacy"
      rightSlot={
        <span className="text-[8.5px] font-semibold text-[#6e6e73] @md:text-[10px]">4 tabs</span>
      }
    >
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Fragmented 4-tab bar */}
        <div className="flex items-center gap-3 border-b border-[#e5e7eb] bg-[#fafafa] px-3 pt-1.5 @md:gap-5 @md:px-4 @md:pt-2">
          {['Files', 'Docs', 'Risk', 'Notes'].map((tab, i) => (
            <span
              key={tab}
              className={`border-b-2 pb-1.5 text-[9px] font-semibold @md:text-[10.5px] ${
                i === 0 ? 'border-[#1d1d1f] text-[#1d1d1f]' : 'border-transparent text-[#6e6e73]'
              }`}
            >
              {tab}
            </span>
          ))}
        </div>

        {/* Friction cue */}
        <div className="flex items-center justify-between border-b border-[#ededf0] bg-[#f5f5f7] px-3 py-1.5 @md:px-4 @md:py-2">
          <span className="inline-flex items-center gap-1.5 text-[8.5px] font-semibold text-[#333333] @md:text-[10px]">
            <ArrowLeftRight className="size-3 shrink-0 text-[#6e6e73]" strokeWidth={ICON_STROKE} aria-hidden="true" />
            Switch tab to view payslip
          </span>
          <FillerBar className="h-1.5 w-10 bg-[#d9dbe0]" />
        </div>

        {/* Dense legacy table hiding overdue file deep inside */}
        <div className="flex-1 px-3 pt-2 @md:px-4 @md:pt-2.5">
          <div className="grid grid-cols-[1.1fr_1.4fr_1fr_0.8fr] gap-2 border-b border-[#e5e7eb] pb-1.5 text-[8px] font-semibold text-[#6e6e73] @md:text-[9.5px]">
            <span>File</span>
            <span>Borrower</span>
            <span>Status</span>
            <span className="text-right">Tab</span>
          </div>
          {rows.map(row => (
            <div
              key={row.id}
              className="grid grid-cols-[1.1fr_1.4fr_1fr_0.8fr] items-center gap-2 border-b border-[#f0f1f4] py-1.5 text-[8.5px] @md:py-2 @md:text-[10px] @2xl:py-2.5"
            >
              <span className="font-semibold text-[#6e6e73] tabular-nums">{row.id}</span>
              <FillerBar className={`h-1.5 ${row.w}`} />
              <span className={row.overdue ? 'font-semibold text-[#1d1d1f]' : 'text-[#6e6e73]'}>
                {row.status}
              </span>
              <span className="text-right text-[8px] text-[#6e6e73] @md:text-[9px]">Docs →</span>
            </div>
          ))}
        </div>
      </div>
    </AppWindow>
  )
}

/* ============================================================================================
 * 2. TARA HEALTH — Healthcare Mobile (Dual iPhone slot-first vs. 12-field form wall)
 * ============================================================================================ */

function TaraHealthAfter() {
  return (
    <div className="absolute inset-x-[4%] top-[7%] bottom-0 flex items-end justify-center @md:inset-x-[6%] @md:top-[9%]">
      {/* Front primary phone */}
      <PhoneFrame elevated className="relative z-10 h-full w-[52%] max-w-[238px] @2xl:max-w-[292px]">
        <div className="flex flex-1 flex-col px-2.5 pt-1.5 @md:px-3.5 @md:pt-2.5 @2xl:px-4 @2xl:pt-3">
          <span className="text-[10.5px] font-bold tracking-[-0.02em] text-[#1d1d1f] @md:text-[13px] @2xl:text-[15px]">
            Book a visit
          </span>

          {/* Doctor card */}
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#ededf0] bg-[#fafafa] p-2 @md:mt-2.5 @md:p-2.5 @2xl:p-3">
            <div className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-[#0066cc] ring-1 ring-black/[0.06] @md:size-8 @2xl:size-9">
              <Stethoscope className="size-3 @md:size-4" strokeWidth={ICON_STROKE} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block truncate text-[9.5px] font-bold text-[#1d1d1f] @md:text-[11px] @2xl:text-[12.5px]">
                Dr. M. Adhikari
              </span>
              <span className="block truncate text-[8px] text-[#6e6e73] @md:text-[9.5px] @2xl:text-[10.5px]">
                General clinic
              </span>
            </div>
          </div>

          {/* Instant tappable time slots */}
          <div className="mt-2.5 flex items-center justify-between @md:mt-3 @2xl:mt-4">
            <span className="text-[8.5px] font-semibold text-[#1d1d1f] @md:text-[10px] @2xl:text-[11px]">
              3 slots today
            </span>
            <span className="text-[8px] font-semibold text-[#6e6e73] @md:text-[9.5px]">Tap to pick</span>
          </div>

          <div className="mt-1.5 grid grid-cols-3 gap-1 @md:mt-2 @md:gap-1.5">
            {[
              { time: '10:30 AM', selected: true },
              { time: '11:15 AM', selected: false },
              { time: '2:00 PM', selected: false },
            ].map(slot => (
              <div
                key={slot.time}
                className={`rounded-lg py-1.5 text-center text-[7.5px] font-semibold tabular-nums @md:py-2 @md:text-[9px] @2xl:py-2.5 @2xl:text-[10px] ${
                  slot.selected
                    ? 'bg-[#0066cc] text-white'
                    : 'border border-[#e5e7eb] bg-white text-[#1d1d1f]'
                }`}
              >
                {slot.time}
              </div>
            ))}
          </div>

          {/* Primary confirm CTA */}
          <div className="mt-2.5 flex items-center justify-center gap-1 rounded-full bg-[#0066cc] py-1.5 text-[9px] font-semibold text-white @md:mt-3.5 @md:py-2 @md:text-[10.5px] @2xl:mt-4 @2xl:py-2.5 @2xl:text-[11.5px]">
            <span>Confirm slot</span>
            <ArrowRight className="size-2.5 shrink-0 @md:size-3" strokeWidth={ICON_STROKE} aria-hidden="true" />
          </div>

          {/* Lower clinic filler card for clean bottom bleed on tall viewports */}
          <div className="mt-3 rounded-xl border border-[#f0f1f4] bg-[#fafafa] p-2.5 @md:mt-4 @2xl:p-3">
            <FillerBar className="h-2 w-2/3" />
            <FillerBar className="mt-2 h-1.5 w-4/5 bg-[#f0f1f4]" />
            <FillerBar className="mt-1.5 h-1.5 w-1/2 bg-[#f0f1f4]" />
          </div>
        </div>
      </PhoneFrame>

      {/* Staggered satellite confirmation receipt phone */}
      <PhoneFrame elevated={false} className="-ml-3 h-[82%] w-[43%] max-w-[198px] @md:-ml-2 @md:h-[84%] @2xl:max-w-[244px]">
        <div className="flex flex-1 flex-col items-center px-2.5 pt-3 text-center @md:px-3 @md:pt-4 @2xl:px-4 @2xl:pt-5">
          <div className="grid size-7 place-items-center rounded-full bg-[#0066cc]/10 text-[#0066cc] @md:size-9 @2xl:size-10">
            <Check className="size-3.5 @md:size-4 @2xl:size-5" strokeWidth={ICON_STROKE} aria-hidden="true" />
          </div>
          <span className="mt-2 text-[9.5px] font-bold text-[#1d1d1f] @md:text-[11px] @2xl:text-[12.5px]">
            Visit confirmed
          </span>
          <span className="mt-0.5 text-[8px] font-semibold text-[#6e6e73] tabular-nums @md:text-[9.5px] @2xl:text-[10.5px]">
            Today · 10:30 AM
          </span>

          <div className="mt-2.5 w-full rounded-xl border border-[#ededf0] bg-[#fafafa] p-2 text-left @md:mt-3 @md:p-2.5 @2xl:p-3">
            <div className="flex items-center gap-1.5 text-[8px] font-semibold text-[#1d1d1f] @md:text-[9.5px] @2xl:text-[10.5px]">
              <Calendar className="size-2.5 shrink-0 text-[#0066cc] @md:size-3" strokeWidth={ICON_STROKE} aria-hidden="true" />
              <span className="truncate">Dr. M. Adhikari</span>
            </div>
            <FillerBar className="mt-2 h-1.5 w-2/3" />
            <FillerBar className="mt-1.5 h-1.5 w-1/2 bg-[#f0f1f4]" />
          </div>

          <div className="mt-2.5 w-full space-y-1.5 rounded-xl border border-[#f0f1f4] p-2.5 @2xl:mt-3">
            <FillerBar className="h-1.5 w-3/4" />
            <FillerBar className="h-1.5 w-1/2 bg-[#f0f1f4]" />
          </div>
        </div>
      </PhoneFrame>
    </div>
  )
}

function TaraHealthBefore() {
  const fields = [
    'Full legal name',
    'Date of birth',
    'Citizenship number',
    'Ward & street address',
    'Emergency contact',
    'Blood group',
    'Insurance policy ID',
    'Previous clinic visit',
    'Referring doctor',
  ]
  return (
    <div className="absolute inset-x-[4%] top-[7%] bottom-0 flex items-end justify-center @md:inset-x-[6%] @md:top-[9%]">
      {/* Front cramped 12-field registration wall */}
      <PhoneFrame elevated className="relative z-10 h-full w-[54%] max-w-[244px] @2xl:max-w-[296px]">
        <div className="flex flex-1 flex-col px-2.5 pt-1.5 @md:px-3.5 @md:pt-2 @2xl:px-4">
          <div className="flex items-center justify-between">
            <span className="text-[9.5px] font-bold text-[#1d1d1f] @md:text-[11.5px] @2xl:text-[13px]">
              Registration
            </span>
            <span className="text-[8px] font-semibold text-[#6e6e73] tabular-nums @md:text-[9.5px]">
              12 fields
            </span>
          </div>

          <div className="mt-1.5 space-y-1 @md:mt-2 @md:space-y-1.5">
            {fields.map(label => (
              <div
                key={label}
                className="flex items-center justify-between rounded-md border border-[#e0e0e0] bg-[#fafafa] px-2 py-1 @md:py-1.5"
              >
                <span className="truncate text-[7.5px] text-[#6e6e73] @md:text-[9px] @2xl:text-[10px]">{label}</span>
                <span className="text-[7.5px] text-[#6e6e73]">*</span>
              </div>
            ))}
          </div>

          <div className="mt-2 rounded-full bg-[#e5e7eb] py-1.5 text-center text-[8px] font-semibold text-[#6e6e73] @md:text-[9.5px]">
            Fill all fields to see slots
          </div>
        </div>
      </PhoneFrame>

      {/* Satellite phone showing blocked appointment view */}
      <PhoneFrame elevated={false} className="-ml-3 h-[78%] w-[41%] max-w-[188px] @md:-ml-2 @2xl:max-w-[236px]">
        <div className="flex flex-1 flex-col items-center justify-start px-3 pt-5 text-center @2xl:pt-7">
          <div className="grid size-7 place-items-center rounded-full bg-[#f5f5f7] text-[#6e6e73] @2xl:size-9">
            <Phone className="size-3.5 @2xl:size-4" strokeWidth={ICON_STROKE} aria-hidden="true" />
          </div>
          <span className="mt-2 text-[9px] font-semibold text-[#1d1d1f] @md:text-[10px] @2xl:text-[11.5px]">
            Slots hidden
          </span>
          <span className="mt-0.5 text-[7.5px] text-[#6e6e73] @md:text-[9px] @2xl:text-[10px]">
            Call desk to book
          </span>
          <div className="mt-3 w-full space-y-1.5 @2xl:mt-4">
            <FillerBar className="h-1.5 w-full" />
            <FillerBar className="mx-auto h-1.5 w-2/3" />
          </div>
        </div>
      </PhoneFrame>
    </div>
  )
}

/* ============================================================================================
 * 3. PAHAD TRAILS — Travel Website (Fact Strip + Elevation SVG vs. Buried photo wall)
 * ============================================================================================ */

function PahadTrailsAfter() {
  const facts = [
    { Icon: Clock, label: '5 days' },
    { Icon: Mountain, label: '4,500 m' },
    { Icon: TrendingUp, label: 'Moderate' },
    { Icon: Calendar, label: 'Oct–Nov' },
  ]
  return (
    <BrowserWindow url="pahadtrails.com/mardi-himal">
      <div className="flex h-full flex-col px-3 pt-2.5 @md:px-5 @md:pt-4 @2xl:px-6 @2xl:pt-5">
        {/* Editorial trek title + action */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="block truncate text-[12px] font-bold tracking-[-0.03em] text-[#1d1d1f] @md:text-[16px] @2xl:text-[19px]">
              Mardi Himal Trek
            </span>
            <span className="block text-[8.5px] text-[#6e6e73] @md:text-[10.5px] @2xl:text-[11.5px]">
              Annapurna ridge route
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0066cc] px-2.5 py-1 text-[8.5px] font-semibold text-white @md:px-3.5 @md:py-1.5 @md:text-[10.5px] @2xl:text-[11.5px]">
            <Compass className="size-2.5 shrink-0 @md:size-3" strokeWidth={ICON_STROKE} aria-hidden="true" />
            Check route
          </span>
        </div>

        {/* Immediate top Fact Strip */}
        <div className="mt-2.5 grid grid-cols-4 divide-x divide-[#e5e7eb] rounded-xl border border-[#e5e7eb] bg-[#fafafa] py-1.5 @md:mt-3.5 @md:py-2.5 @2xl:mt-4 @2xl:py-3">
          {facts.map(({ Icon, label }) => (
            <div key={label} className="flex items-center justify-center gap-1 px-1 @md:gap-1.5 @md:px-2">
              <Icon className="hidden size-3 shrink-0 text-[#0066cc] @md:block @2xl:size-3.5" strokeWidth={ICON_STROKE} aria-hidden="true" />
              <span className="truncate text-[8.5px] font-bold text-[#1d1d1f] tabular-nums @md:text-[10.5px] @2xl:text-[12px]">
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* Clean Elevation Contour SVG */}
        <div className="relative mt-2.5 flex flex-1 flex-col overflow-hidden rounded-t-xl border border-b-0 border-[#ededf0] bg-[#fafafa] px-2.5 pt-2 @md:mt-3.5 @md:px-4 @md:pt-3 @2xl:mt-4">
          <div className="flex items-center justify-between text-[8px] font-semibold text-[#6e6e73] @md:text-[9.5px] @2xl:text-[10.5px]">
            <span>Elevation profile</span>
            <span className="rounded-full bg-[#0066cc]/10 px-2 py-0.5 text-[#0066cc] tabular-nums">
              High Camp · 4,500 m
            </span>
          </div>

          <svg
            viewBox="0 0 360 110"
            preserveAspectRatio="none"
            className="mt-1.5 min-h-[60px] flex-1 w-full @md:mt-2"
            aria-hidden="true"
          >
            {/* Reference altitude hairlines */}
            <line x1="0" y1="22" x2="360" y2="22" stroke="#e5e7eb" strokeDasharray="3 3" strokeWidth="1" />
            <line x1="0" y1="58" x2="360" y2="58" stroke="#e5e7eb" strokeDasharray="3 3" strokeWidth="1" />
            <line x1="0" y1="92" x2="360" y2="92" stroke="#e5e7eb" strokeWidth="1" />
            {/* Soft blue elevation area */}
            <path
              d="M0 94 C42 90, 68 78, 108 66 C148 54, 184 44, 224 28 C246 19, 258 18, 272 24 C306 40, 334 64, 360 76 L360 110 L0 110 Z"
              fill="rgba(0, 102, 204, 0.1)"
            />
            {/* Elevation contour ridge line */}
            <path
              d="M0 94 C42 90, 68 78, 108 66 C148 54, 184 44, 224 28 C246 19, 258 18, 272 24 C306 40, 334 64, 360 76"
              fill="none"
              stroke="#0066cc"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Summit marker */}
            <circle cx="256" cy="20" r="6" fill="rgba(0, 102, 204, 0.16)" />
            <circle cx="256" cy="20" r="3" fill="#0066cc" />
          </svg>

          {/* Quiet day markers anchoring the elevation axis */}
          <div className="hidden justify-between border-t border-[#ededf0] py-2 text-[9px] font-semibold text-[#6e6e73] tabular-nums @md:flex @2xl:text-[10px]">
            {['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5'].map(d => (
              <span key={d}>{d}</span>
            ))}
          </div>
        </div>
      </div>
    </BrowserWindow>
  )
}

function PahadTrailsBefore() {
  return (
    <BrowserWindow url="pahadtrails.com/treks">
      <div className="flex h-full flex-col">
        {/* Giant generic marketing photo block pushing facts off-screen */}
        <div className="relative flex h-[64%] flex-col items-center justify-center overflow-hidden bg-[#eceef2] px-4 text-center">
          <svg
            viewBox="0 0 360 120"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 h-[78%] w-full"
            aria-hidden="true"
          >
            <path d="M0 120 L70 52 L135 92 L225 26 L305 84 L360 48 L360 120 Z" fill="#dfe2e8" />
            <path d="M0 120 L110 74 L190 105 L280 56 L360 95 L360 120 Z" fill="#d3d7df" />
          </svg>
          <span className="relative z-10 text-[11px] font-bold tracking-[-0.02em] text-[#1d1d1f] @md:text-[15px] @2xl:text-[18px]">
            Himalayan Adventures
          </span>
          <span className="relative z-10 mt-1 text-[8px] font-semibold text-[#6e6e73] @md:text-[10px] @2xl:text-[11px]">
            Details below · Scroll to read
          </span>
        </div>

        {/* Buried filler + generic email enquiry prompt */}
        <div className="flex flex-1 flex-col justify-start bg-white px-4 pt-3 @md:px-6 @md:pt-4">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1.5">
              <FillerBar className="h-2 w-28 @md:w-44" />
              <FillerBar className="h-1.5 w-20 bg-[#f0f1f4] @md:w-32" />
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#d9dbe0] bg-[#fafafa] px-2.5 py-1 text-[8.5px] font-semibold text-[#333333] @md:px-3.5 @md:py-1.5 @md:text-[10px]">
              <Mail className="size-2.5 shrink-0 text-[#6e6e73] @md:size-3" strokeWidth={ICON_STROKE} aria-hidden="true" />
              Enquire by email
            </span>
          </div>
          <div className="mt-4 hidden space-y-2 @2xl:block">
            <FillerBar className="h-1.5 w-3/4 bg-[#f0f1f4]" />
            <FillerBar className="h-1.5 w-1/2 bg-[#f0f1f4]" />
          </div>
        </div>
      </div>
    </BrowserWindow>
  )
}

/* ============================================================================================
 * 4. SAATHI HR — Enterprise Web App (Team calendar with clash cue vs. Detached inbox)
 * ============================================================================================ */

function SaathiHrAfter() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  return (
    <AppWindow
      title="Team calendar"
      rightSlot={
        <span className="text-[8.5px] font-semibold text-[#6e6e73] tabular-nums @md:text-[10px]">
          12 – 16 May
        </span>
      }
    >
      <div className="flex min-w-0 flex-1 flex-col p-2.5 @md:p-3.5 @2xl:p-4">
        {/* Inline clash decision bar right above the calendar grid */}
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#0066cc]/25 bg-[#0066cc]/[0.05] px-2 py-1.5 @md:px-3 @md:py-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1d1d1f] px-2 py-0.5 text-[8px] font-semibold text-white @md:text-[9.5px]">
              <AlertTriangle className="size-2.5 shrink-0 @md:size-3" strokeWidth={ICON_STROKE} aria-hidden="true" />
              Team clash
            </span>
            <span className="hidden truncate text-[9.5px] font-semibold text-[#1d1d1f] @md:inline @md:text-[10.5px]">
              P. Tamang overlaps Wed–Thu
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="rounded-full border border-[#d9dbe0] bg-white px-2 py-0.5 text-[8px] font-semibold text-[#1d1d1f] @md:px-2.5 @md:py-1 @md:text-[9.5px]">
              Review
            </span>
            <span className="rounded-full bg-[#0066cc] px-2 py-0.5 text-[8px] font-semibold text-white @md:px-2.5 @md:py-1 @md:text-[9.5px]">
              Approve
            </span>
          </div>
        </div>

        {/* Team Mon–Fri week grid */}
        <div className="mt-2 flex-1 overflow-hidden rounded-t-lg border border-b-0 border-[#e5e7eb] bg-white @md:mt-3">
          {/* Header row */}
          <div className="grid grid-cols-[1.35fr_repeat(5,1fr)] border-b border-[#ededf0] bg-[#fafafa] text-[8px] font-semibold text-[#6e6e73] @md:text-[9.5px]">
            <div className="px-2 py-1.5 @md:px-3">Member</div>
            {days.map((d, i) => (
              <div
                key={d}
                className={`border-l border-[#ededf0] py-1.5 text-center ${
                  i === 2 || i === 3 ? 'bg-[#0066cc]/[0.06] text-[#0066cc]' : ''
                }`}
              >
                {d}
              </div>
            ))}
          </div>

          {/* Row 1: Already approved leave spanning Tue–Thu */}
          <div className="grid grid-cols-[1.35fr_repeat(5,1fr)] items-center border-b border-[#f0f1f4] text-[8.5px] @md:text-[10px]">
            <div className="truncate px-2 py-2 font-semibold text-[#1d1d1f] @md:px-3 @md:py-2.5">
              A. Karki
            </div>
            <div className="h-full border-l border-[#f0f1f4]" />
            <div className="col-span-3 flex h-full items-center border-l border-[#f0f1f4] px-1 py-1">
              <div className="w-full truncate rounded-md bg-[#ededf0] px-2 py-1 text-[8px] font-semibold text-[#333333] @md:text-[9.5px]">
                Approved leave
              </div>
            </div>
            <div className="h-full border-l border-[#f0f1f4]" />
          </div>

          {/* Row 2: Pending leave request inline showing overlap on Wed–Thu */}
          <div className="grid grid-cols-[1.35fr_repeat(5,1fr)] items-center border-b border-[#f0f1f4] text-[8.5px] @md:text-[10px]">
            <div className="truncate px-2 py-2 font-bold text-[#1d1d1f] @md:px-3 @md:py-2.5">
              P. Tamang
            </div>
            <div className="h-full border-l border-[#f0f1f4]" />
            <div className="h-full border-l border-[#f0f1f4]" />
            <div className="col-span-2 flex h-full items-center border-l border-[#f0f1f4] bg-[#0066cc]/[0.05] px-1 py-1">
              <div className="flex w-full items-center justify-between gap-1 rounded-md border border-dashed border-[#0066cc] bg-[#0066cc]/10 px-1.5 py-1 text-[8px] font-bold text-[#0066cc] @md:px-2 @md:text-[9.5px]">
                <span className="truncate">Pending · Clash</span>
              </div>
            </div>
            <div className="h-full border-l border-[#f0f1f4]" />
          </div>

          {/* Quiet lower team rows bleeding naturally off the bottom */}
          {['w-14', 'w-11', 'w-16', 'w-12', 'w-10'].map((w, rowIdx) => (
            <div
              key={rowIdx}
              className="grid grid-cols-[1.35fr_repeat(5,1fr)] items-center border-b border-[#f0f1f4]"
            >
              <div className="px-2 py-2.5 @md:px-3 @2xl:py-3">
                <FillerBar className={`h-1.5 ${w} ${rowIdx > 1 ? 'bg-[#f0f1f4]' : ''}`} />
              </div>
              {days.map((d, colIdx) => (
                <div
                  key={d}
                  className={`flex h-full items-center border-l border-[#f0f1f4] px-1 ${
                    colIdx === 2 || colIdx === 3 ? 'bg-[#0066cc]/[0.02]' : ''
                  }`}
                >
                  {rowIdx === 1 && colIdx === 0 && (
                    <FillerBar className="h-3 w-full rounded bg-[#f0f1f4]" />
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </AppWindow>
  )
}

function SaathiHrBefore() {
  return (
    <AppWindow
      title="Leave Approvals"
      rightSlot={
        <span className="text-[8.5px] font-semibold text-[#6e6e73] @md:text-[10px]">Inbox</span>
      }
    >
      <div className="flex min-w-0 flex-1 flex-col p-3 @md:p-4">
        <div className="flex items-center gap-1.5 rounded-lg border border-[#e5e7eb] bg-[#f5f5f7] px-2.5 py-1.5 text-[8.5px] font-semibold text-[#333333] @md:px-3 @md:py-2 @md:text-[10px]">
          <FileSpreadsheet className="size-3 shrink-0 text-[#6e6e73] @md:size-3.5" strokeWidth={ICON_STROKE} aria-hidden="true" />
          <span className="truncate">No team view · Check sheet separately</span>
        </div>

        <div className="mt-2.5 space-y-2 @md:mt-3">
          {/* Isolated approval card with no attendance context */}
          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#e5e7eb] bg-white p-2.5 @md:p-3">
            <div className="min-w-0">
              <span className="block truncate text-[9.5px] font-bold text-[#1d1d1f] @md:text-[11px]">
                P. Tamang · Annual leave
              </span>
              <span className="mt-0.5 block text-[8px] text-[#6e6e73] tabular-nums @md:text-[9.5px]">
                14 – 15 May · 2 days
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="rounded-md border border-[#d9dbe0] px-2 py-1 text-[8px] font-semibold text-[#6e6e73] @md:text-[9.5px]">
                Decline
              </span>
              <span className="rounded-md bg-[#1d1d1f] px-2 py-1 text-[8px] font-semibold text-white @md:text-[9.5px]">
                Approve
              </span>
            </div>
          </div>

          {[
            ['w-28', 'w-16'],
            ['w-24', 'w-20'],
            ['w-32', 'w-14'],
            ['w-22', 'w-18'],
          ].map(([topW, subW], i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-2 rounded-lg border border-[#f0f1f4] p-2.5 @md:p-3"
            >
              <div className="space-y-1.5">
                <FillerBar className={`h-2 ${topW}`} />
                <FillerBar className={`h-1.5 ${subW} bg-[#f0f1f4]`} />
              </div>
              <div className="flex w-16 gap-1.5">
                <FillerBar className="h-5 flex-1 rounded-md bg-[#f0f1f4]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppWindow>
  )
}

/* ============================================================================================
 * 5. MITRA PAY — Fintech Mobile (Shared Pokhara Trip tab vs. Chaotic bill-splitting chat)
 * ============================================================================================ */

function MitraPayAfter() {
  const members = [
    { initial: 'S', name: 'Suman', note: 'Owes you', amount: '1,450', owed: true },
    { initial: 'A', name: 'Aasha', note: 'Owes you', amount: '900', owed: true },
    { initial: 'R', name: 'Rohan', note: 'Even', amount: '0', owed: false },
  ]
  return (
    <div className="absolute inset-x-[4%] top-[7%] bottom-0 flex items-end justify-center @md:inset-x-[6%] @md:top-[9%]">
      {/* Front primary group tab phone */}
      <PhoneFrame elevated className="relative z-10 h-full w-[52%] max-w-[238px] @2xl:max-w-[292px]">
        <div className="flex flex-1 flex-col px-2.5 pt-1.5 @md:px-3.5 @md:pt-2.5 @2xl:px-4 @2xl:pt-3">
          <div className="flex items-baseline justify-between gap-1">
            <span className="truncate text-[10.5px] font-bold tracking-[-0.02em] text-[#1d1d1f] @md:text-[13px] @2xl:text-[15px]">
              Pokhara Trip
            </span>
            <span className="shrink-0 text-[8px] font-semibold text-[#6e6e73] @md:text-[9.5px]">
              4 friends
            </span>
          </div>

          {/* Clean per-person balances */}
          <div className="mt-2 divide-y divide-[#f0f1f4] rounded-xl border border-[#ededf0] bg-[#fafafa] px-2 @md:mt-2.5 @md:px-2.5 @2xl:px-3">
            {members.map(m => (
              <div key={m.name} className="flex items-center justify-between gap-1.5 py-1.5 @md:py-2 @2xl:py-2.5">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white text-[8px] font-bold text-[#1d1d1f] ring-1 ring-black/[0.08] @md:size-6 @md:text-[9px]">
                    {m.initial}
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate text-[8.5px] font-semibold text-[#1d1d1f] @md:text-[10px] @2xl:text-[11px]">
                      {m.name}
                    </span>
                    <span className="block text-[7.5px] text-[#6e6e73] @md:text-[8.5px] @2xl:text-[9.5px]">{m.note}</span>
                  </div>
                </div>
                <span
                  className={`shrink-0 text-[8.5px] font-bold tabular-nums @md:text-[10px] @2xl:text-[11px] ${
                    m.owed ? 'text-[#1d1d1f]' : 'text-[#6e6e73]'
                  }`}
                >
                  {m.owed ? `NPR ${m.amount}` : '0'}
                </span>
              </div>
            ))}
          </div>

          {/* Single clear Settle up button */}
          <div className="mt-2.5 flex items-center justify-center gap-1 rounded-full bg-[#0066cc] py-1.5 text-[9px] font-semibold text-white @md:mt-3.5 @md:py-2 @md:text-[10.5px] @2xl:mt-4 @2xl:py-2.5 @2xl:text-[11.5px]">
            <span>Settle up</span>
            <ArrowUpRight className="size-2.5 shrink-0 @md:size-3" strokeWidth={ICON_STROKE} aria-hidden="true" />
          </div>

          {/* Quiet lower recent split stub for clean bleed on tall Case Study viewports */}
          <div className="mt-3 space-y-2 rounded-xl border border-[#f0f1f4] bg-[#fafafa] p-2.5 @md:mt-4">
            <div className="flex items-center justify-between">
              <FillerBar className="h-1.5 w-20" />
              <FillerBar className="h-1.5 w-10 bg-[#ededf0]" />
            </div>
            <div className="flex items-center justify-between">
              <FillerBar className="h-1.5 w-16 bg-[#f0f1f4]" />
              <FillerBar className="h-1.5 w-8 bg-[#f0f1f4]" />
            </div>
          </div>
        </div>
      </PhoneFrame>

      {/* Satellite phone showing settled / cleared state */}
      <PhoneFrame elevated={false} className="-ml-3 h-[80%] w-[43%] max-w-[198px] @md:-ml-2 @md:h-[83%] @2xl:max-w-[244px]">
        <div className="flex flex-1 flex-col items-center px-2.5 pt-3.5 text-center @md:px-3 @md:pt-5 @2xl:px-4">
          <div className="grid size-8 place-items-center rounded-full bg-[#0066cc]/10 text-[#0066cc] @md:size-10 @2xl:size-11">
            <CheckCheck className="size-4 @md:size-5" strokeWidth={ICON_STROKE} aria-hidden="true" />
          </div>
          <span className="mt-2 text-[10px] font-bold text-[#1d1d1f] @md:text-[12px] @2xl:text-[13.5px]">
            Cleared
          </span>
          <span className="mt-0.5 text-[8px] font-semibold text-[#6e6e73] @md:text-[9.5px] @2xl:text-[10.5px]">
            Pokhara Trip · All even
          </span>

          <div className="mt-3 w-full space-y-2 rounded-xl border border-[#ededf0] bg-[#fafafa] p-2 text-left @md:p-2.5 @2xl:p-3">
            <div className="flex items-center justify-between text-[8px] font-semibold @md:text-[9.5px] @2xl:text-[10.5px]">
              <span className="text-[#1d1d1f]">Suman</span>
              <span className="text-[#0066cc]">Settled</span>
            </div>
            <div className="flex items-center justify-between text-[8px] font-semibold @md:text-[9.5px] @2xl:text-[10.5px]">
              <span className="text-[#1d1d1f]">Aasha</span>
              <span className="text-[#0066cc]">Settled</span>
            </div>
            <FillerBar className="h-1.5 w-3/4 bg-[#ededf0]" />
          </div>
        </div>
      </PhoneFrame>
    </div>
  )
}

function MitraPayBefore() {
  return (
    <div className="absolute inset-x-[4%] top-[7%] bottom-0 flex items-end justify-center @md:inset-x-[6%] @md:top-[9%]">
      {/* Front chaotic group chat phone */}
      <PhoneFrame elevated className="relative z-10 h-full w-[54%] max-w-[244px] @2xl:max-w-[296px]">
        <div className="flex flex-1 flex-col px-2.5 pt-1.5 @md:px-3.5 @md:pt-2 @2xl:px-4">
          <div className="flex items-center gap-1.5 border-b border-[#ededf0] pb-1.5">
            <MessageSquare className="size-3 shrink-0 text-[#6e6e73]" strokeWidth={ICON_STROKE} aria-hidden="true" />
            <span className="truncate text-[9.5px] font-bold text-[#1d1d1f] @md:text-[11px] @2xl:text-[12.5px]">
              Pokhara chat (4)
            </span>
          </div>

          <div className="mt-2 flex flex-col gap-1.5 text-[8px] leading-snug @md:gap-2 @md:text-[9.5px] @2xl:text-[10.5px]">
            <div className="max-w-[88%] self-start rounded-xl rounded-tl-sm bg-[#f2f3f5] px-2.5 py-1.5 text-[#1d1d1f]">
              Who paid for dinner &amp; fuel?
            </div>
            <div className="max-w-[88%] self-end rounded-xl rounded-tr-sm bg-[#333333] px-2.5 py-1.5 text-white tabular-nums">
              Sent 1,200 — wait was it 1,450?
            </div>
            <div className="max-w-[88%] self-start rounded-xl rounded-tl-sm bg-[#f2f3f5] px-2.5 py-1.5 text-[#1d1d1f]">
              Hotel split still missing
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-center gap-1 rounded-full bg-[#f5f5f7] px-2 py-1 text-[8px] font-semibold text-[#6e6e73] @md:text-[9px] @2xl:mt-3 @2xl:py-1.5 @2xl:text-[10px]">
            <HelpCircle className="size-2.5 shrink-0" strokeWidth={ICON_STROKE} aria-hidden="true" />
            <span>Mismatched totals</span>
          </div>

          <div className="mt-3 space-y-1.5 opacity-60 @2xl:mt-4">
            <div className="w-[74%] rounded-xl rounded-tl-sm bg-[#f2f3f5] p-2">
              <FillerBar className="h-1.5 w-4/5" />
            </div>
            <div className="ml-auto w-[64%] rounded-xl rounded-tr-sm bg-[#e5e7eb] p-2">
              <FillerBar className="h-1.5 w-3/4 bg-[#d9dbe0]" />
            </div>
          </div>
        </div>
      </PhoneFrame>

      {/* Quiet satellite notes phone */}
      <PhoneFrame elevated={false} className="-ml-3 h-[78%] w-[41%] max-w-[188px] @md:-ml-2 @2xl:max-w-[236px]">
        <div className="flex flex-1 flex-col px-3 pt-3 @2xl:px-4 @2xl:pt-4">
          <span className="text-[8.5px] font-bold text-[#6e6e73] @md:text-[10px] @2xl:text-[11px]">Notes</span>
          <div className="mt-2 space-y-2 text-[8px] text-[#6e6e73] tabular-nums @md:text-[9px] @2xl:text-[10px]">
            <div className="flex justify-between border-b border-[#f0f1f4] pb-1">
              <span>Fuel</span>
              <span>??</span>
            </div>
            <div className="flex justify-between border-b border-[#f0f1f4] pb-1">
              <span>Dinner</span>
              <span>3,400?</span>
            </div>
            <div className="flex justify-between border-b border-[#f0f1f4] pb-1">
              <span>Hotel</span>
              <span>TBD</span>
            </div>
            <FillerBar className="h-1.5 w-2/3" />
          </div>
        </div>
      </PhoneFrame>
    </div>
  )
}

/* ============================================================================================
 * 6. LUMBINI STAYS — Hospitality Website (Calm editorial guesthouse vs. Cluttered aggregator)
 * ============================================================================================ */

function LumbiniStaysAfter() {
  const houseNotes = [
    { Icon: Moon, label: 'Quiet hours' },
    { Icon: ShieldCheck, label: 'Direct booking' },
    { Icon: MapPin, label: '10 min walk' },
  ]
  return (
    <BrowserWindow url="lumbinistays.com/courtyard">
      <div className="flex h-full gap-3 px-3 pt-2.5 @md:gap-5 @md:px-5 @md:pt-4 @2xl:gap-6 @2xl:px-6 @2xl:pt-5">
        {/* Left calm architectural editorial column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Calm architectural courtyard framed study */}
          <div className="relative h-[42%] min-h-[56px] overflow-hidden rounded-xl bg-[#f3f3f5] ring-1 ring-black/[0.04]">
            <div className="absolute inset-x-[18%] bottom-0 h-[76%] rounded-t-full border border-b-0 border-[#dcdfe4] bg-[#fafafc]" />
            <div className="absolute inset-x-[32%] bottom-0 h-[56%] rounded-t-full bg-[#e9ebef]" />
            <span className="absolute top-2 left-2.5 rounded-full bg-white/90 px-2 py-0.5 text-[7.5px] font-semibold text-[#1d1d1f] @md:text-[9px]">
              Garden wing
            </span>
          </div>

          <span className="mt-2.5 block truncate text-[12px] font-bold tracking-[-0.03em] text-[#1d1d1f] @md:mt-3.5 @md:text-[15.5px] @2xl:text-[18px]">
            Courtyard Room
          </span>

          {/* Transparent house notes up front */}
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 @md:mt-2 @md:gap-2">
            {houseNotes.map(({ Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1 rounded-full border border-[#e5e7eb] bg-[#fafafa] px-2 py-0.5 text-[8px] font-semibold text-[#333333] @md:px-2.5 @md:py-1 @md:text-[9.5px] @2xl:text-[10.5px]"
              >
                <Icon className="size-2.5 shrink-0 text-[#0066cc] @md:size-3" strokeWidth={ICON_STROKE} aria-hidden="true" />
                {label}
              </span>
            ))}
          </div>

          <div className="mt-2.5 space-y-1.5 @md:mt-3.5 @2xl:mt-4 @2xl:space-y-2">
            <FillerBar className="h-1.5 w-4/5" />
            <FillerBar className="h-1.5 w-3/5 bg-[#f0f1f4]" />
            <FillerBar className="hidden h-1.5 w-2/3 bg-[#f0f1f4] @2xl:block" />
          </div>
        </div>

        {/* Right direct stay selector */}
        <div className="flex w-[40%] shrink-0 flex-col rounded-t-xl border border-b-0 border-[#e5e7eb] bg-[#fafafa] p-2.5 @md:w-[37%] @md:p-3.5 @2xl:p-4">
          <span className="text-[9.5px] font-bold text-[#1d1d1f] @md:text-[11.5px] @2xl:text-[13px]">
            Direct stay
          </span>
          <span className="mt-0.5 text-[8px] text-[#6e6e73] @md:text-[9.5px] @2xl:text-[10.5px]">
            No platform fee
          </span>

          <div className="mt-2 rounded-lg border border-[#e5e7eb] bg-white p-2 @md:mt-3 @md:p-2.5">
            <div className="flex items-center gap-1.5 text-[8.5px] font-semibold text-[#1d1d1f] tabular-nums @md:text-[10px] @2xl:text-[11px]">
              <Calendar className="size-2.5 shrink-0 text-[#0066cc] @md:size-3" strokeWidth={ICON_STROKE} aria-hidden="true" />
              <span className="truncate">14 – 17 Nov</span>
            </div>
            <span className="mt-1 block pl-4 text-[7.5px] text-[#6e6e73] tabular-nums @md:text-[9px] @2xl:text-[10px]">
              3 nights · 2 guests
            </span>
          </div>

          <div className="mt-2.5 flex items-center justify-center gap-1 rounded-full bg-[#0066cc] py-1.5 text-[8.5px] font-semibold text-white @md:mt-3.5 @md:py-2 @md:text-[10.5px] @2xl:py-2.5 @2xl:text-[11.5px]">
            <span>Reserve direct</span>
          </div>

          <div className="mt-3 space-y-2 border-t border-[#ededf0] pt-3 @2xl:mt-4">
            <div className="flex justify-between">
              <FillerBar className="h-1.5 w-16 bg-[#e5e7eb]" />
              <FillerBar className="h-1.5 w-8 bg-[#e5e7eb]" />
            </div>
            <div className="flex justify-between">
              <FillerBar className="h-1.5 w-12 bg-[#ededf0]" />
              <FillerBar className="h-1.5 w-10 bg-[#ededf0]" />
            </div>
          </div>
        </div>
      </div>
    </BrowserWindow>
  )
}

function LumbiniStaysBefore() {
  const badges = ['TOP PICK', 'ONLY 2 LEFT', 'DEAL', 'FAST BOOK']
  return (
    <BrowserWindow url="stay-portal.example/listing">
      <div className="flex h-full flex-col gap-2.5 p-3 @md:gap-3 @md:p-4">
        {/* Competing noisy third-party listing card */}
        <div className="rounded-xl border border-[#d9dbe0] bg-white p-2.5 @md:p-3.5">
          <div className="flex flex-wrap gap-1">
            {badges.map((badge, idx) => (
              <span
                key={badge}
                className={`rounded px-1.5 py-0.5 text-[7px] font-bold tracking-wide @md:text-[8.5px] ${
                  idx % 2 === 0 ? 'bg-[#1d1d1f] text-white' : 'bg-[#e5e7eb] text-[#333333]'
                }`}
              >
                {badge}
              </span>
            ))}
          </div>

          <div className="mt-2 flex items-start justify-between gap-2 @md:mt-2.5">
            <div className="min-w-0">
              <span className="block truncate text-[10px] font-bold text-[#1d1d1f] @md:text-[12px]">
                Room #4 · Standard Double
              </span>
              <div className="mt-1.5 flex gap-1.5">
                <FillerBar className="h-1.5 w-12" />
                <FillerBar className="h-1.5 w-10" />
                <FillerBar className="h-1.5 w-14" />
              </div>
            </div>
            <span className="shrink-0 rounded-md bg-[#333333] px-2 py-1 text-[8px] font-bold text-white @md:px-2.5 @md:py-1.5 @md:text-[9.5px]">
              Book now!
            </span>
          </div>

          <div className="mt-2.5 flex items-center gap-1.5 border-t border-[#ededf0] pt-2 text-[8px] font-semibold text-[#6e6e73] @md:text-[9.5px]">
            <Info className="size-3 shrink-0" strokeWidth={ICON_STROKE} aria-hidden="true" />
            <span className="truncate">House rules &amp; location shown after checkout</span>
          </div>
        </div>

        {/* Lower noisy competing cards bleeding cleanly off bottom */}
        {[0, 1].map(idx => (
          <div key={idx} className="rounded-xl border border-[#ededf0] bg-[#fafafa] p-2.5 opacity-75 @md:p-3">
            <div className="flex gap-1">
              <FillerBar className="h-3 w-12 rounded" />
              <FillerBar className="h-3 w-10 rounded bg-[#ededf0]" />
            </div>
            <FillerBar className="mt-2 h-2 w-1/2" />
            <FillerBar className="mt-1.5 h-1.5 w-2/3 bg-[#f0f1f4]" />
          </div>
        ))}
      </div>
    </BrowserWindow>
  )
}

/* ============================================================================================
 * Public Export 1: ProjectMockup
 * ============================================================================================ */

export function ProjectMockup({
  id,
  mode = 'after',
}: {
  id: ProjectId
  mode?: 'before' | 'after'
}) {
  const renderScene = () => {
    switch (id) {
      case 'kosh-lending':
        return mode === 'before' ? <KoshLendingBefore /> : <KoshLendingAfter />
      case 'tara-health':
        return mode === 'before' ? <TaraHealthBefore /> : <TaraHealthAfter />
      case 'pahad-trails':
        return mode === 'before' ? <PahadTrailsBefore /> : <PahadTrailsAfter />
      case 'saathi-hr':
        return mode === 'before' ? <SaathiHrBefore /> : <SaathiHrAfter />
      case 'mitra-pay':
        return mode === 'before' ? <MitraPayBefore /> : <MitraPayAfter />
      case 'lumbini-stays':
        return mode === 'before' ? <LumbiniStaysBefore /> : <LumbiniStaysAfter />
    }
  }

  return (
    <div
      aria-hidden="true"
      className="@container relative h-full w-full overflow-hidden select-none text-left font-sans text-[#1d1d1f] antialiased"
    >
      {renderScene()}
    </div>
  )
}

/* ============================================================================================
 * Public Export 2: ProjectDetailVisuals (2-panel side-by-side Case Study detail showcase)
 * Panel 1: Bespoke Component State Matrix   |   Panel 2: Responsive / Compact Companion View
 * ============================================================================================ */

type StateItem = {
  Icon: typeof CheckCircle2
  label: string
  detail: string
  badge: string
  emphasis?: 'brand' | 'ink' | 'muted'
}

const STATE_MATRICES: Record<ProjectId, { title: string; items: StateItem[] }> = {
  'kosh-lending': {
    title: 'Underwriting file states',
    items: [
      { Icon: Inbox, label: 'Empty queue', detail: 'No files awaiting review', badge: 'Clear', emphasis: 'muted' },
      { Icon: Clock, label: 'Pending docs', detail: 'Waiting on borrower payslip', badge: 'Pending', emphasis: 'muted' },
      { Icon: CheckCircle2, label: 'Income verified', detail: 'Synced to decision panel', badge: 'Verified', emphasis: 'brand' },
      { Icon: AlertCircle, label: 'Overdue file', detail: 'Pinned to top of queue', badge: 'Action', emphasis: 'ink' },
    ],
  },
  'tara-health': {
    title: 'Booking & slot states',
    items: [
      { Icon: Clock, label: 'Open slot', detail: '11:15 AM · Tappable chip', badge: 'Open', emphasis: 'muted' },
      { Icon: Check, label: 'Selected slot', detail: '10:30 AM · Ready to confirm', badge: 'Active', emphasis: 'brand' },
      { Icon: CalendarX, label: 'Day full', detail: 'Next opening shown inline', badge: 'Full', emphasis: 'muted' },
      { Icon: CheckCircle2, label: 'Confirmed visit', detail: 'SMS reminder scheduled', badge: 'Booked', emphasis: 'ink' },
    ],
  },
  'pahad-trails': {
    title: 'Route & season tokens',
    items: [
      { Icon: Compass, label: 'Easy grade', detail: '3 days · Under 3,200 m', badge: 'Easy', emphasis: 'muted' },
      { Icon: Mountain, label: 'Moderate ridge', detail: '5 days · 4,500 m peak', badge: 'Moderate', emphasis: 'brand' },
      { Icon: CalendarCheck, label: 'Clear window', detail: 'Oct–Nov best visibility', badge: 'Open', emphasis: 'ink' },
      { Icon: CloudRain, label: 'Monsoon pause', detail: 'Seasonal trail advisory', badge: 'Closed', emphasis: 'muted' },
    ],
  },
  'saathi-hr': {
    title: 'Leave & roster states',
    items: [
      { Icon: Calendar, label: 'Empty week', detail: 'Full team available', badge: 'Clear', emphasis: 'muted' },
      { Icon: Clock, label: 'Pending review', detail: 'Shown inline on grid', badge: 'Pending', emphasis: 'muted' },
      { Icon: AlertTriangle, label: 'Team clash', detail: 'Overlap flagged pre-approval', badge: 'Clash', emphasis: 'brand' },
      { Icon: CheckCircle2, label: 'Approved', detail: 'Synced to team attendance', badge: 'Synced', emphasis: 'ink' },
    ],
  },
  'mitra-pay': {
    title: 'Payment settlement states',
    items: [
      { Icon: Users, label: 'Split updated', detail: 'Equal share across 4 friends', badge: 'Split', emphasis: 'muted' },
      { Icon: Clock, label: 'Transfer pending', detail: 'Awaiting bank confirmation', badge: 'Pending', emphasis: 'muted' },
      { Icon: RotateCcw, label: 'Transfer failed', detail: 'Single-tap retry preserved', badge: 'Retry', emphasis: 'ink' },
      { Icon: CheckCircle2, label: 'Balance settled', detail: 'Marked cleared for group', badge: 'Cleared', emphasis: 'brand' },
    ],
  },
  'lumbini-stays': {
    title: 'Stay & rule disclosures',
    items: [
      { Icon: CalendarCheck, label: 'Dates open', detail: 'Direct rate · No fee', badge: 'Open', emphasis: 'brand' },
      { Icon: Moon, label: 'House notes', detail: 'Quiet hours shown up front', badge: 'Clear', emphasis: 'muted' },
      { Icon: CheckCircle2, label: 'Direct booking', detail: 'Instant owner confirmation', badge: 'Direct', emphasis: 'ink' },
      { Icon: CalendarX, label: 'Dates booked', detail: 'Next open night suggested', badge: 'Full', emphasis: 'muted' },
    ],
  },
}

function StateMatrixPanel({ id }: { id: ProjectId }) {
  const { title, items } = STATE_MATRICES[id]
  return (
    <div
      aria-hidden="true"
      className="flex min-h-[304px] flex-col overflow-hidden rounded-[24px] select-none"
      style={{ background: PASTEL_BY_PROJECT[id] }}
    >
      <div className="flex items-center justify-between px-5 pt-4 pb-3">
        <span className="text-[13px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">{title}</span>
        <span className="text-[11px] font-semibold text-[#6e6e73]">States</span>
      </div>

      <div className="mx-5 flex flex-1 flex-col divide-y divide-[#f0f1f4] rounded-t-[16px] bg-white px-3.5 pt-2 pb-4 ring-1 ring-black/[0.06] shadow-[0_18px_36px_-16px_rgba(0,0,0,0.14)]">
        {items.map(({ Icon, label, detail, badge, emphasis }) => (
          <div key={label} className="flex items-center justify-between gap-2.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-lg ${
                  emphasis === 'brand'
                    ? 'bg-[#0066cc]/10 text-[#0066cc]'
                    : emphasis === 'ink'
                      ? 'bg-[#1d1d1f] text-white'
                      : 'bg-[#f5f5f7] text-[#6e6e73]'
                }`}
              >
                <Icon className="size-3.5" strokeWidth={ICON_STROKE} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="block truncate text-[12px] font-semibold text-[#1d1d1f]">{label}</span>
                <span className="block truncate text-[11px] text-[#6e6e73]">{detail}</span>
              </div>
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                emphasis === 'brand'
                  ? 'bg-[#0066cc] text-white'
                  : emphasis === 'ink'
                    ? 'border border-[#1d1d1f]/20 bg-[#f5f5f7] text-[#1d1d1f]'
                    : 'bg-[#f5f5f7] text-[#6e6e73]'
              }`}
            >
              {badge}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function CompanionContent({ id }: { id: ProjectId }) {
  switch (id) {
    case 'kosh-lending':
      return (
        <div className="flex flex-1 flex-col px-3.5 pt-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#1d1d1f] tabular-nums">File LN-408</span>
            <span className="rounded-full bg-[#0066cc] px-2 py-0.5 text-[8.5px] font-semibold text-white">
              Action needed
            </span>
          </div>
          <span className="mt-0.5 text-[9.5px] text-[#6e6e73]">R. Shrestha · Field brief</span>
          <div className="mt-3 space-y-1.5">
            {['Income verified', 'Collateral check'].map(step => (
              <div key={step} className="flex items-center gap-2 rounded-lg border border-[#ededf0] bg-[#fafafa] px-2.5 py-2">
                <CheckCircle2 className="size-3.5 shrink-0 text-[#0066cc]" strokeWidth={ICON_STROKE} aria-hidden="true" />
                <span className="text-[10px] font-semibold text-[#1d1d1f]">{step}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-center gap-1 rounded-full bg-[#0066cc] py-2 text-[10px] font-semibold text-white">
            <Phone className="size-3 shrink-0" strokeWidth={ICON_STROKE} aria-hidden="true" />
            <span>Call borrower</span>
          </div>
        </div>
      )

    case 'tara-health':
      return (
        <div className="flex flex-1 flex-col px-3.5 pt-2.5">
          <span className="text-[11px] font-bold text-[#1d1d1f]">Clinic check-in</span>
          <span className="mt-0.5 text-[9.5px] text-[#6e6e73]">Front desk live queue</span>
          <div className="mt-3 rounded-xl border border-[#0066cc]/25 bg-[#0066cc]/[0.05] p-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-bold text-[#1d1d1f] tabular-nums">10:30 AM · T-14</span>
              <span className="rounded-full bg-[#0066cc] px-2 py-0.5 text-[8.5px] font-semibold text-white">
                App booked
              </span>
            </div>
            <span className="mt-1 block text-[9.5px] text-[#6e6e73]">Dr. M. Adhikari · Ready</span>
          </div>
          <div className="mt-2.5 space-y-1.5 rounded-xl border border-[#ededf0] bg-[#fafafa] p-2.5">
            <FillerBar className="h-2 w-2/3" />
            <FillerBar className="h-1.5 w-1/2 bg-[#ededf0]" />
          </div>
        </div>
      )

    case 'pahad-trails':
      return (
        <div className="flex flex-1 flex-col px-3.5 pt-2.5">
          <span className="text-[12px] font-bold tracking-[-0.02em] text-[#1d1d1f]">Mardi Himal</span>
          <span className="mt-0.5 text-[9.5px] text-[#6e6e73]">Mobile fact grid</span>
          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            {[
              ['Duration', '5 days'],
              ['Max height', '4,500 m'],
              ['Grade', 'Moderate'],
              ['Best time', 'Oct–Nov'],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-[#ededf0] bg-[#fafafa] p-2">
                <span className="block text-[8px] font-semibold text-[#6e6e73]">{k}</span>
                <span className="mt-0.5 block text-[10px] font-bold text-[#1d1d1f] tabular-nums">{v}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-center rounded-full bg-[#0066cc] py-2 text-[10px] font-semibold text-white">
            Check route
          </div>
        </div>
      )

    case 'saathi-hr':
      return (
        <div className="flex flex-1 flex-col px-3.5 pt-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#1d1d1f]">P. Tamang</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1d1d1f] px-2 py-0.5 text-[8.5px] font-semibold text-white">
              <AlertTriangle className="size-2.5" strokeWidth={ICON_STROKE} aria-hidden="true" />
              Clash
            </span>
          </div>
          <span className="mt-0.5 text-[9.5px] text-[#6e6e73] tabular-nums">Wed 14 – Thu 15 May</span>

          <div className="mt-3 grid grid-cols-5 gap-1">
            {['M', 'T', 'W', 'T', 'F'].map((day, idx) => (
              <div
                key={`${day}-${idx}`}
                className={`rounded-md py-1.5 text-center text-[9px] font-bold ${
                  idx === 2 || idx === 3
                    ? 'border border-dashed border-[#0066cc] bg-[#0066cc]/10 text-[#0066cc]'
                    : 'bg-[#f5f5f7] text-[#6e6e73]'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5">
            <span className="rounded-full border border-[#d9dbe0] py-1.5 text-center text-[9.5px] font-semibold text-[#1d1d1f]">
              Review
            </span>
            <span className="rounded-full bg-[#0066cc] py-1.5 text-center text-[9.5px] font-semibold text-white">
              Approve
            </span>
          </div>
        </div>
      )

    case 'mitra-pay':
      return (
        <div className="flex flex-1 flex-col px-3.5 pt-2.5">
          <span className="text-[11px] font-bold text-[#1d1d1f]">Add expense</span>
          <span className="mt-0.5 text-[9.5px] text-[#6e6e73]">Pokhara Trip · Equal split</span>
          <div className="mt-2.5 rounded-xl border border-[#ededf0] bg-[#fafafa] p-2.5">
            <div className="flex items-baseline justify-between">
              <span className="text-[9.5px] font-semibold text-[#6e6e73]">Lakeside dinner</span>
              <span className="text-[11.5px] font-bold text-[#1d1d1f] tabular-nums">NPR 3,600</span>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              {['S', 'A', 'R', 'You'].map(p => (
                <span
                  key={p}
                  className="rounded-full bg-white px-2 py-0.5 text-[8.5px] font-semibold text-[#1d1d1f] ring-1 ring-black/[0.08]"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-center rounded-full bg-[#0066cc] py-2 text-[10px] font-semibold text-white tabular-nums">
            Split 900 each
          </div>
        </div>
      )

    case 'lumbini-stays':
      return (
        <div className="flex flex-1 flex-col px-3.5 pt-2.5">
          <span className="text-[11.5px] font-bold text-[#1d1d1f]">Arrival guide</span>
          <span className="mt-0.5 text-[9.5px] text-[#6e6e73]">Courtyard Room · Direct stay</span>
          <div className="mt-2.5 space-y-1.5">
            {[
              { Icon: Calendar, text: '14 – 17 Nov · Check-in 2 PM' },
              { Icon: MapPin, text: '10 min walk to Peace Park' },
              { Icon: Moon, text: 'Quiet hours after 10 PM' },
            ].map(({ Icon, text }) => (
              <div key={text} className="flex items-center gap-2 rounded-lg border border-[#ededf0] bg-[#fafafa] px-2.5 py-1.5">
                <Icon className="size-3 shrink-0 text-[#0066cc]" strokeWidth={ICON_STROKE} aria-hidden="true" />
                <span className="truncate text-[9px] font-semibold text-[#1d1d1f] tabular-nums">{text}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-center rounded-full bg-[#0066cc] py-2 text-[10px] font-semibold text-white">
            Open directions
          </div>
        </div>
      )
  }
}

const COMPANION_TITLES: Record<ProjectId, string> = {
  'kosh-lending': 'Field officer mobile brief',
  'tara-health': 'Clinic desk check-in view',
  'pahad-trails': 'Mobile trail fact card',
  'saathi-hr': 'Manager mobile review',
  'mitra-pay': 'Quick expense split sheet',
  'lumbini-stays': 'Mobile guest arrival card',
}

function CompanionPanel({ id }: { id: ProjectId }) {
  return (
    <div
      aria-hidden="true"
      className="@container flex min-h-[304px] flex-col overflow-hidden rounded-[24px] select-none"
      style={{ background: PASTEL_BY_PROJECT[id] }}
    >
      <div className="flex items-center justify-between px-5 pt-4 pb-3">
        <span className="text-[13px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">
          {COMPANION_TITLES[id]}
        </span>
        <span className="text-[11px] font-semibold text-[#6e6e73]">Mobile</span>
      </div>

      <div className="flex flex-1 items-end justify-center px-6">
        <PhoneFrame elevated className="h-full min-h-[248px] w-[236px] max-w-full">
          <CompanionContent id={id} />
        </PhoneFrame>
      </div>
    </div>
  )
}

export function ProjectDetailVisuals({ id }: { id: ProjectId }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <StateMatrixPanel id={id} />
      <CompanionPanel id={id} />
    </div>
  )
}
