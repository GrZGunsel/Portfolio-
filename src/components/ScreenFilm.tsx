import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { Bell, ChevronDown, ChevronRight, ChevronsLeftRight, Database, FileText, Home, LayoutGrid, ShieldCheck, TriangleAlert, Wifi, Zap, type LucideIcon } from 'lucide-react'
import { useSize } from './canvas'
import AnimatedTitle from './AnimatedTitle'

/*
 * How I make a screen better, v3 (Kshitiz 2026-12-11). Pinned stage, native scroll.
 * One phone stays in the middle. It opens on the finished home screen (Kshitiz's own Figma design, a security dashboard,
 * rebuilt in code with sample data), then flashes back: mess, sort, sketch, and the home screen again as it ships.
 * The backdrop changes colour per step with a pixel-mosaic dissolve, and a giant word sits behind the phone.
 * Earlier versions are in archive/how-i-work/.
 */

// Backdrop colours: white page, five steps, white page again. A dissolve is centred on each cut.
const COLORS = ['#ffffff', '#c2e2fc', '#ffd2b8', '#ffe993', '#dcd5fb', '#c6efd2', '#ffffff']
const CUTS = [0.03, 0.2, 0.4, 0.6, 0.8, 0.95]
const HALF = 0.03
// Scene i runs from S[i] to S[i + 1].
const S = [-1, 0.2, 0.4, 0.6, 0.8, 2]
const TILE = 44

const WORDS = ['CLEAR', 'MESS', 'SORT', 'SKETCH', 'SHIP']
const CAPTIONS: [string, string][] = [
  ['One screen, one answer.', 'A security dashboard that shows what needs you today.'],
  ['It didn’t start like this.', 'A screen nobody designed, and a pile of requests.'],
  ['Sort it.', 'Every request on a note, grouped by what matters.'],
  ['Sketch it.', 'Wireframes first, so the layout is settled before the pixels.'],
  ['Build it. Ship it.', 'Compare the cluttered screen with the finished design.'],
]

const PHONE_W = 300
const PHONE_H = 620
const SCREEN_W = 280 // phone screen inside the 10px bezel
const SCREEN_H = 600

export default function ScreenFilm() {
  const track = useRef<HTMLElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const { w, h } = useSize(box)
  // The stage fills the dynamic viewport (it grows when iOS Safari's toolbar hides), but the phone is sized from the
  // small viewport, so it doesn't jump in scale while the toolbar slides away. Only the backdrop fills the extra room.
  const small = useRef<HTMLDivElement>(null)
  const { h: smallH } = useSize(small)
  const still = useReducedMotion() ?? false
  const { scrollYProgress: raw } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const eased = useSpring(raw, { stiffness: 120, damping: 26, mass: 1 })
  // First and last scenes extend past 0–1. Keep their offsets out of native scroll keyframes.
  const nativeProgress = useTransform(raw, value => value)
  const p = still ? nativeProgress : eased
  const [scene, setScene] = useState(0)
  const [request, setRequest] = useState(0)
  const sceneRef = useRef(0)
  const requestRef = useRef(0)
  const [comparison, setComparison] = useState(50)
  useMotionValueEvent(p, 'change', value => {
    const nextScene = Math.max(0, Math.min(4, Math.floor(value * 5)))
    const nextRequest = Math.max(0, Math.min(3, Math.floor((value - 0.22) / 0.04)))
    if (nextScene !== sceneRef.current) {
      sceneRef.current = nextScene
      setScene(nextScene)
    }
    if (nextRequest !== requestRef.current) {
      requestRef.current = nextRequest
      setRequest(nextRequest)
    }
  })
  const fitH = smallH ? Math.min(h, smallH) : h
  // Reserve actual space for the heading, progress, feedback and caption on small screens.
  const fit = w && fitH ? Math.max(0, Math.min(1, (fitH - 400) / PHONE_H, (w - 48) / PHONE_W)) : 0

  return (
    <section ref={track} id="craft" aria-labelledby="film-title" className="relative h-[650svh] bg-canvas text-ink md:h-[750svh]">
      <div ref={box} className="h-stage sticky top-0 overflow-hidden">
        <div ref={small} aria-hidden="true" className="pointer-events-none invisible absolute inset-x-0 top-0 h-svh" />
        <Mosaic p={p} w={w} h={h} still={still} />

        {/* The giant word behind the phone */}
        <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
          {WORDS.map((word, i) => (
            <Show key={word} p={p} i={i} still={still} dy={30} seq className="col-start-1 row-start-1 text-[clamp(5rem,21vw,19rem)] leading-none font-bold tracking-[-0.06em] text-white">
              {word}
            </Show>
          ))}
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 py-5">
          <AnimatedTitle id="film-title" title="How I make a screen better." className="text-center text-[clamp(1.25rem,3vw,2.25rem)] leading-[1.1] font-bold tracking-[-0.035em] text-balance" />

          <ol aria-label="Design process" className="mt-4 flex items-center gap-3 text-[10px] font-medium sm:gap-5 sm:text-[11px]">
            {['Result', 'Mess', 'Sort', 'Sketch', 'Ship'].map((label, i) => (
              <li key={label} aria-current={scene === i ? 'step' : undefined} className={`flex items-center gap-1.5 transition-opacity ${scene === i ? 'opacity-100' : 'opacity-40'}`}>
                <span aria-hidden="true" className={`size-1.5 rounded-full ${scene === i ? 'bg-ink' : 'bg-ink/40'}`} />{label}
              </li>
            ))}
          </ol>

          {fit > 0 && (
            <div className="relative mt-4 shrink-0" style={{ width: PHONE_W * fit, height: PHONE_H * fit }}>
              <div className="absolute top-0 left-0 origin-top-left" style={{ width: PHONE_W, height: PHONE_H, transform: `scale(${fit})` }}>
                <Phone p={p} still={still} comparison={comparison} onCompare={setComparison} comparing={scene === 4} highlightCritical={scene === 1 && request === 2} />
              </div>
            </div>
          )}

          <div className="relative mt-4 flex h-[104px] w-full max-w-[360px] shrink-0 flex-col items-center">
            <Feedback scene={scene} request={request} still={still} />
          </div>

          <ol className="relative mt-2 grid w-full max-w-md px-2 text-center">
            {CAPTIONS.map(([title, line], i) => (
              <Show key={title} as="li" p={p} i={i} still={still} dy={10} seq className="col-start-1 row-start-1">
                <span className="block text-[clamp(1.125rem,1.8vw,1.375rem)] font-semibold tracking-[-0.02em]">{title}</span>
                <span className="mt-1 block text-[13px] leading-snug text-ink-2 sm:text-[15px]">{line}</span>
              </Show>
            ))}
          </ol>
        </div>

      </div>
    </section>
  )
}

/* ---------- Visible for scene i (or scenes i..to), overlapping its neighbours slightly so the swap reads as one move. ---------- */

function Show({ p, i, to = i, still, dy = 16, seq = false, as = 'div', className = '', children }: {
  p: MotionValue<number>; i: number; to?: number; still: boolean; dy?: number; seq?: boolean; as?: 'div' | 'li'; className?: string; children: ReactNode
}) {
  // Text swaps in sequence (old out, then new in) so two lines never sit on top of each other; screens crossfade.
  const pad = seq ? -0.018 : 0.015
  const a = S[i] - pad, b = S[to + 1] + pad
  const opacity = useTransform(p, [a, a + 0.03, b - 0.03, b], [0, 1, 1, 0])
  const visibility = useTransform(opacity, value => value > 0 ? 'visible' : 'hidden')
  const y = useTransform(p, [a, a + 0.03, b - 0.03, b], [dy, 0, 0, -dy])
  const M = as === 'li' ? motion.li : motion.div
  return <M className={className} style={{ opacity, visibility, y: still ? 0 : y }}>{children}</M>
}

/* ---------- The backdrop: a canvas of tiles that flip to the next colour in a random order. ---------- */

function Mosaic({ p, w, h, still }: { p: MotionValue<number>; w: number; h: number; still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const cols = Math.ceil(w / TILE), rows = Math.ceil(h / TILE)
  // Fixed shuffle (seeded) so the same tiles flip each time you scrub.
  const order = useMemo(() => {
    const n = cols * rows, a = Array.from({ length: n }, (_, k) => k)
    let s = 7
    for (let k = n - 1; k > 0; k--) { s = (s * 16807) % 2147483647; const j = s % (k + 1); [a[k], a[j]] = [a[j], a[k]] }
    return a
  }, [cols, rows])

  // What is on the canvas now; scroll ticks that land on the same picture skip the redraw (most of them).
  const shown = useRef('')
  const draw = (v: number) => {
    if (!cols || !rows) return
    let from = COLORS[COLORS.length - 1], to = from, t = 0
    for (let k = 0; k < CUTS.length; k++) {
      if (v < CUTS[k] - HALF) { from = COLORS[k]; break }
      if (v <= CUTS[k] + HALF) { from = COLORS[k]; to = COLORS[k + 1]; t = (v - CUTS[k] + HALF) / (2 * HALF); break }
    }
    // Chunky steps read as pixels flipping, not a smooth wipe. Reduced motion: a straight cut at the midpoint.
    t = still ? (t >= 0.5 ? 1 : 0) : Math.round(t * 14) / 14
    const key = `${from}${to}${t}`
    if (key === shown.current) return
    const ctx = ref.current?.getContext('2d', { alpha: false })
    if (!ctx) return
    shown.current = key
    ctx.fillStyle = from
    ctx.fillRect(0, 0, cols, rows)
    ctx.fillStyle = to
    for (let k = 0, n = Math.floor(t * order.length); k < n; k++) {
      const idx = order[k]
      ctx.fillRect(idx % cols, Math.floor(idx / cols), 1, 1)
    }
  }

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !cols || !rows) return
    // One canvas pixel per mosaic tile. The browser scales the solid tiles as a single layer.
    canvas.width = cols
    canvas.height = rows
    shown.current = '' // resizing clears the canvas
    draw(p.get())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cols, rows, order])
  useMotionValueEvent(p, 'change', draw)

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 size-full [image-rendering:pixelated]" />
}

/* ---------- The phone and its screens ---------- */

function Phone({ p, still, comparison, onCompare, comparing, highlightCritical }: {
  p: MotionValue<number>; still: boolean; comparison: number; onCompare: (value: number) => void; comparing: boolean; highlightCritical: boolean
}) {
  // The home screen scrolls itself while you read the first step, so the whole dashboard gets seen.
  const homeScroll = useTransform(p, [0.05, 0.17], [0, -640])
  return (
    <div
      role="group"
      aria-label="Phone showing a security dashboard home screen with incident counts, an alerts chart, firewall decisions and vulnerability severity. It changes to a cluttered old screen, sorted sticky notes, a wireframe and back to the finished design."
      className="absolute inset-0 rounded-[50px] bg-[#1d1d1f] p-[10px] shadow-[0_50px_100px_-40px_rgba(0,0,0,0.45),inset_0_0_0_1.5px_#3a3a3d]"
    >
      <div className="relative grid size-full overflow-hidden rounded-[40px] bg-white">
        <Show p={p} i={0} still={still} dy={0} className="col-start-1 row-start-1"><HomeScreen scroll={still ? undefined : homeScroll} /></Show>
        <Show p={p} i={1} still={still} dy={0} className="col-start-1 row-start-1"><MessScreen highlightCritical={highlightCritical} /></Show>
        <Show p={p} i={2} still={still} dy={0} className="col-start-1 row-start-1"><SortScreen /></Show>
        <Show p={p} i={3} still={still} dy={0} className="col-start-1 row-start-1"><SketchScreen /></Show>
        <Show p={p} i={4} still={still} dy={0} className="col-start-1 row-start-1">
          <ScreenComparison value={comparison} onChange={onCompare} active={comparing} />
        </Show>
        <span className="absolute top-2 left-1/2 h-[24px] w-[82px] -translate-x-1/2 rounded-full bg-black" />
      </div>
    </div>
  )
}

/** The comparison handle lives on the screen. Bounds account for the phone's CSS scale. */
function ScreenComparison({ value, onChange, active }: { value: number; onChange: (value: number) => void; active: boolean }) {
  const screen = useRef<HTMLDivElement>(null)
  const updateFromPointer = (clientX: number) => {
    const bounds = screen.current?.getBoundingClientRect()
    if (!bounds?.width) return
    onChange(Math.round(Math.max(0, Math.min(100, 100 - ((clientX - bounds.left) / bounds.width) * 100))))
  }
  return (
    <div ref={screen} className="relative size-full">
      <HomeScreen />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0 ${value}% 0 0)` }}><MessScreen /></div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-12 flex justify-between text-[9px] font-semibold">
        <span className="rounded-full bg-white/90 px-2 py-1 shadow-sm">Before</span>
        <span className="rounded-full bg-white/90 px-2 py-1 shadow-sm">After</span>
      </div>
      <div role="slider" aria-label="Before and after comparison" aria-orientation="horizontal"
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={100 - value} aria-valuetext={`${value}% finished design`}
        tabIndex={active ? 0 : -1} aria-hidden={!active} className={`absolute inset-y-0 z-10 flex w-11 -translate-x-1/2 touch-none items-center justify-center outline-none ${active ? 'cursor-ew-resize' : 'pointer-events-none'}`}
        style={{ left: `${100 - value}%` }}
        onPointerDown={event => {
          if (!active || event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          updateFromPointer(event.clientX)
        }}
        onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) updateFromPointer(event.clientX) }}
        onPointerUp={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId) }}
        onPointerCancel={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId) }}
        onKeyDown={event => {
          const next = event.key === 'ArrowRight' ? value - 5 : event.key === 'ArrowLeft' ? value + 5 : event.key === 'Home' ? 100 : event.key === 'End' ? 0 : null
          if (next === null) return
          event.preventDefault()
          onChange(Math.max(0, Math.min(100, next)))
        }}>
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_4px_#00000070]" />
        <span aria-hidden="true" className="pointer-events-none relative grid size-9 place-items-center rounded-full border border-black/10 bg-white text-ink shadow-lg in-focus-visible:ring-2 in-focus-visible:ring-[#067ff9]">
          <ChevronsLeftRight size={18} strokeWidth={2} />
        </span>
      </div>
    </div>
  )
}

/* ---------- Home: Kshitiz's Figma "Home · Light" (430 × 932 frame), drawn at design size and scaled to the phone. ---------- */

const C = { text: '#26282c', sub: '#5e636e', ter: '#9196a1', info: '#067ff9', red: '#f53d3d', orange: '#f36a25', green: '#1da54a' }
const card = 'flex w-full flex-col overflow-hidden rounded-[6px] border border-[#242e4214] bg-white p-3'
const DESIGN_W = 430

const kpiCards: [LucideIcon, string, string, string][] = [
  [TriangleAlert, '8', 'Open incidents', '3 critical/high'],
  [FileText, '941', 'Awaiting triage', '936 critical/high'],
  [Database, '3 / 25', 'Assessed assets', '3 of 25 inventory assets'],
  [TriangleAlert, '3', 'Critical exposures', '0 known-exploited'],
]
const days: [string, number][] = [['Nov 25', 91], ['Nov 26', 107], ['Nov 27', 98], ['Nov 28', 121], ['Nov 29', 112], ['Nov 30', 84], ['Dec 1', 89]]
const severity: [string, number, string, string][] = [['Critical', 15, C.red, '180'], ['High', 226, C.orange, '2640'], ['Medium', 111, C.info, '1290'], ['Low', 9, C.ter, '110']]

type Tone = 'green' | 'amber' | 'orange' | 'blue' | 'neutral'
const tones: Record<Tone, [string, string, string]> = {
  green: ['#edfded', '#188b18', '#1da54a'],
  amber: ['#fff6e5', '#6e4d0c', '#f5a524'],
  orange: ['#ffeee5', '#ad4e1f', '#f36a25'],
  blue: ['#eeeffc', '#4755eb', '#4755eb'],
  neutral: ['#f7f7f8', '#5e636e', '#9196a1'],
}
const coverage: [string, string, string, Tone][] = [
  ['Endpoint telemetry', '2 sources enabled · Nov 25, 12:27', 'Receiving data', 'green'],
  ['Firewall telemetry', 'No telemetry in this window', 'Delayed', 'amber'],
  ['Vulnerability assessment', '3 assets assessed · Nov 27, 15:41', 'Assessed', 'green'],
  ['Configuration assessment', '1 of 3 endpoints · Nov 25, 09:33', 'Partial', 'amber'],
  ['Detection rules', '0 active of 0 catalog rules', 'Active catalog', 'blue'],
  ['File integrity', 'Needs a live file integrity source', 'Not checked', 'neutral'],
]
const attention: [string, string][] = [
  ['Windows application error event', 'INC-0142 · Unassigned · Oct 30'],
  ['Multiple Windows application errors', 'INC-0139 · Unassigned · Oct 27'],
  ['Windows application error event', 'INC-0117 · Unassigned · Oct 1'],
]
const homeTabs: [LucideIcon, string][] = [[Home, 'Home'], [TriangleAlert, 'Incidents'], [Zap, 'Alerts'], [LayoutGrid, 'More']]

export function HomeScreen({ scroll }: { scroll?: MotionValue<number> }) {
  const k = SCREEN_W / DESIGN_W
  return (
    <div className="relative size-full overflow-hidden bg-white" style={{ color: C.text }}>
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: DESIGN_W, height: SCREEN_H / k, transform: `scale(${k})` }}>
        <motion.div className="absolute top-[142px] left-5 flex w-[390px] flex-col gap-3 pb-32" style={{ y: scroll }}>
          <div className="grid grid-cols-2 gap-2">
            {kpiCards.map(([Icon, value, label, foot]) => (
              <div key={label} className="flex flex-col gap-3 rounded-[12px] border border-[#242e4214] bg-white p-3">
                <div className="flex items-start gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#feebeb]" style={{ color: C.red }}>
                    <Icon size={16} strokeWidth={2} />
                  </span>
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-[18px] leading-[28px] font-semibold tracking-[-0.18px] tabular-nums">{value}</span>
                    <span className="text-[12px] leading-4 tracking-[-0.12px]" style={{ color: C.sub }}>{label}</span>
                  </div>
                </div>
                <span className="text-[12px] leading-4 font-medium tracking-[-0.12px]" style={{ color: C.sub }}>{foot}</span>
              </div>
            ))}
          </div>

          <div className={`${card} gap-4`}>
            <CardHead title="Activity" sub="All alerts · Tenant-wide">
              <span className="flex h-10 items-center gap-2 rounded-[6px] border border-[#dee0e3] px-2 text-[12px] shadow-[0_1px_1px_#19181b0a]" style={{ color: C.ter }}>
                All alerts <ChevronDown size={18} strokeWidth={2} />
              </span>
            </CardHead>
            <Total value="14,011" label="alerts observed" />
            <div className="relative h-[230px] w-[366px]">
              {[56, 106, 156].map(t => <span key={t} className="absolute inset-x-0 border-t border-dashed border-[#e9eaec]" style={{ top: t }} />)}
              <span className="absolute inset-x-0 top-[206px] border-t border-[#dee0e3]" />
              <span className="absolute top-[56px] left-[159.86px] h-[150px] w-[46.29px] rounded-[6px] bg-[#eeeff1]" />
              {days.map(([day, v], i) => (
                <div key={day}>
                  <span className="absolute w-7 rounded-t-[6px]" style={{ left: 52.29 * i + 12.14, top: 206 - v, height: v, background: C.info }} />
                  <span className="absolute top-[212px] w-[52.29px] text-center text-[12px] leading-4" style={{ left: 52.29 * i, color: C.ter }}>{day}</span>
                </div>
              ))}
              <div className="absolute top-[29px] left-[130px] flex flex-col gap-1 rounded-[6px] border border-[#e9eaec] bg-white px-2.5 py-1.5 shadow-[0_4px_12px_#00000014]">
                <span className="text-[12px] leading-4 font-medium">Nov 28</span>
                <span className="flex items-center gap-1.5 text-[12px] leading-4">
                  <span className="size-2 rounded-[2px]" style={{ background: C.info }} />
                  <span style={{ color: C.sub }}>Alerts</span>
                  <span className="font-medium tabular-nums">2,410</span>
                </span>
              </div>
            </div>
          </div>

          <div className={`${card} gap-4`}>
            <CardHead title="Firewall decisions" sub="Tenant-wide · last 7 days"><TextButton>View data</TextButton></CardHead>
            <Total value="12,480" label="recorded decisions" />
            <div className="flex gap-0.5">
              <span className="h-2.5 w-[270px] rounded-l-full" style={{ background: C.green }} />
              <span className="h-2.5 w-[92px] rounded-r-full" style={{ background: C.red }} />
            </div>
            <div className="flex flex-col gap-2">
              <Legend color={C.green} label="Allowed" value="9,266" />
              <Legend color={C.red} label="Denied" value="3,214" />
            </div>
          </div>

          <div className={`${card} gap-4`}>
            <CardHead title="Vulnerability severity" sub="Active exposures · Tenant-wide" />
            <div className="flex flex-col gap-2.5">
              {severity.map(([label, width, color, value]) => (
                <div key={label} className="flex items-center gap-2 text-[12px] leading-4">
                  <span className="w-14" style={{ color: C.sub }}>{label}</span>
                  <span className="h-[22px] rounded-[6px]" style={{ width, background: color }} />
                  <span className="font-medium tabular-nums">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={`${card} gap-4`}>
            <CardHead title="Configuration checks" sub="Tenant-wide · 1/3 endpoints"><Badge tone="amber">Partial</Badge></CardHead>
            <div className="flex items-center gap-4">
              <PassRing />
              <div className="flex flex-1 flex-col gap-2.5">
                <Legend color={C.green} label="Passed" value="377" />
                <Legend color={C.red} label="Failed" value="1,042" />
                <Legend color={C.ter} label="Not evaluated" value="27" />
                <span className="text-[12px] leading-4" style={{ color: C.ter }}>1,419 evaluated checks</span>
              </div>
            </div>
          </div>

          <div className={`${card} gap-1`}>
            <CardHead title="Monitoring coverage" sub="Domain freshness and assessment scope" />
            {coverage.map(([title, sub, badge, tone]) => <Row key={title} title={title} sub={sub}><Badge tone={tone}>{badge}</Badge></Row>)}
          </div>

          <div className={`${card} gap-1`}>
            <CardHead title="Needs attention" sub="Top incidents, findings and overdue fixes"><TextButton>View all</TextButton></CardHead>
            {attention.map(([title, sub]) => (
              <Row key={sub} title={title} sub={sub}>
                <Badge tone="orange">High</Badge>
                <ChevronRight size={18} strokeWidth={2} style={{ color: C.ter }} />
              </Row>
            ))}
          </div>
        </motion.div>

        {/* Top bar: status bar and greeting, frosted over the content */}
        <div className="absolute inset-x-0 top-0 flex h-[142px] flex-col items-center gap-5 bg-white/95 pb-5">
          <div className="flex h-[59px] w-full items-center px-2.5">
            <span className="flex-1 pt-[5px] text-center text-[18px] leading-7 font-medium">1:47</span>
            <span className="w-[126px]" />
            <span className="flex flex-1 items-center justify-center gap-[5px] pt-[5px]">
              <span className="flex h-3 items-end gap-[2px]">{[5, 7, 9, 12].map(b => <span key={b} className="w-[3px] rounded-[1px] bg-current" style={{ height: b }} />)}</span>
              <Wifi size={17} strokeWidth={2.5} />
              <span className="relative h-[13px] w-[27px] rounded-[4px] border-[1.5px] border-current/40 p-[1.5px]">
                <span className="block size-full rounded-[2px] bg-current" />
                <span className="absolute top-[3px] -right-[4px] h-[4px] w-[2px] rounded-r-[1px] bg-current/40" />
              </span>
            </span>
          </div>
          <div className="flex w-[390px] items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[14px] leading-5 font-medium tracking-[-0.14px]" style={{ color: C.ter }}>Good morning,</span>
              <span className="text-[16px] leading-6 font-semibold tracking-[-0.16px]">Alex Morgan</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="grid size-11 place-items-center rounded-full border border-[#dee0e3]"><Bell size={20} strokeWidth={2} /></span>
              <span className="grid size-10 place-items-center rounded-full bg-[#eeeff1] text-[12px] leading-4 font-medium" style={{ color: C.sub }}>AB</span>
            </div>
          </div>
        </div>

        {/* Floating bottom navigation and home indicator */}
        <div className="absolute bottom-[22px] left-5 flex h-[72px] w-[390px] items-center justify-between rounded-full border border-[#dee0e3] bg-white/95 px-2">
          {homeTabs.map(([Icon, label], i) => (
            <span key={label} className={`flex h-14 w-[84px] flex-col items-center justify-center gap-1 rounded-full text-[12px] leading-4 font-medium ${i === 0 ? 'bg-[#edf5fd]' : ''}`} style={{ color: i === 0 ? C.info : C.sub }}>
              <Icon size={20} strokeWidth={2} />
              {label}
            </span>
          ))}
        </div>
        <span className="absolute bottom-2 left-1/2 h-[5px] w-[139px] -translate-x-1/2 rounded-full bg-[#090a0b]" />
      </div>
    </div>
  )
}

function CardHead({ title, sub, children }: { title: string; sub: string; children?: ReactNode }) {
  return (
    <div className="flex w-full items-center gap-2">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 whitespace-nowrap">
        <span className="text-[14px] leading-5 font-semibold tracking-[-0.14px]">{title}</span>
        <span className="text-[12px] leading-4 tracking-[-0.12px]" style={{ color: C.sub }}>{sub}</span>
      </div>
      {children}
    </div>
  )
}

function Total({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex items-baseline gap-1.5 whitespace-nowrap">
      <span className="text-[20px] leading-7 font-semibold tracking-[-0.2px] tabular-nums">{value}</span>
      <span className="text-[12px] leading-4 tracking-[-0.12px]" style={{ color: C.sub }}>{label}</span>
    </div>
  )
}

function TextButton({ children }: { children: ReactNode }) {
  return <span className="flex h-11 items-center px-4 text-[13px] leading-[18px] font-medium" style={{ color: C.info }}>{children}</span>
}

function Legend({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <div className="flex w-full items-center gap-2 text-[12px] leading-4">
      <span className="size-2 rounded-full" style={{ background: color }} />
      <span className="flex-1" style={{ color: C.sub }}>{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  )
}

function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  const [bg, fg, dot] = tones[tone]
  return (
    <span className="flex h-5 shrink-0 items-center gap-1 rounded-[6px] px-2 text-[12px] leading-4 font-medium whitespace-nowrap" style={{ background: bg, color: fg }}>
      <span className="size-1.5 rounded-full" style={{ background: dot }} />
      {children}
    </span>
  )
}

function Row({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <div className="flex min-h-14 w-full items-center gap-3 border-b border-[#e9eaec] py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[13px] leading-[18px] font-medium">{title}</span>
        <span className="truncate text-[12px] leading-4" style={{ color: C.sub }}>{sub}</span>
      </div>
      {children}
    </div>
  )
}

/** 120px radial: passed, failed and not evaluated out of all checks, starting at 12 o'clock. */
function PassRing() {
  const r = 52, c = 2 * Math.PI * r, total = 377 + 1042 + 27, gap = 3
  const parts: [number, string][] = [[377, C.green], [1042, C.red], [27, C.ter]]
  let start = 0
  return (
    <div className="relative size-[120px] shrink-0">
      <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true" className="-rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#eeeff1" strokeWidth="14" />
        {parts.map(([n, color]) => {
          const len = (n / total) * c
          const el = <circle key={color} cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="14" strokeDasharray={`${Math.max(len - gap, 1)} ${c}`} strokeDashoffset={-start} />
          start += len
          return el
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[18px] leading-7 font-semibold tracking-[-0.18px] tabular-nums">26.6%</span>
        <span className="text-[12px] leading-4" style={{ color: C.sub }}>pass rate</span>
      </div>
    </div>
  )
}

/* ---------- The old screen: the same product with zero UX/UI thought (illustrative) ---------- */

const kpis = [['ALERTS', '14011'], ['INCIDENTS', '8'], ['TRIAGE', '941'], ['ASSETS', '3/25'], ['CRIT', '3'], ['DENIED', '3214']]
const rows = [
  ['INC-0142', 'WIN APP ERR', 'HIGH'], ['INC-0139', 'WIN APP ERR x12', 'HIGH'], ['INC-0131', 'FW DENY', 'MED'], ['INC-0128', 'LOGIN FAIL', 'LOW'],
  ['INC-0117', 'WIN APP ERR', 'HIGH'], ['INC-0110', 'AGENT OFFLINE', 'CRIT'], ['INC-0102', 'FIM N/A', '??'], ['INC-0099', 'SCAN', 'OK'],
]

function MessScreen({ highlightCritical = false }: { highlightCritical?: boolean }) {
  return (
    <div className="flex size-full flex-col bg-[#f3f4f6] pt-11 font-['Arial',sans-serif] text-[#111]">
      <div className="bg-[#1d4ed8] py-1.5 text-center text-[11px] font-bold text-white">SECURITY MONITOR v2.3</div>
      <div className="flex border-b border-[#9ca3af] bg-[#e5e7eb] text-[8px]">
        {['Home', 'Alerts', 'Dash', 'Logs', 'Admin', 'More'].map(t => <span key={t} className="flex-1 border-r border-[#9ca3af] py-1 text-center">{t}</span>)}
      </div>
      <div className="bg-[#fde047] py-1 text-center text-[8.5px] font-bold text-[#dc2626]">NEW FEATURES!!! CLICK HERE!!!</div>
      <div className="grid grid-cols-3 gap-1 p-1.5">
        {kpis.map(([k, v], i) => (
          <div key={k} className={`border border-[#9ca3af] bg-white py-1 text-center transition-colors ${highlightCritical && k === 'CRIT' ? 'ring-2 ring-[#067ff9] bg-[#eaf4ff]' : ''}`}>
            <div className="text-[7px] text-[#6b7280]">{k}</div>
            <div className={`text-[10px] font-bold tabular-nums ${i % 2 ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}>{v}</div>
          </div>
        ))}
      </div>
      <div className="mx-1.5 flex flex-col items-center border border-[#9ca3af] bg-white py-2">
        <span className="text-[8px] font-bold">ALERT PIE CHART</span>
        <div className="relative mt-2 h-[64px] w-[130px]">
          <span className="absolute inset-x-0 top-[12px] h-[50px] rounded-[50%] bg-[#7f1d1d]" />
          <span className="absolute inset-x-0 top-0 h-[50px] rounded-[50%]" style={{ background: 'conic-gradient(#ef4444 0 18%,#f59e0b 0 30%,#eab308 0 41%,#22c55e 0 52%,#06b6d4 0 63%,#3b82f6 0 74%,#8b5cf6 0 83%,#ec4899 0)' }} />
        </div>
      </div>
      <table className="mx-1.5 mt-1.5 border-collapse bg-white text-center text-[8.5px]">
        <tbody>
          {rows.map(r => (
            <tr key={r[0]} className={highlightCritical && r[2] === 'CRIT' ? 'bg-[#dcedff] outline-2 outline-[#067ff9]' : ''}>{r.map((c, i) => <td key={i} className={`border border-[#d1d5db] py-1 tabular-nums ${i === 2 ? (c === 'OK' ? 'text-[#16a34a]' : 'text-[#dc2626]') : ''}`}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
      <div className="mx-1.5 mt-1.5 bg-[#fecaca] py-1 text-center text-[8px] font-bold text-[#7f1d1d]">ERROR: SESSION EXPIRES IN 00:59</div>
      <div className="mt-auto flex items-center gap-1.5 px-2 pb-6 text-[8.5px]">
        <span className="border-2 border-[#9ca3af] bg-[#e5e7eb] px-1.5 font-bold">SUBMIT</span>
        <span className="rounded-full border border-[#16a34a] px-2 text-[#16a34a]">Save</span>
        <span className="text-[#dc2626] underline">cancel</span>
        <span className="text-[#9ca3af] underline">acknowledge</span>
      </div>
    </div>
  )
}

const columns: [string, string, string[]][] = [
  ['Must', '#fff1a8', ['Open incidents first', 'Severity at a glance', 'One alert total']],
  ['Next', '#ffd6e7', ['Firewall decisions', 'Coverage status']],
  ['Later', '#cfe8ff', ['Dark mode', 'Export PDF']],
]
const tilt = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2']

function SortScreen() {
  return (
    <div className="flex size-full flex-col bg-[#fbfaf7] px-3.5 pt-12">
      <div className="text-[15px] font-semibold tracking-[-0.02em] text-ink">Requests, sorted</div>
      <div className="mt-0.5 text-[11px] text-ink-3">7 notes · 3 groups</div>
      <div className="mt-4 flex flex-col gap-4">
        {columns.map(([name, color, notes]) => (
          <div key={name}>
            <div className="mb-1.5 text-[10.5px] font-semibold text-ink-2">{name}</div>
            <div className="flex flex-wrap gap-2">
              {notes.map((n, k) => (
                <span key={n} className={`${tilt[k % 4]} w-[78px] rounded-[3px] px-2 py-2.5 text-[10.5px] leading-[1.25] text-ink shadow-[0_6px_10px_-6px_rgba(0,0,0,0.35)]`} style={{ background: color }}>
                  {n}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const dash = 'border-[1.5px] border-dashed border-[#9a9aa0]'

/** Wireframe of the home screen: four tiles, a chart card, list rows and the floating tab bar. */
function SketchScreen() {
  return (
    <div className="flex size-full flex-col gap-2.5 bg-white px-3.5 pt-12 pb-4">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1.5"><span className="h-2 w-16 rounded-full bg-[#e4e4e7]" /><span className="h-3 w-24 rounded-full bg-[#d4d4d8]" /></div>
        <div className="flex gap-1.5"><span className={`${dash} size-7 rounded-full`} /><span className={`${dash} size-7 rounded-full`} /></div>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {[0, 1, 2, 3].map(k => (
          <div key={k} className={`${dash} flex gap-2 rounded-lg p-2`}>
            <span className={`${dash} size-5 shrink-0 rounded-full`} />
            <div className="flex flex-1 flex-col gap-1"><span className="h-2.5 w-1/2 rounded-full bg-[#d4d4d8]" /><span className="h-1.5 w-4/5 rounded-full bg-[#ececef]" /></div>
          </div>
        ))}
      </div>
      <div className={`${dash} relative h-[118px] rounded-lg`}>
        <svg className="absolute inset-0 size-full text-[#c4c4c8]" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
          <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
          <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      {[0, 1, 2].map(k => (
        <div key={k} className="flex items-center gap-3">
          <div className="flex flex-1 flex-col gap-1.5"><span className="h-2.5 w-3/5 rounded-full bg-[#e4e4e7]" /><span className="h-2 w-2/5 rounded-full bg-[#ececef]" /></div>
          <span className={`${dash} h-4 w-12 rounded-md`} />
        </div>
      ))}
      <div className={`${dash} mt-auto flex h-11 items-center justify-around rounded-full px-2`}>
        {[0, 1, 2, 3].map(k => <span key={k} className={`${dash} size-5 rounded-full`} />)}
      </div>
    </div>
  )
}

/* ---------- Feedback stays outside the scaled phone, readable at every screen size. ---------- */

const REQUESTS = [
  ['Manager', 'Can we add a 3D chart?'],
  ['SOC lead', 'Put every alert on the home screen.'],
  ['Analyst', 'Where are the critical ones?'],
  ['Client', 'I can never find anything.'],
] as const

function Feedback({ scene, request, still }: { scene: number; request: number; still: boolean }) {
  const messages = [
    ['The finished screen', 'One place to see what needs attention.'],
    REQUESTS[request],
    ['Set the priorities', 'Critical issues first. Extra features can wait.'],
    ['Find the structure', 'Group the essentials before polishing the pixels.'],
    ['See the difference', 'Drag the handle on the screen to compare.'],
  ]
  const [who, message] = messages[scene]
  return (
    <div className={`relative w-full ${scene === 4 ? 'min-h-[35px]' : 'min-h-[76px]'}`}>
      {scene !== 4 && <span aria-hidden="true" className="absolute inset-x-3 top-2 bottom-[-4px] rounded-[16px] bg-white/45" />}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={`${scene}-${scene === 1 ? request : 0}`}
          initial={still ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: still ? 0 : -6 }}
          transition={{ duration: still ? 0 : 0.15 }}
          className={scene === 4 ? 'relative text-center' : 'relative rounded-[16px] border border-white/70 bg-white/95 px-4 py-3 shadow-[0_8px_25px_-16px_#26384b50]'}>
          {scene !== 4 && (
            <div className="mb-1.5 flex items-center gap-2">
              <ShieldCheck size={14} strokeWidth={1.75} className="shrink-0 text-[#067ff9]" aria-hidden="true" />
              <span className="text-[11px] font-semibold text-ink">{who}</span>
              {scene === 1 && <span className="ml-auto text-[10px] text-ink-3">Feedback {request + 1} / 4</span>}
            </div>
          )}
          <p className="text-[12px] leading-snug text-ink sm:text-[13px]">{message}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
