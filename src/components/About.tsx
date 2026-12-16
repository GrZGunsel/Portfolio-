import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import {
  Camera,
  Code2,
  Gamepad2,
  GraduationCap,
  Heart,
  Layers,
  MapPin,
  MousePointer2,
  RotateCcw,
  Smile,
  Stamp,
  Star,
  ThumbsUp,
} from 'lucide-react'
import { postcards } from '@/data/about-media'
import { person, teaching } from '@/data/site'
import { useMedia } from '@/lib/useMedia'
import SectionHead from './SectionHead'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

type ScrollFrom = {
  x?: number
  y?: number
  rotate?: number
  scale?: number
  opacity?: number
}

type ScrollPieceProps = {
  progress: MotionValue<number>
  range: readonly [number, number]
  from: ScrollFrom
  zIndex?: number
  className?: string
  disabled?: boolean
  children: ReactNode
}

/** Early-completing native scroll assembly on desktop; one-shot whileInView fallback on smaller viewports. */
function ScrollPiece(props: ScrollPieceProps) {
  const { className, zIndex, disabled, children } = props
  const still = useReducedMotion() ?? false

  if (still) {
    return (
      <div className={className} style={zIndex !== undefined ? { zIndex } : undefined}>
        {children}
      </div>
    )
  }

  if (disabled) {
    return (
      <motion.div
        className={className}
        style={zIndex !== undefined ? { zIndex } : undefined}
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.14 }}
        transition={{ duration: 0.48, ease: EASE_OUT }}
      >
        {children}
      </motion.div>
    )
  }

  return <AnimatedScrollPiece {...props} />
}

function AnimatedScrollPiece({ progress, range, from, className, zIndex, children }: ScrollPieceProps) {
  const x = useTransform(progress, [range[0], range[1]], [from.x ?? 0, 0], { clamp: true })
  const y = useTransform(progress, [range[0], range[1]], [from.y ?? 0, 0], { clamp: true })
  const rotate = useTransform(progress, [range[0], range[1]], [from.rotate ?? 0, 0], { clamp: true })
  const scale = useTransform(progress, [range[0], range[1]], [from.scale ?? 1, 1], { clamp: true })
  const opacity = useTransform(progress, [range[0], range[1]], [from.opacity ?? 0, 1], { clamp: true })

  return (
    <motion.div
      className={className}
      style={{ x, y, rotate, scale, opacity, ...(zIndex !== undefined ? { zIndex } : {}) }}
    >
      {children}
    </motion.div>
  )
}

/*
 * About: a whiteboard-style studio canvas.
 * 1. StudioBoard: dot-grid canvas with two labelled sections of draggable sticky notes around the portrait,
 *    a live "Kshitiz" cursor with cursor chat, washi-taped prints, and a toolbar where visitors drop stamps.
 * 2. Verified 4-column career & foundation spec strip.
 */

type StickyColor = 'yellow' | 'green' | 'blue' | 'pink' | 'violet' | 'orange'
type StampKind = 'heart' | 'like' | 'star' | 'smile'

type StudioNoteItem = {
  id: string
  icon: typeof Layers
  title: string
  meta: string
  body: string
  color: StickyColor
  tilt: number
  stamp?: StampKind
}

const CRAFT_NOTES: readonly StudioNoteItem[] = [
  {
    id: 'craft-systems',
    icon: Layers,
    title: 'Product & systems',
    meta: 'Design & lecturing',
    body: 'Clear interfaces for fintech, enterprise and everyday products.',
    color: 'blue',
    tilt: -1.2,
    stamp: 'like',
  },
  {
    id: 'craft-engineering',
    icon: Code2,
    title: 'Vibe engineering',
    meta: 'Code & craft',
    body: 'I build what I design. React interfaces, from first idea to working product.',
    color: 'green',
    tilt: 1,
    stamp: 'heart',
  },
  {
    id: 'craft-toolkit',
    icon: Code2,
    title: 'On my desk',
    meta: 'The everyday toolkit',
    body: `Figma for the ideas. ${teaching.stack.join(', ')} to bring them to life.`,
    color: 'violet',
    tilt: -0.8,
  },
] as const

const LIFE_NOTES: readonly StudioNoteItem[] = [
  {
    id: 'craft-teaching',
    icon: GraduationCap,
    title: 'Pass it on.',
    meta: 'PCPS & Techspire College',
    body: 'Taught UI/UX at PCPS and Techspire, from the first wireframe to a thoughtful interface.',
    color: 'orange',
    tilt: 1.2,
    stamp: 'star',
  },
  {
    id: 'craft-life',
    icon: Gamepad2,
    title: `Off-screen · ${person.handle}`,
    meta: 'Camera & FPS',
    body: 'A camera on the road. A few rounds of Apex, Valorant, CS or R6 back home.',
    color: 'pink',
    tilt: -1,
  },
  {
    id: 'craft-home',
    icon: MapPin,
    title: 'Home base',
    meta: person.handle,
    body: `${person.location}. Designing since 2020, with a camera never too far away.`,
    color: 'yellow',
    tilt: 0.9,
    stamp: 'smile',
  },
] as const


const CRAFT_RANGES: readonly (readonly [number, number])[] = [
  [0.2, 0.56],
  [0.3, 0.66],
  [0.4, 0.74],
]

const CRAFT_FROM: readonly ScrollFrom[] = [
  { x: -28, y: 32, rotate: -6, scale: 0.92, opacity: 0 },
  { x: 22, y: 36, rotate: 5, scale: 0.92, opacity: 0 },
  { x: -24, y: 38, rotate: -5, scale: 0.92, opacity: 0 },
]

const LIFE_RANGES: readonly (readonly [number, number])[] = [
  [0.24, 0.6],
  [0.34, 0.7],
  [0.44, 0.78],
]

const LIFE_FROM: readonly ScrollFrom[] = [
  { x: 28, y: 32, rotate: 6, scale: 0.92, opacity: 0 },
  { x: -22, y: 36, rotate: -5, scale: 0.92, opacity: 0 },
  { x: 24, y: 38, rotate: 5, scale: 0.92, opacity: 0 },
]

const STICKY_BG: Record<StickyColor, string> = {
  yellow: '#ffe8a3',
  green: '#c4ecc9',
  blue: '#c7e4fb',
  pink: '#fdd0e2',
  violet: '#e0d6fb',
  orange: '#ffd8b5',
}

const STAMPS: Record<StampKind, { icon: typeof Heart; bg: string; label: string }> = {
  heart: { icon: Heart, bg: '#f24e6a', label: 'Love' },
  like: { icon: ThumbsUp, bg: '#0d99ff', label: 'Plus one' },
  star: { icon: Star, bg: '#f5a524', label: 'Star' },
  smile: { icon: Smile, bg: '#14ae5c', label: 'Smile' },
}

const SELECTION_BLUE = '#0d99ff'
const MAX_STAMPS = 24

type PhotoItem = {
  src: string
  alt: string
  width: number
  height: number
  place?: string
}

const PHOTOS: PhotoItem[] = postcards.filter(
  (card): card is PhotoItem => Boolean(card.src && card.width && card.height),
)

export default function About() {
  const still = useReducedMotion() ?? false

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative scroll-mt-20 overflow-x-clip section-y text-ink [--edge:1.25rem] sm:[--edge:2rem]"
    >
      <div className="wrap">
        <SectionHead id="about-title" title="About me" />
      </div>

      <StudioBoard />

      <div className="wrap">
        <dl className="mt-12 grid grid-cols-2 overflow-hidden rounded-[22px] border border-black/[0.06] bg-studio/60 lg:mt-16 lg:grid-cols-4">
          {[
            { label: 'Designing since', value: '2020', detail: 'Design meets development', icon: Layers },
            { label: 'Home base', value: person.location, detail: 'Nepal · UTC+5:45', icon: MapPin },
            { label: 'Foundation', value: 'Computing', detail: 'London Metropolitan University', icon: GraduationCap },
            { label: 'Off the clock', value: person.handle, detail: 'Camera out. Game on.', icon: Gamepad2 },
          ].map(({ label, value, detail, icon: Icon }, index) => (
            <motion.div
              key={label}
              initial={still ? false : { opacity: 0, y: 16 }}
              whileInView={still ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: [0, 0.06, 0.12, 0.18][index], duration: 0.42, ease: EASE_OUT }}
              className={`min-w-0 px-5 py-5 sm:px-6 sm:py-6 ${index > 1 ? 'border-t border-black/[0.06] lg:border-t-0' : ''} ${index % 2 ? 'border-l border-black/[0.06]' : ''} ${index === 2 ? 'lg:border-l lg:border-black/[0.06]' : ''}`}
            >
              <dt className="flex items-center gap-2 text-[13px] font-medium text-ink-3"><Icon size={13} strokeWidth={1.6} aria-hidden="true" />{label}</dt>
              <dd className="mt-3 text-[clamp(1rem,1.7vw,1.375rem)] font-semibold leading-tight tracking-[-0.03em] text-ink">{value}</dd>
              <dd className="mt-1.5 text-[13px] leading-relaxed text-ink-3">{detail}</dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  )
}

type PlacedStamp = { key: number; kind: StampKind; x: number; y: number }

/** Whiteboard canvas: sections of draggable stickies that assemble smoothly on scroll, a live cursor, and a stamp toolbar. */
function StudioBoard() {
  const isDesktop = useMedia('(min-width: 64rem)')
  const still = useReducedMotion() ?? false
  const canvasRef = useRef<HTMLDivElement>(null)
  const zoomRef = useRef<HTMLSpanElement>(null)
  const stampKey = useRef(0)
  const [offsets, setOffsets] = useState<Record<string, { x: number; y: number }>>({})
  const [zOrder, setZOrder] = useState<string[]>([])
  const [tool, setTool] = useState<'select' | 'stamp'>('select')
  const [stampKind, setStampKind] = useState<StampKind>('heart')
  const [stamps, setStamps] = useState<PlacedStamp[]>([])

  const stamping = isDesktop && tool === 'stamp'
  const boardRef = useRef<HTMLDivElement>(null)
  const boardVisible = useInView(boardRef)

  // Early-completing scroll choreography: assembles as the board enters view and locks at 1 while centered for dragging
  const { scrollYProgress: rawAssemble } = useScroll({
    target: boardRef,
    offset: ['start 92%', 'start 26%'],
  })
  const assemble = useSpring(rawAssemble, {
    stiffness: 130,
    damping: 26,
    mass: 0.4,
  })

  const frameScale = useTransform(assemble, [0, 0.34], [0.95, 1], { clamp: true })
  const frameY = useTransform(assemble, [0, 0.34], [28, 0], { clamp: true })
  const frameOpacity = useTransform(assemble, [0, 0.34], [0.7, 1], { clamp: true })

  const chromeY = useTransform(assemble, [0.04, 0.34], [-12, 0], { clamp: true })
  const chromeOpacity = useTransform(assemble, [0.04, 0.34], [0, 1], { clamp: true })

  const arrowCurveLength = useTransform(assemble, [0.44, 0.78], [0, 1], { clamp: true })
  const arrowHeadLength = useTransform(assemble, [0.72, 0.88], [0, 1], { clamp: true })

  useMotionValueEvent(assemble, 'change', (v) => {
    if (still || !isDesktop || !zoomRef.current) return
    const t = Math.min(1, Math.max(0, v / 0.85))
    const pct = Math.round(78 + t * 22)
    const label = `${pct}%`
    if (zoomRef.current.textContent !== label) zoomRef.current.textContent = label
  })

  const hasChanges = stamps.length > 0 || Object.values(offsets).some(pos => pos.x !== 0 || pos.y !== 0)

  useEffect(() => {
    if (!stamping) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTool('select')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stamping])

  const bringToFront = useCallback((id: string) => {
    setZOrder(prev => (prev[prev.length - 1] === id ? prev : [...prev.filter(item => item !== id), id]))
  }, [])

  const moveNote = useCallback((id: string, x: number, y: number) => {
    const clampedX = Math.max(-220, Math.min(220, x))
    const clampedY = Math.max(-140, Math.min(140, y))
    setOffsets(prev => ({ ...prev, [id]: { x: clampedX, y: clampedY } }))
  }, [])

  const resetBoard = useCallback(() => {
    setOffsets({})
    setZOrder([])
    setStamps([])
    setTool('select')
  }, [])

  function dropStamp(e: React.MouseEvent<HTMLDivElement>) {
    if (!stamping || !canvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    stampKey.current += 1
    const next = { key: stampKey.current, kind: stampKind, x, y }
    setStamps(prev => [...prev, next].slice(-MAX_STAMPS))
  }

  const noteProps = (id: string) => ({
    id,
    isDesktop,
    draggable: isDesktop && tool === 'select',
    offset: offsets[id] ?? { x: 0, y: 0 },
    zIndex: 10 + Math.max(0, zOrder.indexOf(id) + 1),
    onFocusMove: bringToFront,
    onMove: moveNote,
  })

  const renderNote = (
    note: StudioNoteItem,
    range: readonly [number, number],
    from: ScrollFrom,
  ) => {
    const Icon = note.icon
    const props = noteProps(note.id)
    return (
      <ScrollPiece
        key={note.id}
        progress={assemble}
        range={range}
        from={from}
        zIndex={props.zIndex}
        disabled={!isDesktop}
        className="hover:z-30 focus-within:z-30"
      >
        <StickyNote {...props} label={`${note.title}: ${note.body}`}
          color={note.color} tilt={note.tilt} stamp={note.stamp} meta={note.meta}>
          <div className="flex items-center gap-2">
            <Icon size={15} strokeWidth={1.75} className="shrink-0 text-ink/70" aria-hidden="true" />
            <h3 className="text-[14px] font-semibold tracking-[-0.02em] text-ink">{note.title}</h3>
          </div>
          <p className="mt-2 text-[13px] leading-[1.55] text-ink/80">{note.body}</p>
        </StickyNote>
      </ScrollPiece>
    )
  }

  return (
    <div ref={boardRef} className="mx-4 mt-10 sm:mx-8 lg:mx-auto lg:mt-12 lg:max-w-[1440px]">
      <motion.div
        style={still ? undefined : { scale: frameScale, y: frameY, opacity: frameOpacity }}
        className="isolate overflow-hidden rounded-[24px] border border-black/[0.07] bg-[#f5f5f4] shadow-[0_24px_60px_-40px_rgb(0_0_0/0.35)]"
      >
        {/* Canvas chrome */}
        <motion.div
          style={still ? undefined : { y: chromeY, opacity: chromeOpacity }}
          className="flex items-center justify-between gap-4 px-4 pt-4 sm:px-5 sm:pt-5"
        >
          <div className="flex items-center gap-3 rounded-[12px] bg-white px-3 py-2 shadow-[0_1px_3px_rgb(0_0_0/0.08),0_0_0_1px_rgb(0_0_0/0.04)]">
            <span aria-hidden="true" className="grid size-7 place-items-center rounded-[8px] bg-[#9747ff] text-white">
              <Layers size={15} strokeWidth={2} />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[13px] font-semibold text-ink">The studio board</span>
              <span className="text-[11px] text-ink/55">Work, life &amp; little things</span>
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-[12px] bg-white px-2.5 py-1.5 shadow-[0_1px_3px_rgb(0_0_0/0.08),0_0_0_1px_rgb(0_0_0/0.04)]">
            <span className="flex -space-x-2" aria-hidden="true">
              <img src="/assets/nav-clay-avatar.jpg" alt="" width={28} height={28} className="size-7 rounded-full object-cover ring-2 ring-[#9747ff]" />
              <span className="grid size-7 place-items-center rounded-full bg-[#14ae5c] text-[11px] font-semibold text-white ring-2 ring-white">You</span>
            </span>
            <span ref={zoomRef} className="hidden pl-1 text-[12px] font-medium text-ink/55 tabular-nums sm:inline">100%</span>
          </div>
        </motion.div>

        {/* Canvas */}
        <div
          ref={canvasRef}
          onClick={dropStamp}
          className="relative bg-[radial-gradient(#c9c9c6_1px,transparent_1px)] bg-size-[22px_22px] bg-position-[11px_11px] px-6 pt-8 pb-12 sm:px-8 sm:pt-10 lg:px-10 lg:pt-8 lg:pb-24"
          style={{ cursor: stamping ? 'copy' : undefined }}
        >
          <div className="mx-auto grid w-full max-w-[1320px] gap-12 lg:grid-cols-[240px_minmax(0,1fr)_240px] lg:items-center lg:gap-8 xl:grid-cols-[minmax(0,1fr)_360px_minmax(0,1fr)] xl:gap-10">
            <ScrollPiece
              progress={assemble}
              range={[0.12, 0.44]}
              from={{ x: -44, y: 22, scale: 0.96, opacity: 0.35 }}
              disabled={!isDesktop}
              className="order-2 lg:order-1"
            >
              <BoardSection label="Craft" color="#9747ff">
                <div className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-2 xl:items-start xl:[&>*:nth-child(2)]:mt-10 xl:[&>*:nth-child(3)]:-mt-6">
                  {CRAFT_NOTES.map((note, idx) =>
                    renderNote(note, CRAFT_RANGES[idx], CRAFT_FROM[idx]),
                  )}
                </div>
              </BoardSection>
            </ScrollPiece>

            {/* Centre: portrait, intro, prints */}
            <div id="photography" tabIndex={-1} aria-label="Photography and life outside work" className="order-1 flex scroll-mt-24 flex-col items-center text-center outline-none lg:order-2">
              <div className="relative w-full max-w-[230px]">
                <ScrollPiece
                  progress={assemble}
                  range={[0.06, 0.44]}
                  from={{ y: 56, rotate: -5, scale: 0.92, opacity: 0 }}
                >
                  <div className="relative rotate-[-1deg] rounded-[4px] bg-white p-2.5 pb-6 shadow-[0_1px_3px_rgb(0_0_0/0.1),0_14px_32px_-16px_rgb(0_0_0/0.3)]">
                    <WashiTape className="-top-3 left-1/2 w-20 -translate-x-1/2 rotate-[-4deg]" />
                    <img
                      src="/assets/about/lobby-portrait.jpg"
                      width={900}
                      height={1200}
                      loading="lazy"
                      decoding="async"
                      alt="Kshitiz in a black suit"
                      className="aspect-[4/5] w-full rounded-[2px] bg-studio object-cover object-[50%_35%]"
                    />
                  </div>
                </ScrollPiece>
                {/* Prints tucked beside the portrait */}
                {[PHOTOS[1], PHOTOS[3]].filter(Boolean).map((photo, idx) => (
                  <ScrollPiece
                    key={photo.src}
                    progress={assemble}
                    range={idx ? [0.28, 0.68] : [0.22, 0.62]}
                    from={{ x: idx ? -86 : 86, y: 16, rotate: idx ? -8 : 8, scale: 0.92, opacity: 0 }}
                    className={`absolute bottom-[-18px] z-[1] hidden w-[112px] sm:block ${idx ? '-right-[84px]' : '-left-[84px]'}`}
                  >
                    <figure className={`relative rounded-[3px] bg-white p-1.5 pb-2 shadow-[0_1px_3px_rgb(0_0_0/0.12),0_14px_30px_-16px_rgb(0_0_0/0.35)] ${idx ? 'rotate-[6deg]' : 'rotate-[-7deg]'}`}>
                      <WashiTape className={`-top-2 w-12 ${idx ? 'right-3 rotate-[10deg]' : 'left-3 rotate-[-10deg]'}`} tone={idx ? 'pink' : 'blue'} />
                      <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" className="aspect-[4/5] w-full rounded-[2px] object-cover" />
                      <figcaption className="mt-1.5 flex items-center gap-1 px-0.5 text-[9px] font-medium text-ink-2"><Camera size={11} strokeWidth={1.75} aria-hidden="true" />{idx ? 'The little things.' : 'Off-screen.'}</figcaption>
                    </figure>
                  </ScrollPiece>
                ))}
                {/* Connector annotation */}
                <ScrollPiece
                  progress={assemble}
                  range={[0.38, 0.66]}
                  from={{ y: -8, rotate: -6, opacity: 0 }}
                  className="pointer-events-none absolute -top-2 -right-[118px] hidden w-28 xl:block"
                >
                  <div aria-hidden="true">
                    <span className="block rotate-[4deg] pl-6 text-left text-[12px] font-semibold text-[#9747ff]">that’s me</span>
                    <svg viewBox="0 0 120 70" className="mt-0.5 h-12 w-20" fill="none" stroke="#9747ff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <motion.path d="M100 6 C 92 44, 54 62, 12 54" style={still ? undefined : { pathLength: arrowCurveLength }} />
                      <motion.path d="M22 46 L 12 54 L 23 62" style={still ? undefined : { pathLength: arrowHeadLength }} />
                    </svg>
                  </div>
                </ScrollPiece>
              </div>

              <ScrollPiece progress={assemble} range={[0.18, 0.5]} from={{ y: 24, scale: 0.96, opacity: 0 }}>
                <h3 className="mt-9 text-[clamp(1.625rem,2.4vw,2.25rem)] leading-tight font-semibold tracking-[-0.04em]">
                  I’m Kshitiz.
                </h3>
              </ScrollPiece>
              <ScrollPiece progress={assemble} range={[0.24, 0.56]} from={{ y: 20, opacity: 0 }}>
                <p className="mt-2.5 max-w-[36ch] text-[15px] leading-[1.65] text-pretty text-ink-2">
                  I design, build and teach product UI. Based in {person.location}. Usually carrying a camera.
                </p>
              </ScrollPiece>

              <ScrollPiece progress={assemble} range={[0.32, 0.64]} from={{ y: 16, scale: 0.95, opacity: 0 }}>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {([[Layers, 'Designer', '#9747ff'], [Code2, 'Builder', '#14ae5c'], [GraduationCap, 'Lecturer', '#f5a524']] as const).map(([Icon, label, dot]) => (
                    <span key={label} className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[12px] font-medium text-ink-2 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_0_0_1px_rgb(0_0_0/0.06)]">
                      <span className="size-2 rounded-full" style={{ background: dot }} aria-hidden="true" />
                      <Icon size={15} strokeWidth={1.75} aria-hidden="true" />{label}
                    </span>
                  ))}
                </div>
              </ScrollPiece>

              {/* Phones: the prints beside the portrait don't fit, so they sit here as a pair. */}
              <div className="mt-7 grid w-full max-w-[300px] grid-cols-2 gap-4 sm:hidden">
                {[PHOTOS[1], PHOTOS[3]].filter(Boolean).map((photo, idx) => (
                  <figure key={photo.src} className={`relative rounded-[3px] bg-white p-1.5 pb-2 shadow-[0_1px_3px_rgb(0_0_0/0.12),0_14px_30px_-16px_rgb(0_0_0/0.35)] ${idx ? 'rotate-[3deg]' : 'rotate-[-3deg]'}`}>
                    <WashiTape className={`-top-2 w-12 ${idx ? 'right-3 rotate-[10deg]' : 'left-3 rotate-[-10deg]'}`} tone={idx ? 'pink' : 'blue'} />
                    <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" className="aspect-[4/5] w-full rounded-[2px] object-cover" />
                    <figcaption className="mt-1.5 flex items-center gap-1 px-0.5 text-[11px] font-medium text-ink-2"><Camera size={12} strokeWidth={1.75} aria-hidden="true" />{idx ? 'The little things.' : 'Off-screen.'}</figcaption>
                  </figure>
                ))}
              </div>
            </div>

            <ScrollPiece
              progress={assemble}
              range={[0.12, 0.44]}
              from={{ x: 44, y: 22, scale: 0.96, opacity: 0.35 }}
              disabled={!isDesktop}
              className="order-3"
            >
              <BoardSection label="Beyond the screen" color="#14ae5c">
                <div className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-2 xl:items-start xl:[&>*:nth-child(2)]:mt-10 xl:[&>*:nth-child(3)]:-mt-6">
                  {LIFE_NOTES.map((note, idx) =>
                    renderNote(note, LIFE_RANGES[idx], LIFE_FROM[idx]),
                  )}
                </div>
              </BoardSection>
            </ScrollPiece>
          </div>

          {/* Collaborator cursor with cursor chat (desktop) */}
          {isDesktop && (
            <ScrollPiece
              progress={assemble}
              range={[0.5, 0.84]}
              from={{ x: -60, y: -30, scale: 0.92, opacity: 0 }}
              className="pointer-events-none absolute top-[14%] left-[30%] z-50"
            >
              <div aria-hidden="true" className={still ? '' : 'board-cursor'} style={{ animationPlayState: boardVisible ? 'running' : 'paused' }}>
                <svg width="20" height="22" viewBox="0 0 20 22" className="drop-shadow-[0_1px_2px_rgb(0_0_0/0.25)]">
                  <path d="M2 1.5 L18 11 L10.5 12.6 L7 20 Z" fill="#9747ff" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
                </svg>
                <span className="ml-4 -mt-1 block w-max rounded-[4px_12px_12px_12px] bg-[#9747ff] px-2.5 py-1.5 text-[12px] leading-tight font-medium text-white shadow-[0_2px_6px_rgb(0_0_0/0.15)]">
                  Kshitiz
                  <span className="block text-[12px] font-normal text-white/85">Grab a note, or drop a stamp</span>
                </span>
              </div>
            </ScrollPiece>
          )}

          {/* Visitor stamps */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[60]">
            {stamps.map(s => (
              <StampBadge key={s.key} kind={s.kind} still={still} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: s.x, top: s.y }} />
            ))}
          </div>

          {/* Toolbar (desktop) */}
          {isDesktop && (
            <div className="absolute bottom-6 left-1/2 z-[70] -translate-x-1/2">
              <ScrollPiece
                progress={assemble}
                range={[0.56, 0.9]}
                from={{ y: 32, scale: 0.94, opacity: 0 }}
              >
                <div
                  role="toolbar"
                  aria-label="Board tools"
                  onClick={e => e.stopPropagation()}
                  className="flex items-center gap-1 rounded-[14px] bg-white p-1.5 shadow-[0_2px_8px_rgb(0_0_0/0.1),0_0_0_1px_rgb(0_0_0/0.05)]"
                >
                  <ToolButton label="Move notes" active={tool === 'select'} onClick={() => setTool('select')}>
                    <MousePointer2 size={18} strokeWidth={1.75} />
                  </ToolButton>
                  <ToolButton label="Stamp" active={tool === 'stamp'} onClick={() => setTool('stamp')}>
                    <Stamp size={18} strokeWidth={1.75} />
                  </ToolButton>
                  {tool === 'stamp' && (
                    <>
                      <span className="mx-1 h-6 w-px bg-black/10" aria-hidden="true" />
                      {(Object.keys(STAMPS) as StampKind[]).map(kind => (
                        <button
                          key={kind}
                          type="button"
                          aria-label={`${STAMPS[kind].label} stamp`}
                          aria-pressed={stampKind === kind}
                          onClick={() => setStampKind(kind)}
                          className={`grid size-11 place-items-center rounded-[10px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus ${stampKind === kind ? 'bg-black/[0.06]' : 'hover:bg-black/[0.04]'}`}
                        >
                          <StampBadge kind={kind} still size="sm" />
                        </button>
                      ))}
                    </>
                  )}
                  <span className="mx-1 h-6 w-px bg-black/10" aria-hidden="true" />
                  <span className="px-2 text-[12px] font-medium text-ink/55">
                    {tool === 'stamp' ? 'Click anywhere to stamp · Esc to stop' : 'Drag notes, or focus one and use arrow keys'}
                  </span>
                  {hasChanges && (
                    <ToolButton label="Reset board" onClick={resetBoard}>
                      <RotateCcw size={16} strokeWidth={1.75} />
                    </ToolButton>
                  )}
                </div>
              </ScrollPiece>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

function ToolButton({ label, active, onClick, children }: { label: string; active?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={onClick}
      className={`grid size-11 place-items-center rounded-[10px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus ${
        active ? 'bg-[#0d99ff] text-white' : 'text-ink/75 hover:bg-black/[0.05]'
      }`}
    >
      {children}
    </button>
  )
}

/** Labelled section frame, like a whiteboard section. */
function BoardSection({ label, color, className = '', children }: { label: string; color: string; className?: string; children: ReactNode }) {
  return (
    <div className={`relative rounded-[16px] border border-black/[0.08] bg-white/55 p-4 pt-11 backdrop-blur-[1px] ${className}`}>
      <span
        className="absolute top-3 left-3 rounded-[6px] px-2.5 py-1 text-[12px] font-semibold text-white"
        style={{ background: color }}
      >
        {label}
      </span>
      {children}
    </div>
  )
}

function WashiTape({ className = '', tone = 'sand' }: { className?: string; tone?: 'sand' | 'pink' | 'blue' }) {
  const stripes = {
    sand: 'repeating-linear-gradient(-45deg,#f3dfa8cc 0 6px,#fbefc9cc 6px 12px)',
    pink: 'repeating-linear-gradient(-45deg,#f7b6cfcc 0 6px,#fde0ebcc 6px 12px)',
    blue: 'repeating-linear-gradient(-45deg,#a9d5f7cc 0 6px,#dbeefccc 6px 12px)',
  }[tone]
  return (
    <span
      aria-hidden="true"
      className={`absolute z-10 h-6 shadow-[0_1px_2px_rgb(0_0_0/0.08)] [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)] ${className}`}
      style={{ background: stripes }}
    />
  )
}

function StampBadge({
  kind,
  still,
  size = 'md',
  className = '',
  style,
}: {
  kind: StampKind
  still: boolean
  size?: 'sm' | 'md'
  className?: string
  style?: React.CSSProperties
}) {
  const { icon: Icon, bg } = STAMPS[kind]
  const dim = size === 'sm' ? 'size-7' : 'size-9'
  return (
    <span className={`${className}`} style={style}>
      <span
        className={`grid ${dim} place-items-center rounded-full text-white shadow-[0_2px_6px_rgb(0_0_0/0.2)] ring-2 ring-white ${still ? '' : 'stamp-pop'}`}
        style={{ background: bg }}
      >
        <Icon size={size === 'sm' ? 14 : 18} strokeWidth={2.25} fill={kind === 'heart' || kind === 'star' ? 'currentColor' : 'none'} />
      </span>
    </span>
  )
}

/** Flat sticky note with selection handles, author footer, optional stamp, drag and arrow-key moves. */
function StickyNote({
  id,
  label,
  color,
  tilt,
  stamp,
  meta,
  isDesktop,
  draggable,
  offset,
  zIndex,
  onFocusMove,
  onMove,
  children,
}: {
  id: string
  label: string
  color: StickyColor
  tilt: number
  stamp?: StampKind
  meta?: string
  isDesktop: boolean
  draggable: boolean
  offset: { x: number; y: number }
  zIndex: number
  onFocusMove: (id: string) => void
  onMove: (id: string, x: number, y: number) => void
  children: ReactNode
}) {
  const still = useReducedMotion() ?? false
  const [dragging, setDragging] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const dragOrigin = useRef<{ clientX: number; clientY: number; x: number; y: number } | null>(null)

  const selected = (draggable && (hovered || dragging)) || (isDesktop && focused)
  const effectiveTilt = still || !isDesktop || selected ? 0 : tilt
  const scale = dragging && !still ? 1.03 : 1

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggable || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragOrigin.current = { clientX: e.clientX, clientY: e.clientY, x: offset.x, y: offset.y }
    setDragging(true)
    onFocusMove(id)
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || !dragOrigin.current) return
    const dx = e.clientX - dragOrigin.current.clientX
    const dy = e.clientY - dragOrigin.current.clientY
    onMove(id, dragOrigin.current.x + dx, dragOrigin.current.y + dy)
  }

  function finishDrag(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    dragOrigin.current = null
    setDragging(false)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (!isDesktop) return
    const step = e.shiftKey ? 48 : 16
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const move = moves[e.key]
    if (move) {
      e.preventDefault()
      onFocusMove(id)
      onMove(id, offset.x + move[0], offset.y + move[1])
    } else if (e.key === '0' || e.key === 'Backspace') {
      e.preventDefault()
      onMove(id, 0, 0)
    }
  }

  return (
    <div
      data-paper-note=""
      role={isDesktop ? 'group' : undefined}
      aria-roledescription={isDesktop ? 'movable note' : undefined}
      tabIndex={isDesktop ? 0 : undefined}
      aria-label={isDesktop ? `${label}. Drag or use arrow keys to move; press 0 to reset.` : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onPointerEnter={e => {
        if (e.pointerType === 'mouse') setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onKeyDown={onKeyDown}
      style={{
        background: STICKY_BG[color],
        zIndex: dragging ? 40 : selected ? 30 : zIndex,
        transform: isDesktop
          ? `translate3d(${offset.x}px, ${offset.y}px, 0) rotate(${effectiveTilt}deg) scale(${scale})`
          : undefined,
        boxShadow: dragging
          ? '0 2px 4px rgb(0 0 0 / 0.08), 0 22px 40px -16px rgb(0 0 0 / 0.35)'
          : '0 1px 2px rgb(0 0 0 / 0.08), 0 8px 18px -10px rgb(0 0 0 / 0.25)',
        transition: dragging || still
          ? 'none'
          : 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 220ms cubic-bezier(0.23, 1, 0.32, 1)',
      }}
      className={`relative rounded-[4px] p-4 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus ${
        draggable ? (dragging ? 'cursor-grabbing select-none' : 'cursor-grab select-none') : ''
      }`}
    >
      {children}

      <div className="mt-3 flex items-center gap-1.5">
        <img src="/assets/nav-clay-avatar.jpg" alt="" width={16} height={16} className="size-4 rounded-full object-cover" aria-hidden="true" />
        <span className="truncate text-[11px] font-medium text-ink/55">Kshitiz{meta ? ` · ${meta}` : ''}</span>
      </div>

      {stamp && (
        <StampBadge kind={stamp} still className="pointer-events-none absolute -top-3 -right-3 rotate-[8deg]" />
      )}

      {/* Selection outline + handles */}
      {selected && (
        <span aria-hidden="true" className="pointer-events-none absolute -inset-[5px] rounded-[2px] border-[1.5px]" style={{ borderColor: SELECTION_BLUE }}>
          {['-top-[4px] -left-[4px]', '-top-[4px] -right-[4px]', '-bottom-[4px] -left-[4px]', '-bottom-[4px] -right-[4px]'].map(pos => (
            <span key={pos} className={`absolute size-[7px] border-[1.5px] bg-white ${pos}`} style={{ borderColor: SELECTION_BLUE }} />
          ))}
        </span>
      )}
    </div>
  )
}
