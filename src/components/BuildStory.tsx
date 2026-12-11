import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { Element3, TickCircle } from 'iconsax-react'
import { Button } from '@/components/ui/button'
import SectionHead from './SectionHead'
import { beats } from '@/data/sections'
import { useMedia } from '@/lib/useMedia'

const ease = [0.23, 1, 0.32, 1] as const
const icon = { size: 16, color: 'currentColor', variant: 'Linear' } as const
const mono = 'font-[ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]'

/* ---------- the same loan-approval card at four stages ---------- */
const Box = ({ className = '' }: { className?: string }) => <span className={`block rounded-[6px] border border-dashed border-ink/25 ${className}`} />

function Wireframe() {
  return (
    <div className="w-[300px] rounded-[18px] border border-dashed border-ink/30 p-6">
      <Box className="h-4 w-28" />
      <div className="mt-6 flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Box className="size-5 rounded-full" />
            <Box className="h-3 flex-1" />
          </div>
        ))}
      </div>
      <Box className="mt-6 h-2 w-full" />
      <div className="mt-6 flex justify-end gap-2">
        <Box className="h-9 w-20 rounded-full" />
        <Box className="h-9 w-24 rounded-full" />
      </div>
    </div>
  )
}

type Decision = 'approved' | 'declined'

function CardFace({ decision, onDecision }: { decision?: Decision | null; onDecision?: (decision: Decision | null) => void }) {
  return (
    <div className="w-[300px] rounded-[18px] border border-hairline bg-white p-6">
      <p className="text-[17px] font-semibold tracking-[-0.02em] text-ink">Loan approval</p>
      <ul className="mt-5 flex flex-col gap-3 text-[14px] text-ink">
        <li className="flex items-center gap-2.5"><TickCircle {...icon} />Income matches payslip</li>
        <li className="flex items-center gap-2.5"><TickCircle {...icon} />Identity verified</li>
        <li className="flex items-center gap-2.5"><TickCircle {...icon} />Credit bureau pull</li>
      </ul>
      <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-studio">
        <motion.span
          className="block h-full w-[68%] origin-left rounded-full bg-ink"
        />
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" disabled={!onDecision} onClick={() => onDecision?.(decision ? null : 'declined')} className="h-9 w-20 rounded-full text-sm font-normal text-ink-2">
          {decision ? 'Reset' : 'Decline'}
        </Button>
        <Button disabled={!onDecision || !!decision} onClick={() => onDecision?.('approved')} className="h-9 w-[112px] rounded-full text-sm font-normal">
          {decision === 'approved' ? 'Approved' : decision === 'declined' ? 'Declined' : 'Approve'}
        </Button>
        <span role="status" className="sr-only">{decision ? `Example loan ${decision}` : ''}</span>
      </div>
    </div>
  )
}

function Redline() {
  const pill = 'absolute rounded-[5px] bg-brand px-1.5 py-0.5 text-[10px] leading-[1.3] font-medium text-white tabular-nums whitespace-nowrap'
  return (
    <div className="relative">
      <CardFace />
      {/* padding 24 */}
      <span className="absolute top-0 left-0 h-6 w-px bg-brand" style={{ left: 40 }} />
      <span className={pill} style={{ top: 2, left: 46 }}>24</span>
      {/* radius */}
      <span className={pill} style={{ top: -22, right: 0 }}>r 18 · hairline #E0E0E0</span>
      {/* title type */}
      <span className={`${pill} max-sm:hidden`} style={{ top: 26, right: -6, transform: "translateX(100%)" }}>17 / 600 · −0.02em</span>
      {/* row gap */}
      <span className="absolute h-3 w-px bg-brand" style={{ top: 87, left: 18 }} />
      <span className={`${pill} max-sm:hidden`} style={{ top: 84, left: -6, transform: "translateX(-100%)" }}>gap 12</span>
      {/* action */}
      <span className={pill} style={{ bottom: -22, right: 0 }}>pill · h36 · #0066CC</span>
    </div>
  )
}

function CodeView() {
  const lines: [string, boolean][] = [
    ['<Card className="rounded-[18px] p-6">', false],
    ['  <Title>Loan approval</Title>', false],
    ['  <RiskGate checks={checks} />', true],
    ['  <Button', false],
    ['    disabled={!checks.every(c => c.ok)}', true],
    ['    className="active:scale-[0.97]"', true],
    ['  >Approve</Button>', false],
    ['</Card>', false],
  ]
  return (
    <div className="w-[340px] overflow-hidden rounded-[18px] bg-[#1d1d1f] py-4 text-[12px] leading-[1.75]">
      <p className={`px-4 pb-2 text-[11px] text-[#cccccc] ${mono}`}>LoanCard.tsx</p>
      {lines.map(([l, added], i) => (
        <p key={i} className={`flex px-4 whitespace-pre ${mono} ${added ? 'bg-[#2997ff]/12 text-white' : 'text-[#cccccc]'}`}>
          <span className="w-4 shrink-0 text-[#2997ff]">{added ? '+' : ''}</span>
          {l}
        </p>
      ))}
    </div>
  )
}

function Shipped() {
  const [decision, setDecision] = useState<Decision | null>(null)
  return (
    <div className="flex flex-col items-center gap-3">
      <CardFace decision={decision} onDecision={setDecision} />
      <p className="text-xs text-ink-3">Interactive example</p>
    </div>
  )
}

const stages = [Wireframe, Redline, CodeView, Shipped]

/* ---------- section ---------- */
export default function BuildStory() {
  const ref = useRef<HTMLOListElement>(null)
  const reduce = useReducedMotion()
  const desktop = useMedia('(min-width: 1024px)')
  const scrollDriven = desktop && !reduce
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start center', 'end center'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (scrollDriven) setActive(Math.min(beats.length - 1, Math.max(0, Math.floor(v * beats.length))))
  })

  const Stage = stages[active]

  return (
    <section id="craft" aria-labelledby="craft-title" className="scroll-mt-16 bg-studio py-24 lg:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <SectionHead
          id="craft-title"
          title="How I build"
          lead="Follow a loan approval card from the first sketch to a working interaction."
        />

        <div className="mt-10 grid gap-6 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          {/* Beats: scroll moves through them; clicking jumps */}
          <ol ref={ref} className={`order-1 lg:col-span-5 ${scrollDriven ? 'divide-y divide-hairline' : 'grid grid-cols-2 gap-2'}`}>
            {beats.map((b, i) => (
              <li key={b.n} className={`flex items-center ${scrollDriven ? 'min-h-[58svh]' : ''}`}>
                <button
                  type="button"
                  onClick={(e) => {
                    setActive(i)
                    if (scrollDriven) e.currentTarget.scrollIntoView({ block: 'center', behavior: 'instant' })
                  }}
                  className={`block w-full rounded-sm text-left ${scrollDriven ? '' : 'h-full min-h-11 rounded-lg border border-hairline bg-white p-2.5 aria-[current=step]:border-brand'}`}
                  aria-current={i === active ? 'step' : undefined}
                  aria-controls="build-specimen"
                >
                  <span className={`text-[13px] font-medium tabular-nums ${i === active ? 'text-brand' : 'text-ink-3'}`}>{b.n}</span>
                  <span className={`block font-semibold ${scrollDriven ? 'mt-2 text-[clamp(1.25rem,2.2vw,1.75rem)] leading-[1.15] tracking-[-0.015em]' : 'text-sm leading-snug'} ${i === active ? 'text-brand' : 'text-ink'}`}>
                    {b.title}
                  </span>
                  {scrollDriven && <span className="mt-3 block max-w-[440px] text-[17px] leading-[1.47] tracking-[-0.022em] text-ink-2">{b.body}</span>}
                </button>
              </li>
            ))}
          </ol>

          {/* A fixed-size specimen keeps the layout stable as each stage enters. */}
          <div className={`order-2 min-w-0 lg:col-span-7 lg:self-start ${scrollDriven ? 'sticky top-24 z-10' : ''}`}>
            <p className="mb-2.5 flex items-center gap-1.5 text-[12px] font-medium text-brand">
              <Element3 {...{ ...icon, size: 14 }} />
              Loan approval card · {beats[active].state}
            </p>
            <div id="build-specimen" className="relative grid h-[300px] place-items-center overflow-hidden rounded-[18px] border border-hairline bg-white sm:h-[420px]">
              <motion.div
                key={active}
                className="absolute scale-[0.78] sm:scale-100"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: reduce ? 0 : 0.18, ease }}
              >
                <Stage />
              </motion.div>
            </div>
            {!scrollDriven && <p className="mt-3 text-sm text-ink-2">{beats[active].body}</p>}
          </div>
        </div>
      </div>
    </section>
  )
}
