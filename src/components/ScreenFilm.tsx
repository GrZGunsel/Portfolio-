import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { useSize } from './canvas'

/*
 * How I make a screen better, v3 (Kshitiz 2026-12-11). Pinned stage, native scroll.
 * One phone stays in the middle. It opens on the finished mobile dashboard (Kshitiz: don't lead with the mess), then flashes
 * back: mess, sort, sketch, and the dashboard again as it ships. The backdrop changes colour per step with a pixel-mosaic
 * dissolve, and a giant word sits behind the phone.
 * The Kosh app and the messages are illustrative and invented. Earlier versions are in archive/how-i-work/.
 */

// Backdrop colours: white page, five steps, white page again. A dissolve is centred on each cut.
const COLORS = ['#ffffff', '#c2e2fc', '#ffd2b8', '#ffe993', '#dcd5fb', '#c6efd2', '#ffffff']
const CUTS = [0.03, 0.2, 0.4, 0.6, 0.8, 0.95]
const HALF = 0.03
// Scene i runs from S[i] to S[i + 1].
const S = [-1, 0.2, 0.4, 0.6, 0.8, 2]
const TILE = 44

const WORDS = ['MESS', 'SORT', 'SKETCH', 'BUILD', 'SHIP']
const CAPTIONS: [string, string][] = [
  ['It starts with a mess.', 'A screen nobody designed, and a pile of requests.'],
  ['Sort it.', 'Every request on a note, grouped by what matters.'],
  ['Sketch it.', 'Wireframes first, so the layout is settled before the pixels.'],
  ['Build it.', 'One clear screen, designed in Figma and shipped in code.'],
  ['Ship it.', 'People find what they need in a tap.'],
]

const PHONE_W = 300
const PHONE_H = 620

export default function ScreenFilm() {
  const track = useRef<HTMLElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const { w, h } = useSize(box)
  const still = useReducedMotion() ?? false
  const { scrollYProgress: raw } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const eased = useSpring(raw, { stiffness: 260, damping: 34, mass: 0.8 })
  const p = still ? raw : eased
  const fit = w && h ? Math.min(1, (h - 250) / PHONE_H, (w - 32) / PHONE_W) : 0

  return (
    <section ref={track} aria-labelledby="film-title" className="relative h-[500svh] bg-canvas text-ink">
      <div ref={box} className="sticky top-0 h-[100svh] overflow-hidden">
        <Mosaic p={p} w={w} h={h} still={still} />

        {/* The giant word behind the phone */}
        <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
          {WORDS.map((word, i) => (
            <Show key={word} p={p} i={i} still={still} dy={30} seq className="col-start-1 row-start-1 text-[clamp(5rem,21vw,19rem)] leading-none font-bold tracking-[-0.06em] text-white">
              {word}
            </Show>
          ))}
        </div>

        <div className="absolute inset-0 flex flex-col items-center pt-[calc(5rem+env(safe-area-inset-top))] pb-6">
          <h2 id="film-title" className="text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.1] font-bold tracking-[-0.035em] text-balance">
            How I make a screen better.
          </h2>

          {fit > 0 && (
            <div className="relative mt-5" style={{ width: PHONE_W * fit, height: PHONE_H * fit }}>
              <div className="absolute top-0 left-0 origin-top-left" style={{ width: PHONE_W, height: PHONE_H, transform: `scale(${fit})` }}>
                <Phone p={p} still={still} />
                <Notes p={p} still={still} />
              </div>
            </div>
          )}

          <ol className="relative mt-5 grid w-full max-w-md px-6 text-center">
            {CAPTIONS.map(([title, line], i) => (
              <Show key={title} as="li" p={p} i={i} still={still} dy={10} seq className="col-start-1 row-start-1">
                <span className="block text-[clamp(1.125rem,1.8vw,1.375rem)] font-semibold tracking-[-0.02em]">{title}</span>
                <span className="mt-1 block text-[15px] text-ink-2">{line}</span>
              </Show>
            ))}
          </ol>
        </div>

        <span className="absolute right-4 bottom-4 text-[11px] text-ink-3">Kosh · illustrative demo, invented data</span>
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
  const y = useTransform(p, [a, a + 0.03, b - 0.03, b], [dy, 0, 0, -dy])
  const M = as === 'li' ? motion.li : motion.div
  return <M className={className} style={{ opacity, y: still ? 0 : y }}>{children}</M>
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

  const draw = (v: number) => {
    const c = ref.current, ctx = c?.getContext('2d')
    if (!c || !ctx || !w) return
    let from = COLORS[COLORS.length - 1], to = from, t = 0
    for (let k = 0; k < CUTS.length; k++) {
      if (v < CUTS[k] - HALF) { from = COLORS[k]; break }
      if (v <= CUTS[k] + HALF) { from = COLORS[k]; to = COLORS[k + 1]; t = (v - CUTS[k] + HALF) / (2 * HALF); break }
    }
    // Chunky steps read as pixels flipping, not a smooth wipe. Reduced motion: a straight cut at the midpoint.
    t = still ? (t >= 0.5 ? 1 : 0) : Math.round(t * 14) / 14
    ctx.fillStyle = from
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = to
    for (let k = 0, n = Math.floor(t * order.length); k < n; k++) {
      const idx = order[k]
      ctx.fillRect((idx % cols) * TILE, Math.floor(idx / cols) * TILE, TILE, TILE)
    }
  }

  useEffect(() => {
    const c = ref.current, ctx = c?.getContext('2d')
    if (!c || !ctx || !w) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    c.width = w * dpr; c.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    draw(p.get())
  })
  useMotionValueEvent(p, 'change', draw)

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 size-full" />
}

/* ---------- The phone and its four screens ---------- */

function Phone({ p, still }: { p: MotionValue<number>; still: boolean }) {
  return (
    <div
      role="img"
      aria-label="Illustrative phone screen of an invented loan app, Kosh, changing from a cluttered layout to sorted sticky notes, a wireframe and a clean finished design."
      className="absolute inset-0 rounded-[50px] bg-[#1d1d1f] p-[10px] shadow-[0_50px_100px_-40px_rgba(0,0,0,0.45),inset_0_0_0_1.5px_#3a3a3d]"
    >
      <div className="relative grid size-full overflow-hidden rounded-[40px] bg-white">
        <Show p={p} i={0} still={still} dy={0} className="col-start-1 row-start-1"><MessScreen /></Show>
        <Show p={p} i={1} still={still} dy={0} className="col-start-1 row-start-1"><SortScreen /></Show>
        <Show p={p} i={2} still={still} dy={0} className="col-start-1 row-start-1"><SketchScreen /></Show>
        <Show p={p} i={3} to={4} still={still} dy={0} className="col-start-1 row-start-1"><BuildScreen /></Show>
        <span className="absolute top-2.5 left-1/2 h-[26px] w-[92px] -translate-x-1/2 rounded-full bg-black" />
      </div>
    </div>
  )
}

const kpis = [['TOTAL', '48271903'], ['ACTIVE', '2418'], ['LATE', '64'], ['RATE', '0.1275'], ['DISB', '4800000'], ['NPL', '2.31']]
const rows = [['Sunita Rai', '4,50,000', 'OK'], ['Bishal Kafle', '9,04,500', 'REVIEW'], ['Pratiksha S.', '2,75,000', 'KYC'], ['Rohan T.', '6,20,000', 'LATE']]

function MessScreen() {
  return (
    <div className="flex size-full flex-col bg-[#f3f4f6] pt-11 font-['Arial',sans-serif] text-[#111]">
      <div className="bg-[#1d4ed8] py-1.5 text-center text-[11px] font-bold text-white">KOSH LOAN SYSTEM v2.3</div>
      <div className="flex border-b border-[#9ca3af] bg-[#e5e7eb] text-[8px]">
        {['Home', 'Loans', 'Dash', 'Data', 'Admin', 'More'].map(t => <span key={t} className="flex-1 border-r border-[#9ca3af] py-1 text-center">{t}</span>)}
      </div>
      <div className="bg-[#fde047] py-1 text-center text-[8.5px] font-bold text-[#dc2626]">NEW FEATURES!!! CLICK HERE!!!</div>
      <div className="grid grid-cols-3 gap-1 p-1.5">
        {kpis.map(([k, v], i) => (
          <div key={k} className="border border-[#9ca3af] bg-white py-1 text-center">
            <div className="text-[7px] text-[#6b7280]">{k}</div>
            <div className={`text-[10px] font-bold tabular-nums ${i % 2 ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}>{v}</div>
          </div>
        ))}
      </div>
      <div className="mx-1.5 flex flex-col items-center border border-[#9ca3af] bg-white py-2">
        <span className="text-[8px] font-bold">LOAN PIE CHART</span>
        <div className="relative mt-2 h-[64px] w-[130px]">
          <span className="absolute inset-x-0 top-[12px] h-[50px] rounded-[50%] bg-[#7f1d1d]" />
          <span className="absolute inset-x-0 top-0 h-[50px] rounded-[50%]" style={{ background: 'conic-gradient(#ef4444 0 18%,#f59e0b 0 30%,#eab308 0 41%,#22c55e 0 52%,#06b6d4 0 63%,#3b82f6 0 74%,#8b5cf6 0 83%,#ec4899 0)' }} />
        </div>
      </div>
      <table className="mx-1.5 mt-1.5 border-collapse bg-white text-center text-[8.5px]">
        <tbody>
          {rows.map(r => (
            <tr key={r[0]}>{r.map((c, i) => <td key={i} className={`border border-[#d1d5db] py-1 tabular-nums ${i === 2 ? (c === 'OK' ? 'text-[#16a34a]' : 'text-[#dc2626]') : ''}`}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
      <div className="mt-auto flex items-center gap-1.5 px-2 pb-6 text-[8.5px]">
        <span className="border-2 border-[#9ca3af] bg-[#e5e7eb] px-1.5 font-bold">SUBMIT</span>
        <span className="rounded-full border border-[#16a34a] px-2 text-[#16a34a]">Save</span>
        <span className="text-[#dc2626] underline">cancel</span>
        <span className="text-[#9ca3af] underline">approve</span>
      </div>
    </div>
  )
}

const columns: [string, string, string[]][] = [
  ['Must', '#fff1a8', ['Approve in one tap', 'Show what is late', 'One clear total']],
  ['Next', '#ffd6e7', ['Search clients', 'Filter by branch']],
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

function SketchScreen() {
  return (
    <div className="flex size-full flex-col gap-3 bg-white px-4 pt-12 pb-6">
      <span className="h-3 w-24 rounded-full bg-[#d4d4d8]" />
      <div className={`${dash} relative h-[110px] rounded-2xl`}>
        <svg className="absolute inset-0 size-full text-[#c4c4c8]" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
          <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
          <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="flex gap-2">
        {[0, 1, 2].map(k => <span key={k} className={`${dash} h-7 flex-1 rounded-full`} />)}
      </div>
      {[0, 1, 2, 3].map(k => (
        <div key={k} className="flex items-center gap-3">
          <span className={`${dash} size-9 rounded-full`} />
          <div className="flex flex-1 flex-col gap-1.5">
            <span className="h-2.5 w-3/5 rounded-full bg-[#e4e4e7]" />
            <span className="h-2 w-2/5 rounded-full bg-[#ececef]" />
          </div>
          <span className={`${dash} h-5 w-12 rounded-full`} />
        </div>
      ))}
      <span className={`${dash} mt-auto h-11 rounded-2xl`} />
    </div>
  )
}

const loans: [string, string, string, string][] = [
  ['Sunita Rai', 'Rs 4,50,000', 'Ready', 'bg-[#e3f6e8] text-[#1b7a3a]'],
  ['Bishal Kafle', 'Rs 9,04,500', 'Review', 'bg-[#fff1d6] text-[#94600a]'],
  ['Nirmala Magar', 'Rs 3,38,000', 'Ready', 'bg-[#e3f6e8] text-[#1b7a3a]'],
  ['Rohan Tamrakar', 'Rs 6,20,000', 'Late', 'bg-[#fde4e4] text-[#b42318]'],
]

function BuildScreen() {
  return (
    <div className="flex size-full flex-col bg-[#f5f5f7] px-4 pt-12 pb-6 text-ink">
      <div className="text-[12px] text-ink-3">Thursday</div>
      <div className="text-[22px] leading-tight font-bold tracking-[-0.03em]">Today</div>
      <div className="mt-3 rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
        <div className="text-[11px] text-ink-3">Active portfolio</div>
        <div className="mt-0.5 text-[24px] font-bold tracking-[-0.03em] tabular-nums">Rs 4.8 Cr</div>
        <div className="mt-2 flex gap-1.5 text-[10.5px]">
          <span className="rounded-full bg-[#f5f5f7] px-2 py-0.5">2,418 loans</span>
          <span className="rounded-full bg-[#fde4e4] px-2 py-0.5 text-[#b42318]">64 late</span>
        </div>
      </div>
      <div className="mt-4 mb-2 text-[12px] font-semibold">Needs you</div>
      <div className="flex flex-col divide-y divide-[#ececef] rounded-2xl bg-white px-3.5">
        {loans.map(([name, amt, tag, cls]) => (
          <div key={name} className="flex items-center gap-2.5 py-2.5">
            <span className="grid size-8 place-items-center rounded-full bg-[#eef3fb] text-[11px] font-semibold text-brand">{name[0]}</span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[12px] font-medium">{name}</div>
              <div className="text-[10.5px] text-ink-3 tabular-nums">{amt}</div>
            </div>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${cls}`}>{tag}</span>
          </div>
        ))}
      </div>
      <span className="mt-auto rounded-2xl bg-brand py-3 text-center text-[13px] font-semibold text-white">Approve 2 ready loans</span>
    </div>
  )
}

/* ---------- Messages around the phone: requests pile up in the mess, approvals land at the end. ---------- */

const requests: [string, string, string][] = [
  ['Manager', 'Can we add a 3D chart?', 'left-[-150px] top-[70px]'],
  ['Sales', 'Put NEW FEATURES at the top', 'right-[-160px] top-[150px]'],
  ['Loan officer', 'Where is the approve button?', 'left-[-170px] top-[330px]'],
  ['Client', 'I can never find anything.', 'right-[-140px] top-[430px]'],
]
const approvals: [string, string, string][] = [
  ['Client', 'Approved. Ship it.', 'left-[-150px] top-[110px]'],
  ['Loan officer', 'Found it straight away.', 'right-[-150px] top-[260px]'],
  ['Kosh', 'Version 3.0 is live', 'left-[-130px] top-[420px]'],
]

function Notes({ p, still }: { p: MotionValue<number>; still: boolean }) {
  return (
    <div aria-hidden="true">
      {requests.map(([who, msg, pos], k) => <Note key={msg} p={p} from={0.05 + k * 0.03} to={0.21} still={still} who={who} msg={msg} pos={pos} />)}
      {approvals.map(([who, msg, pos], k) => <Note key={msg} p={p} from={0.82 + k * 0.03} to={2} still={still} who={who} msg={msg} pos={pos} />)}
    </div>
  )
}

function Note({ p, from, to, still, who, msg, pos }: { p: MotionValue<number>; from: number; to: number; still: boolean; who: string; msg: string; pos: string }) {
  const opacity = useTransform(p, [from, from + 0.025, to - 0.02, to], [0, 1, 1, 0])
  const y = useTransform(p, [from, from + 0.03], [18, 0])
  const scale = useTransform(p, [from, from + 0.03], [0.94, 1])
  return (
    <motion.div
      className={`absolute ${pos} w-[230px] rounded-[18px] bg-white/90 p-3 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)] backdrop-blur-md`}
      style={{ opacity, y: still ? 0 : y, scale: still ? 1 : scale }}
    >
      <div className="flex items-center gap-2">
        <span className="grid size-5 place-items-center rounded-[6px] bg-brand text-[10px] font-bold text-white">K</span>
        <span className="text-[11px] font-semibold text-ink">{who}</span>
        <span className="ml-auto text-[10px] text-ink-3">now</span>
      <