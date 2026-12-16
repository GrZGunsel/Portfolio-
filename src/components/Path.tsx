import { scrollReveal } from '@/lib/scrollReveal'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useMotionValueEvent,
  useScroll,
} from 'framer-motion'
import {
  Code2,
  Cpu,
  GraduationCap,
  Layers,
  PenTool,
  Wallet,
  Sprout,
  type LucideIcon,
} from 'lucide-react'
import SectionHead from './SectionHead'
import { education, timeline } from '@/data/site'
import { useScrub } from '@/lib/useScrub'
import { useMedia } from '@/lib/useMedia'

type ChapterDetail = { title: string; detail: string }
const careerMeta = (ids: readonly string[]): ChapterDetail[] => ids.map(id => {
  const role = timeline.find(item => item.id === id)!
  return { title: `${role.org} · ${role.role}`, detail: [role.dates, role.employment].filter(Boolean).join(' · ') }
})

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
  meta: ChapterDetail[]
  segments: StorySegment[]
}

const CHAPTERS: readonly CareerChapter[] = [
  {
    id: 'internship',
    tabLabel: '2020–21',
    meta: careerMeta(['dry-ice-intern']),
    segments: [
      { type: 'text', text: 'I worked in ' },
      { type: 'pill', text: 'UI/UX', pillClass: 'bg-pill-lime text-ink', icon: Sprout, tint: 'var(--pill-lime-ink)', dir: 1 },
      { type: 'text', text: ' as an intern at Dry Ice Solution.' },
    ],
  },
  {
    id: '2021-22',
    tabLabel: '2021–22',
    meta: careerMeta(['code-junior']),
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
    meta: careerMeta(['code-designer']),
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
    meta: careerMeta(['code-senior', 'm3tacard']),
    segments: [
      { type: 'text', text: 'At ' },
      {
        type: 'pill',
        text: 'Code Himalaya',
        pillClass: 'bg-pastel-sky text-ink',
        icon: Layers,
        tint: 'var(--ink)',
        dir: 1,
      },
      { type: 'text', text: ' I led product design. At ' },
      {
        type: 'pill',
        text: 'M3TACARD',
        pillClass: 'border-2 border-ink bg-canvas text-ink',
        icon: Wallet,
        tint: 'var(--ink)',
        dir: -1,
      },
      { type: 'text', text: ' I designed a crypto wallet.' },
    ],
  },
  {
    id: 'teaching',
    tabLabel: 'Teaching',
    meta: careerMeta(['pcps', 'techspire']),
    segments: [
      { type: 'text', text: 'Alongside shipping products, I ' },
      {
        type: 'pill',
        text: 'taught UI/UX',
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
    meta: [],
    segments: [
      { type: 'text', text: 'All grounded in ' },
      {
        type: 'pill',
        text: 'Computing',
        pillClass: 'bg-pastel-sky text-ink',
        icon: Cpu,
        tint: 'var(--ink)',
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

      {chapter.meta.length > 0 && (
        <div className={`mx-auto mt-6 grid max-w-3xl gap-4 sm:mt-8 ${chapter.meta.length > 1 ? 'sm:grid-cols-2' : ''}`}>
          {chapter.meta.map(item => (
            <div key={item.title}>
              <p className="text-[13px] font-medium leading-relaxed text-ink-2 sm:text-[13px]">{item.title}</p>
              <p className="mt-1 text-[13px] leading-relaxed tabular-nums text-ink-3 sm:text-[13px]">{item.detail}</p>
            </div>
          ))}
        </div>
      )}
      {chapter.id === 'foundation' && (
        <ol aria-label="Education" className="mx-auto mt-6 grid max-w-3xl gap-4 sm:mt-8 sm:grid-cols-3">
          {education.map(item => (
            <li key={item.org}>
              <p className="text-[13px] font-semibold text-ink-2">{item.org}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-3">{item.qualification}</p>
              <p className="mt-1 text-[13px] tabular-nums text-ink-3">{item.dates} · {item.grade}</p>
            </li>
          ))}
        </ol>
      )}

    </div>
  )
}

export default function Path() {
  const still = useReducedMotion() ?? false
  const compactViewport = useMedia('(max-width: 639px), (max-height: 600px)')
  const staticLayout = still || compactViewport
  const runwayRef = useRef<HTMLElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const previousIndex = useRef(0)
  const [direction, setDirection] = useState<1 | -1>(1)
  const syncChapter = useCallback((value: number) => {
    const next = Math.min(CHAPTERS.length - 1, Math.max(0, Math.floor(value * CHAPTERS.length)))
    if (next === previousIndex.current) return
    setDirection(next > previousIndex.current ? 1 : -1)
    previousIndex.current = next
    setActiveIndex(next)
  }, [])
  const { scrollYProgress: chapterProgress } = useScroll({ target: runwayRef, offset: ['start start', 'end end'] })
  useMotionValueEvent(chapterProgress, 'change', syncChapter)
  const railProgress = useScrub(chapterProgress, [0, 1], [0, 1])
  useEffect(() => {
    if (staticLayout) return
    const frame = requestAnimationFrame(() => {
      const element = runwayRef.current
      if (!element) return
      const travel = Math.max(1, element.offsetHeight - window.innerHeight)
      const value = -element.getBoundingClientRect().top / travel
      syncChapter(value)
    })
    return () => cancelAnimationFrame(frame)
  }, [staticLayout, syncChapter])
  const jumpToChapter = (index: number) => {
    const element = runwayRef.current
    if (!element) return
    const top = window.scrollY + element.getBoundingClientRect().top
    const travel = Math.max(0, element.offsetHeight - window.innerHeight)
    window.scrollTo({ top: top + travel * (index + 0.15) / CHAPTERS.length, behavior: 'instant' })
  }

  const { scrollYProgress: passRaw } = useScroll({
    target: runwayRef,
    offset: ['start end', 'end start'],
  })
  const roomTint = useScrub(passRaw, [0.06, 0.2, 0.82, 0.96], [0, 1, 1, 0])
  const roomScale = useScrub(passRaw, [0.06, 0.22], [0.9, 1])

  if (staticLayout) {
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
              <motion.li {...scrollReveal(still)} key={chapter.id} id={chapter.id === 'foundation' ? 'education' : undefined}>
                <ChapterStatement chapter={chapter} still />
              </motion.li>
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
      className="relative h-[600svh] scroll-mt-0 overflow-x-clip bg-canvas text-ink"
    >
      <span id="education" tabIndex={-1} className="sr-only" style={{ top: `calc((100% - 100svh) * ${(CHAPTERS.findIndex(chapter => chapter.id === 'foundation') + 0.15) / CHAPTERS.length})` }}>Education and qualifications — Foundation chapter.</span>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-between overflow-x-clip pt-[calc(4.5rem+env(safe-area-inset-top))] pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:pb-[calc(1.75rem+env(safe-area-inset-bottom))]">
        {/* Soft studio radial backdrop matching Companies statement */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mx-auto max-w-[104rem] [background-image:radial-gradient(ellipse_closest-side,var(--studio)_12%,color-mix(in_srgb,var(--studio)_60%,transparent)_54%,transparent_96%)]"
          style={{ opacity: roomTint, scaleY: roomScale }}
        />

        <div className="wrap relative z-10 flex w-full shrink-0 items-end justify-between gap-5 border-b border-hairline pb-4 sm:pb-5">
          <SectionHead id="path-title" title="The path so far." />
          <motion.div {...scrollReveal(still)} className="shrink-0 text-right">
            <p className="mb-1.5 text-[13px] font-medium tracking-[0.1em] text-ink-3 uppercase">Chapter</p>
            <p className="text-[20px] leading-none font-semibold tracking-[-0.04em] tabular-nums sm:text-[26px]">
              <span className="text-ink">{String(activeIndex + 1).padStart(2, '0')}</span>
              <span className="px-1.5 font-normal text-ink-3/60">/</span>
              <span className="text-ink-3">{String(CHAPTERS.length).padStart(2, '0')}</span>
            </p>
          </motion.div>
        </div>

        {/* Center kinetic story beat */}
        <div className="wrap relative z-10 flex min-h-0 flex-1 items-center justify-center py-6">
          <AnimatePresence initial={false} mode="wait" custom={direction}>
            <motion.div
              key={activeChapter.id}
              custom={direction}
              variants={{
                enter: (dir: number) => ({ opacity: 0, y: dir * 20 }),
                center: { opacity: 1, y: 0, transition: { duration: 0.28, ease: EASE_OUT } },
                exit: (dir: number) => ({ opacity: 0, y: -dir * 12, transition: { duration: 0.16, ease: [0.2, 0, 1, 0.9] } }),
              }}
              initial="enter" animate="center" exit="exit" className="w-full"
            >
              <ChapterStatement chapter={activeChapter} still={false} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom interactive chapter rail + hairline scroll progress */}
        <div className="wrap relative z-10 w-full space-y-3">
          <motion.nav {...scrollReveal(still, 0.08)} aria-label="Career chapters" className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            {CHAPTERS.map((chapter, idx) => {
              const isCurrent = idx === activeIndex
              return (
                <button
                  key={chapter.id}
                  type="button"
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => jumpToChapter(idx)}
                  className={`min-h-11 rounded-full px-3.5 text-[13px] font-semibold tabular-nums transition-colors duration-150  sm:text-[13px] ${
                    isCurrent
                      ? 'bg-ink text-white shadow-xs'
                      : 'border border-hairline bg-canvas/85 text-ink-2 hover:border-ink/25 hover:text-ink'
                  }`}
                >
                  {chapter.tabLabel}
                </button>
              )
            })}
          </motion.nav>

          <div
            aria-hidden="true"
            className="mx-auto h-[2px] w-full max-w-md overflow-hidden rounded-full bg-black/[0.08]"
          >
            <motion.div
              className="h-full w-full origin-left bg-ink"
              style={{ scaleX: railProgress }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
