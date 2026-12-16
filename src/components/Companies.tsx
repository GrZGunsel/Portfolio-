import { scrollReveal } from '@/lib/scrollReveal'
import { useRef, useState, type CSSProperties } from 'react'
import { motion, useInView, useReducedMotion, useScroll, type MotionValue } from 'framer-motion'
import { Code2, Ear, GraduationCap, Pause, PenTool, Play, type LucideIcon } from 'lucide-react'
import { useScrub } from '@/lib/useScrub'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

// Official brand assets are stored locally; names remain visible if an asset is unavailable.
type Brand = { name: string; logo?: string }
const brands: Brand[] = [
  { name: 'Code Himalaya', logo: '/assets/logos/code-himalaya-horizontal.png' }, { name: 'M3TACARD' },
  { name: 'Dry Ice Solution', logo: '/assets/logos/dryice.png' }, { name: 'PCPS College', logo: '/assets/logos/pcps.png' },
  { name: 'Techspire College', logo: '/assets/logos/techspire.webp' },
]
const rows = [brands.filter((_, i) => i % 2 === 0), brands.filter((_, i) => i % 2 === 1)]

function BrandPill({ name, logo }: Brand) {
  const initials = name.split(' ').map(word => word[0]).join('').slice(0, 2)
  return (
    <span className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-hairline bg-white py-1.5 pr-5 pl-1.5 text-[15px] font-semibold tracking-[-0.01em] whitespace-nowrap text-ink sm:text-base">
      {logo ? (
        <img src={logo} alt="" width={32} height={32} loading="lazy" decoding="async" className="size-8 rounded-full object-contain" />
      ) : (
        <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-studio text-[13px] font-bold text-ink-3">{initials}</span>
      )}
      {name}
    </span>
  )
}

function LogoMark({ name, logo }: Brand) {
  const [failed, setFailed] = useState(false)
  if (logo && !failed) {
    return <img src={logo} alt={name} width={160} height={40} loading="lazy" decoding="async" onError={() => setFailed(true)} className="h-10 w-40 shrink-0 object-contain opacity-60 grayscale" />
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-2 text-ink-3">
      <span className="text-[15px] font-semibold tracking-[-0.015em] whitespace-nowrap">{name}</span>
    </span>
  )
}

function Marquee({ items, reverse, still, variant }: { items: Brand[]; reverse?: boolean; still: boolean; variant: Variant }) {
  const gap = variant === 'logos' ? 'gap-12 pr-12 sm:gap-16 sm:pr-16' : 'gap-3 pr-3'
  const render = (b: Brand) => <li key={b.name} className="shrink-0">{variant === 'logos' ? <LogoMark {...b} /> : <BrandPill {...b} />}</li>
  const [paused, setPaused] = useState(false)
  const marquee = useRef<HTMLDivElement>(null)
  const visible = useInView(marquee)
  if (still) {
    return <ul aria-label="Companies" className={`flex flex-wrap items-center ${variant === 'logos' ? 'gap-x-10 gap-y-5' : 'gap-3'}`}>{items.map(render)}</ul>
  }
  return (
    // Contained to the content width, not full-bleed (Kshitiz 2026-12-10).
    // WCAG 2.2.2: moving content gets a pause control that works for touch and keyboard, not only mouse hover.
    <div className="relative pr-12">
      <div ref={marquee} className="marquee overflow-hidden [mask-image:linear-gradient(to_right,#000_88%,transparent)]" data-paused={paused || !visible || undefined}>
        {/* The list twice: the track slides by exactly one copy, so the loop has no seam. The copy is hidden from screen readers. */}
        <div className="marquee-track flex w-max items-center" data-reverse={reverse || undefined} style={{ '--marquee-dur': `${items.length * (variant === 'logos' ? 4 : 5)}s` } as CSSProperties}>
          <ul aria-label="Companies" className={`flex items-center ${gap}`}>{items.map(render)}</ul>
          <ul aria-hidden="true" className={`flex items-center ${gap}`}>{items.map(render)}</ul>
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
  { text: 'I' }, { text: 'listen', pill: 'bg-brand text-white', icon: Ear, tint: 'var(--brand)' }, { text: 'before' }, { text: 'I' }, { text: 'sketch,' },
  { text: 'design', pill: 'bg-pill-pink text-white', icon: PenTool, tint: 'var(--pill-pink)' }, { text: 'clear' }, { text: 'products,' },
  { text: 'build', pill: 'bg-pill-lime text-ink', icon: Code2, tint: 'var(--pill-lime-ink)' }, { text: 'them' }, { text: 'in' }, { text: 'real' }, { text: 'code,' },
  { text: 'and' }, { text: 'teach', pill: 'border-2 border-ink bg-canvas text-ink', icon: GraduationCap, tint: 'var(--ink)' }, { text: 'the' }, { text: 'craft' }, { text: 'forward.' },
]

function ClayIcon({ icon: Icon, tint, pass, delay, dir, still, active }: {
  icon: LucideIcon; tint: string; pass: MotionValue<number>; delay: number; dir: 1 | -1; still: boolean; active: boolean
}) {
  const turn = useScrub(pass, [0, 1], [-16 * dir, 16 * dir])
  const tilt = useScrub(pass, [0, 1], [-4 * dir, 4 * dir])
  const float = useScrub(pass, [0, 0.5, 1], ['0.06em', '0em', '-0.06em'])

  return (
    <motion.span aria-hidden="true" className="mr-[0.22em] inline-grid">
      <motion.span className="inline-grid" style={still ? undefined : { rotateY: turn, rotate: tilt, y: float, transformPerspective: 220 }}>
        <span
          className="clay-icon-idle inline-grid"
          style={{
            animationPlayState: active && !still ? 'running' : 'paused',
            animationDelay: `${-delay * 6}s`,
            animationDirection: dir === 1 ? 'normal' : 'reverse',
          }}
        >
          <motion.span
            variants={{ wobble: { rotate: [0, -5, 4, -2, 0], scale: [1, 1.03, 1], transition: { duration: 0.26, ease: 'easeOut' } } }}
            className="grid size-[0.78em] place-items-center rounded-[0.24em] bg-[radial-gradient(circle_at_32%_28%,#fff,#eeeef2_70%)] shadow-[inset_-0.05em_-0.07em_0.1em_rgba(0,0,0,0.16),inset_0.05em_0.06em_0.08em_rgba(255,255,255,0.9),0_0.06em_0.14em_rgba(0,0,0,0.22)]"
          >
            <Icon className="size-[0.56em]" strokeWidth={1.75} style={{ color: tint }} />
          </motion.span>
        </span>
      </motion.span>
    </motion.span>
  )
}

function Word({ token, index, revealed, pass, still, active }: {
  token: Token; index: number; revealed: boolean; pass: MotionValue<number>; still: boolean; active: boolean
}) {
  const delay = 0.05 + index * 0.028
  const dir: 1 | -1 = statement.filter(item => item.icon).indexOf(token) % 2 ? -1 : 1

  if (!token.pill) {
    return (
      <motion.span
        className="inline-block text-ink"
        initial={still ? false : { opacity: 0, y: 16 }}
        animate={still ? undefined : revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: 0.32, delay, ease: EASE_OUT }}
      >
        {token.text}
      </motion.span>
    )
  }

  return (
    <motion.span
      initial={still ? false : { opacity: 0, y: 22, scale: 0.72, rotate: 10 * dir }}
      animate={
        still
          ? undefined
          : revealed
            ? { opacity: 1, y: 0, scale: 1, rotate: 0 }
            : { opacity: 0, y: 22, scale: 0.72, rotate: 10 * dir }
      }
      transition={{
        opacity: { duration: 0.28, delay: delay + 0.04, ease: EASE_OUT },
        y: { type: 'spring', stiffness: 300, damping: 26, mass: 0.6, delay: delay + 0.06 },
        scale: { type: 'spring', stiffness: 300, damping: 26, mass: 0.6, delay: delay + 0.06 },
        rotate: { type: 'spring', stiffness: 300, damping: 26, mass: 0.6, delay: delay + 0.06 },
      }}
      whileHover={still ? undefined : 'wobble'}
      whileTap={still ? undefined : 'wobble'}
      className={`mx-[0.06em] inline-flex items-center rounded-full py-[0.06em] pr-[0.42em] pl-[0.22em] leading-[1.08] align-[0.04em] whitespace-nowrap ${token.pill}`}
    >
      {token.icon && token.tint && (
        <ClayIcon icon={token.icon} tint={token.tint} pass={pass} delay={delay} dir={dir} still={still} active={active} />
      )}
      {token.text}
    </motion.span>
  )
}

const statementText = 'mx-auto max-w-[1120px] text-[clamp(2rem,4.8vw,4.25rem)] leading-[1.34] font-semibold tracking-[-0.036em] text-balance'

export default function Companies({ variant = 'logos' }: { variant?: Variant }) {
  const still = useReducedMotion() ?? false
  const statementSection = useRef<HTMLElement>(null)
  const statementRef = useRef<HTMLParagraphElement>(null)
  const revealed = useInView(statementRef, { once: true, amount: 0.2, margin: '0px 0px -8% 0px' })
  const iconsActive = useInView(statementSection, { amount: 0.1 })
  const { scrollYProgress: pass } = useScroll({ target: statementSection, offset: ['start end', 'end start'] })
  const roomTint = useScrub(pass, [0.08, 0.4, 0.8, 1], [0, 1, 1, 0])
  const roomScale = useScrub(pass, [0.08, 0.45], [0.9, 1])
  const words = statement.map((token, index) => (
    <span key={index}>
      <Word token={token} index={index} revealed={revealed} pass={pass} still={still} active={iconsActive} />
      {index < statement.length - 1 && ' '}
    </span>
  ))

  return (
    <>
    <section aria-labelledby="companies-title" className="section-y bg-canvas text-ink">
      <div className="wrap">
        <motion.h2 id="companies-title" className="type-meta" initial={still ? false : { opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: still ? 0 : 0.18, ease: [0.2, 0, 0.38, 0.9] }}>Teams I've designed, built and taught with</motion.h2>

        <motion.div {...scrollReveal(still, 0.06)} className={variant === 'logos' ? 'mt-5' : 'mt-6 flex flex-col gap-3'}>
          {variant === 'logos' ? (
            <Marquee items={brands} still={still} variant="logos" />
          ) : (
            <>
              <Marquee items={rows[0]} still={still} variant="pills" />
              <Marquee items={rows[1]} reverse still={still} variant="pills" />
            </>
          )}
        </motion.div>
      </div>
    </section>
    <section
      ref={statementSection}
      aria-label="What I do"
      className="section-y relative bg-canvas text-center text-ink"
    >
      <motion.div
        aria-hidden="true"
        // will-change keeps the gradient at one raster scale; without it the scroll-driven scaleY repaints it every frame.
        className="pointer-events-none absolute inset-0 mx-auto max-w-[104rem] will-change-transform [background-image:radial-gradient(ellipse_closest-side,var(--studio)_12%,color-mix(in_srgb,var(--studio)_60%,transparent)_54%,transparent_96%)]"
        style={still ? undefined : { opacity: roomTint, scaleY: roomScale }}
      />
      <div className="wrap relative z-10">
        <p ref={statementRef} className={statementText}>
          <span className="sr-only">{statement.map(token => token.text).join(' ')}</span>
          <span aria-hidden="true">{words}</span>
        </p>
      </div>
    </section>
    </>
  )
}
