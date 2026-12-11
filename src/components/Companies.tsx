import { useRef, useState, type CSSProperties } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { Code2, Ear, GraduationCap, Pause, PenTool, Play, type LucideIcon } from 'lucide-react'
import AnimatedTitle from './AnimatedTitle'

// Real names only, from the site.ts timeline; add the rest when Kshitiz sends his full list (no placeholders on screen).
// Logos: drop SVG/PNG files in public/assets/logos/ and set `logo`; until then each pill shows initials.
type Brand = { name: string; logo?: string }
const brands: Brand[] = [
  { name: 'Code Himalaya' }, { name: 'M3TACARD' }, { name: 'Dry Ice Solution' }, { name: 'PCPS College' }, { name: 'Techspire College' },
]
const rows = [brands.filter((_, i) => i % 2 === 0), brands.filter((_, i) => i % 2 === 1)]

function BrandPill({ name, logo }: Brand) {
  const initials = name.split(' ').map(word => word[0]).join('').slice(0, 2)
  return (
    <span role="listitem" className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-hairline bg-white py-1.5 pr-5 pl-1.5 text-[15px] font-semibold tracking-[-0.01em] whitespace-nowrap text-ink sm:text-base">
      {logo ? (
        <img src={logo} alt="" width={32} height={32} className="size-8 rounded-full object-contain" />
      ) : (
        <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-studio text-xs font-bold text-ink-3">{initials}</span>
      )}
      {name}
    </span>
  )
}

// PLACEHOLDER mark: a neutral shape plus the name, one grey, so the row can be judged before real logos arrive.
const shapes = [
  <circle key="c" cx="12" cy="12" r="9" />,
  <rect key="s" x="3.5" y="3.5" width="17" height="17" rx="5" />,
  <path key="t" d="M12 3 21 20H3z" />,
  <path key="d" d="M12 2.5 21.5 12 12 21.5 2.5 12z" />,
  <path key="h" d="M3 14a9 9 0 0 1 18 0z" />,
  <g key="o"><circle cx="8.5" cy="12" r="6" /><circle cx="15.5" cy="12" r="6" opacity=".55" /></g>,
]

function LogoMark({ name, logo, index }: Brand & { index: number }) {
  if (logo) {
    // Real logos render grey to sit together as one quiet row.
    return <img role="listitem" src={logo} alt={name} height={24} className="h-6 w-auto shrink-0 object-contain opacity-50 grayscale" />
  }
  return (
    <span role="listitem" className="inline-flex shrink-0 items-center gap-2 text-ink-3">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4.5 fill-current">{shapes[index % shapes.length]}</svg>
      <span className="text-[15px] font-semibold tracking-[-0.015em] whitespace-nowrap">{name}</span>
    </span>
  )
}

function Marquee({ items, reverse, still, variant }: { items: Brand[]; reverse?: boolean; still: boolean; variant: Variant }) {
  const gap = variant === 'logos' ? 'gap-12 pr-12 sm:gap-16 sm:pr-16' : 'gap-3 pr-3'
  const render = (b: Brand, i: number) =>
    variant === 'logos' ? <LogoMark key={b.name} {...b} index={i} /> : <BrandPill key={b.name} {...b} />
  const [paused, setPaused] = useState(false)
  if (still) {
    return <div className={`flex flex-wrap items-center ${variant === 'logos' ? 'gap-x-10 gap-y-5' : 'gap-3'}`}>{items.map(render)}</div>
  }
  return (
    // Contained to the content width, not full-bleed (Kshitiz 2026-12-10).
    // WCAG 2.2.2: moving content gets a pause control that works for touch and keyboard, not only mouse hover.
    <div className="relative pr-12">
      <div className="marquee overflow-hidden [mask-image:linear-gradient(to_right,#000_88%,transparent)]" data-paused={paused || undefined}>
        {/* The list twice: the track slides by exactly one copy, so the loop has no seam. The copy is hidden from screen readers. */}
        <div className={`marquee-track flex w-max items-center ${gap}`} data-reverse={reverse || undefined} style={{ '--marquee-dur': `${items.length * (variant === 'logos' ? 4 : 5)}s` } as CSSProperties}>
          {items.map(render)}
          <div aria-hidden="true" className={`flex items-center ${gap.replace(/\S*pr-\S+/g, '')}`}>{items.map(render)}</div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused(v => !v)}
        aria-label={paused ? 'Play company logos' : 'Pause company logos'}
        aria-pressed={paused}
        className="press absolute top-1/2 right-0 grid size-11 -translate-y-1/2 place-items-center rounded-full text-ink-3 hover:text-brand"
      >
        {paused ? <Play size={14} strokeWidth={1.75} aria-hidden="true" /> : <Pause size={14} strokeWidth={1.75} aria-hidden="true" />}
      </button>
    </div>
  )
}

/** 'logos': one row of grey logos (default, Kshitiz 2026-12-10). 'pills': two opposing rows of logo-and-name pills. */
type Variant = 'logos' | 'pills'

type Token = { text: string; pill?: string; icon?: LucideIcon; tint?: string }

const statement: Token[] = [
  { text: 'I' }, { text: 'listen', pill: 'bg-brand text-white', icon: Ear, tint: 'var(--brand)' }, { text: 'to' }, { text: 'users' }, { text: 'and' }, { text: 'teams,' },
  { text: 'design', pill: 'bg-pill-pink text-white', icon: PenTool, tint: 'var(--pill-pink)' }, { text: 'the' }, { text: 'system,' },
  { text: 'build', pill: 'bg-pill-lime text-ink', icon: Code2, tint: 'var(--pill-lime-ink)' }, { text: 'it' }, { text: 'in' }, { text: 'code,' },
  { text: 'and' }, { text: 'teach', pill: 'border-2 border-ink text-ink', icon: GraduationCap, tint: 'var(--ink)' }, { text: 'it' }, { text: 'to' }, { text: 'the' }, { text: 'next' }, { text: 'designers.' },
]

function ClayIcon({ icon: Icon, tint, progress, pass, from, dir, still, active }: {
  icon: LucideIcon; tint: string; progress: MotionValue<number>; pass: MotionValue<number>; from: number; dir: 1 | -1; still: boolean; active: boolean
}) {
  const rotate = useTransform(progress, [from, from + 0.06], [-30 * dir, 0], { clamp: true })
  const scale = useTransform(progress, [from, from + 0.04, from + 0.06], [0.5, 1.12, 1], { clamp: true })
  const turn = useTransform(pass, [0, 1], [-28 * dir, 28 * dir])
  const tilt = useTransform(pass, [0, 1], [-10 * dir, 10 * dir])
  const float = useTransform(pass, [0, 0.5, 1], [9, 0, -9])

  return (
    <motion.span aria-hidden="true" className="mr-[0.22em] inline-grid align-[-0.14em]" style={still ? undefined : { rotate, scale }}>
      <motion.span className="inline-grid" style={still ? undefined : { rotateY: turn, rotate: tilt, y: float, transformPerspective: 220 }}>
        <span className="clay-icon-idle inline-grid" style={{ animationPlayState: active && !still ? 'running' : 'paused', animationDelay: `${-from * 8}s`, animationDirection: dir === 1 ? 'normal' : 'reverse' }}>
        <motion.span
          variants={{ wobble: { rotate: [0, -14, 11, -6, 0], scale: [1, 1.14, 1], transition: { duration: 0.55, ease: 'easeOut' } } }}
          className="grid size-[0.95em] place-items-center rounded-[0.3em] bg-[radial-gradient(circle_at_32%_28%,#fff,#eeeef2_70%)] shadow-[inset_-0.05em_-0.07em_0.1em_rgba(0,0,0,0.16),inset_0.05em_0.06em_0.08em_rgba(255,255,255,0.9),0_0.06em_0.14em_rgba(0,0,0,0.22)]"
        >
          <Icon className="size-[0.6em]" strokeWidth={1.75} style={{ color: tint }} />
        </motion.span>
        </span>
      </motion.span>
    </motion.span>
  )
}

function Word({ token, index, progress, pass, still, active }: {
  token: Token; index: number; progress: MotionValue<number>; pass: MotionValue<number>; still: boolean; active: boolean
}) {
  const step = 0.8 / statement.length
  const start = index * step
  const end = start + step * 1.5
  const opacity = useTransform(progress, [start, end], [0, 1])
  const scale = useTransform(progress, [start, end], [0.88, 1])

  if (!token.pill) return <motion.span className="text-ink-3" style={still ? undefined : { opacity }}>{token.text}</motion.span>
  return (
    <motion.span
      whileHover={still ? undefined : 'wobble'}
      whileTap={still ? undefined : 'wobble'}
      className={`mx-0.5 inline-block rounded-full pr-[0.4em] pb-[0.08em] pl-[0.2em] ${token.pill}`}
      style={still ? undefined : { opacity, scale }}
    >
      {token.icon && token.tint && (
        <ClayIcon icon={token.icon} tint={token.tint} progress={progress} pass={pass} from={end - step * 0.5} dir={statement.filter(item => item.icon).indexOf(token) % 2 ? -1 : 1} still={still} active={active} />
      )}
      {token.text}
    </motion.span>
  )
}

const statementText = 'mx-auto max-w-5xl text-[clamp(1.75rem,3.7vw,2.875rem)] leading-[1.35] font-semibold tracking-[-0.03em] text-balance'

export default function Companies({ variant = 'logos' }: { variant?: Variant }) {
  const still = useReducedMotion() ?? false
  // Restored statement (Kshitiz 2026-12-11, "bring previous"): solid pills, clay icons, words ink in as it scrolls up.
  const line = useRef<HTMLParagraphElement>(null)
  const statementSection = useRef<HTMLElement>(null)
  const iconsActive = useInView(statementSection, { amount: 0.15 })
  const { scrollYProgress: raw } = useScroll({ target: line, offset: ['start end', 'start 0.25'] })
  // A plain JS copy: Framer otherwise hands opacity to a native scroll timeline, which misreads it.
  const scrollYProgress = useTransform(raw, v => v)
  const { scrollYProgress: passRaw } = useScroll({ target: line, offset: ['start end', 'end start'] })
  const pass = useTransform(passRaw, v => v)
  const words = statement.map((token, index) => (
    <span key={index}>
      <Word token={token} index={index} progress={scrollYProgress} pass={pass} still={still} active={iconsActive} />
      {index < statement.length - 1 && ' '}
    </span>
  ))

  return (
    <>
    <section aria-labelledby="companies-title" className="section-y bg-canvas text-ink">
      <div className="wrap">
        <AnimatedTitle id="companies-title" className="type-meta" title="Teams I've designed, built and taught with" />

        <div role="list" aria-label="Companies" className={variant === 'logos' ? 'mt-5' : 'mt-6 flex flex-col gap-3'}>
          {variant === 'logos' ? (
            <Marquee items={brands} still={still} variant="logos" />
          ) : (
            <>
              <Marquee items={rows[0]} still={still} variant="pills" />
              <Marquee items={rows[1]} reverse still={still} variant="pills" />
            </>
          )}
        </div>
      </div>
    </section>
    <section ref={statementSection} aria-label="What I do" className="section-y bg-canvas text-center text-ink">
      <div className="wrap">
        <p ref={line} className={statementText}>{words}</p>
      </div>
    </section>
    </>
  )
}
