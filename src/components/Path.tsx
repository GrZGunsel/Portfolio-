import { useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import {
  ArrowRight,
  Code2,
  Cpu,
  GraduationCap,
  Layers,
  PenTool,
  Wifi,
  type LucideIcon,
} from 'lucide-react'
import SectionHead from './SectionHead'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

type StorySegment =
  | { type: 'text'; text: string }
  | {
      type: 'pill'
      text: string
      pillClass: string
      icon: LucideIcon
      tint: string
      dir?: 1 | -1
    }

type CareerChapter = {
  id: string
  tabLabel: string
  meta: string
  segments: StorySegment[]
  cta?: boolean
}

const CHAPTERS: readonly CareerChapter[] = [
  {
    id: '2021-22',
    tabLabel: '2021–22',
    meta: 'Junior UX/UI Developer · Sep 2021 – Jun 2022 · 10 mos · Kathmandu',
    segments: [
      { type: 'text', text: 'In ' },
      {
        type: 'pill',
        text: '2021–22',
        pillClass: 'bg-pill-lime text-ink',
        icon: Code2,
        tint: 'var(--pill-lime-ink)',
        dir: 1,
      },
      { type: 'text', text: ' I started as a Junior UX/UI Developer writing real HTML, CSS & JS.' },
    ],
  },
  {
    id: '2022-24',
    tabLabel: '2022–24',
    meta: 'UI/UX Designer · Jun 2022 – Jun 2024 · 2 yrs 1 mo · Lalitpur',
    segments: [
      { type: 'text', text: 'Then for ' },
      {
        type: 'pill',
        text: '2 years',
        pillClass: 'bg-pill-pink text-white',
        icon: PenTool,
        tint: 'var(--pill-pink)',
        dir: -1,
      },
      { type: 'text', text: ' I designed end-to-end UI/UX flows for fintech, HR & loyalty.' },
    ],
  },
  {
    id: '2024-25',
    tabLabel: '2024–25',
    meta: 'Code Himalaya (Jun 2024 – Nov 2025) · M3TACARD Freelance (Nov 2024 – Jul 2025)',
    segments: [
      { type: 'text', text: 'At ' },
      {
        type: 'pill',
        text: 'Code Himalaya',
        pillClass: 'bg-brand text-white',
        icon: Layers,
        tint: 'var(--brand)',
        dir: 1,
      },
      { type: 'text', text: ' I led senior product systems, and at ' },
      {
        type: 'pill',
        text: 'M3TACARD',
        pillClass: 'border-2 border-ink bg-canvas text-ink',
        icon: Wifi,
        tint: 'var(--ink)',
        dir: -1,
      },
      { type: 'text', text: ' shaped NFC identity.' },
    ],
  },
  {
    id: 'teaching',
    tabLabel: 'Teaching',
    meta: 'PCPS College (May – Aug 2025) · Techspire College (Nov 2024 – Mar 2025)',
    segments: [
      { type: 'text', text: 'Alongside shipping products, I ' },
      {
        type: 'pill',
        text: 'teach UI/UX',
        pillClass: 'border-2 border-ink bg-canvas text-ink',
        icon: GraduationCap,
        tint: 'var(--ink)',
        dir: 1,
      },
      { type: 'text', text: ' at PCPS & Techspire College.' },
    ],
  },
  {
    id: 'foundation',
    tabLabel: 'Foundation',
    meta: 'Computing · HTML · CSS · JS · React',
    cta: true,
    segments: [
      { type: 'text', text: 'All grounded in ' },
      {
        type: 'pill',
        text: 'Computing',
        pillClass: 'bg-brand text-white',
        icon: Cpu,
        tint: 'var(--brand)',
        dir: -1,
      },
      { type: 'text', text: ' from London Metropolitan University.' },
    ],
  },
]

function ClayPill({
  text,
  pillClass,
  icon: Icon,
  tint,
  dir = 1,
  still,
}: {
  text: string
  pillClass: string
  icon: LucideIcon
  tint: string
  dir?: 1 | -1
  still: boolean
}) {
  return (
    <motion.span
      initial={still ? false : { rotate: -8 * dir, scale: 0.92 }}
      animate={still ? undefined : { rotate: 0, scale: [0.92, 1.04, 1] }}
      transition={{ duration: 0.42, ease: EASE_OUT }}
      whileHover={still ? undefined : 'wobble'}
      whileTap={still ? undefined : 'wobble'}
      className={`mx-[0.06em] inline-flex items-center rounded-full py-[0.06em] pr-[0.42em] pl-[0.22em] leading-[1.08] align-[0.04em] whitespace-nowrap ${pillClass}`}
    >
      <motion.span
        aria-hidden="true"
        variants={{
          wobble: {
            rotate: [0, -5 * dir, 4 * dir, -2 * dir, 0],
            scale: [1, 1.04, 1],
            transition: { duration: 0.28, ease: 'easeOut' },
          },
        }}
        className="mr-[0.22em] grid size-[0.78em] shrink-0 place-items-center rounded-[0.24em] bg-[radial-gradient(circle_at_32%_28%,#fff,#eeeef2_70%)] shadow-[inset_-0.05em_-0.07em_0.1em_rgba(0,0,0,0.16),inset_0.05em_0.06em_0.08em_rgba(255,255,255,0.9),0_0.06em_0.14em_rgba(0,0,0,0.22)]"
      >
        <Icon className="size-[0.56em]" strokeWidth={1.75} style={{ color: tint }} />
      </motion.span>
      <span>{text}</span>
    </motion.span>
  )
}

function ChapterStatement({ chapter, still }: { chapter: CareerChapter; still: boolean }) {
  return (
    <div className="text-center">
      <p className="mx-auto max-w-[1060px] text-[clamp(1.75rem,4.4vw,3.75rem)] leading-[1.34] font-semibold tracking-[-0.036em] text-balance text-ink">
        {chapter.segments.map((seg, i) =>
          seg.type === 'text' ? (
            <span key={i}>{seg.text}</span>
          ) : (
            <ClayPill
              key={seg.text}
              text={seg.text}
              pillClass={seg.pillClass}
              icon={seg.icon}
              tint={seg.tint}
              dir={seg.dir}
              still={still}
            />
          ),
        )}
      </p>

      <p className="mx-auto mt-6 max-w-[54ch] text-[14px] leading-relaxed font-medium tabular-nums text-ink-3 sm:mt-8 sm:text-[15px]">
        {chapter.meta}
      </p>

      {chapter.cta && (
        <div className="mt-5">
          <a
            href="#work"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 text-[14px] font-semibold text-white transition-transform duration-150 hover:bg-brand/90 active:scale-[0.97]"
          >
            View selected work
            <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  )
}

export default function Path() {
  const still = useReducedMotion() ?? false
  const runwayRef = useRef<HTMLElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const { scrollYProgress: passRaw } = useScroll({
    target: runwayRef,
    offset: ['start end', 'end start'],
  })
  const roomTint = useTransform(passRaw, [0.06, 0.2, 0.82, 0.96], [0, 1, 1, 0])
  const roomScale = useTransform(passRaw, [0.06, 0.22], [0.9, 1])

  const { scrollYProgress: rawProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  })
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.5,
  })

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const idx = Math.min(
      CHAPTERS.length - 1,
      Math.max(0, Math.floor(latest * CHAPTERS.length)),
    )
    setActiveIndex(idx)
  })

  const jumpToChapter = (idx: number) => {
    const el = runwayRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const startY = window.scrollY + rect.top
    const travel = Math.max(0, el.offsetHeight - window.innerHeight)
    const ratio = idx === 0 ? 0.05 : (idx + 0.5) / CHAPTERS.length
    window.scrollTo({ top: startY + travel * ratio, behavior: 'smooth' })
  }

  if (still) {
    return (
      <section
        id="experience"
        aria-labelledby="path-title"
        className="section-y scroll-mt-20 bg-canvas text-ink"
      >
        <div className="wrap space-y-12">
          <SectionHead
            id="path-title"
            title="The path so far"
            lead="Four-plus years designing interfaces, shipping code, and teaching UI/UX."
          />
          <ol aria-label="Career chapters" className="space-y-12 border-t border-hairline pt-10">
            {CHAPTERS.map((chapter) => (
              <li key={chapter.id}>
                <ChapterStatement chapter={chapter} still />
              </li>
            ))}
          </ol>
        </div>
      </section>
    )
  }

  const activeChapter = CHAPTERS[activeIndex]

  return (
    <section
      ref={runwayRef}
      id="experience"
      aria-labelledby="path-title"
      className="relative h-[380svh] scroll-mt-20 overflow-x-clip bg-canvas text-ink"
    >
      <div className="sticky top-0 flex h-[100svh] flex-col justify-between overflow-x-clip px-5 pt-[calc(4.5rem+env(safe-area-inset-top))] pb-[calc(1.75rem+env(safe-area-inset-bottom))] sm:px-8">
        {/* Soft studio radial backdrop matching Companies statement */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mx-auto max-w-[104rem] [background-image:radial-gradient(ellipse_closest-side,var(--studio)_12%,color-mix(in_srgb,var(--studio)_60%,transparent)_54%,transparent_96%)]"
          style={{ opacity: roomTint, scaleY: roomScale }}
        />

        {/* Quiet top editorial header */}
        <div className="wrap relative z-10 flex w-full items-baseline justify-between gap-4">
          <h2 id="path-title" className="type-meta">
            The path so far
          </h2>
          <span className="text-[13px] font-semibold tabular-nums text-ink-3">
            0{activeIndex + 1} / 0{CHAPTERS.length}
          </span>
        </div>

        {/* Center kinetic story beat */}
        <div className="relative z-10 flex flex-1 items-center justify-center py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeChapter.id}
              initial={{ opacity: 0, y: 26, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -24, scale: 0.98 }}
              transition={{ duration: 0.36, ease: EASE_OUT }}
              className="w-full"
            >
              <ChapterStatement chapter={activeChapter} still={false} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom interactive chapter rail + hairline scroll progress */}
        <div className="wrap relative z-10 w-full space-y-3">
          <nav aria-label="Career chapters" className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            {CHAPTERS.map((chapter, idx) => {
              const isCurrent = idx === activeIndex
              return (
                <button
                  key={chapter.id}
                  type="button"
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => jumpToChapter(idx)}
                  className={`min-h-10 rounded-full px-3.5 text-[12px] font-semibold tabular-nums transition-colors duration-150 active:scale-[0.97] sm:text-[13px] ${
                    isCurrent
                      ? 'bg-ink text-white shadow-xs'
                      : 'border border-hairline bg-canvas/85 text-ink-2 hover:border-ink/25 hover:text-ink'
                  }`}
                >
                  {chapter.tabLabel}
                </button>
              )
            })}
          </nav>

          <div
            aria-hidden="true"
            className="mx-auto h-[2px] w-full max-w-md overflow-hidden rounded-full bg-black/[0.08]"
          >
            <motion.div
              className="h-full w-full origin-left bg-brand"
              style={{ scaleX: smoothProgress }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
