import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import GuidePath from './GuidePath'
import SectionHead from './SectionHead'
import { useMedia } from '@/lib/useMedia'

type Stop = {
  short: string // scrubber label
  mark: string // the giant outlined word behind the stop
  dates: string | null
  title: string
  org: string | null
  body: string
  img: { src: string; w: number; h: number; alt: string } | null
}

// Newest first. Dates only where LinkedIn confirms them.
const stops: Stop[] = [
  {
    short: 'Code Himalaya',
    mark: '2024',
    dates: 'Jun 2024 – Nov 2025',
    title: 'Senior UI/UX Designer',
    org: 'Code Himalaya · Lalitpur',
    body: 'The senior chapter: product UI from the first flow to the shipped screen.',
    img: { src: '/assets/bento-systems-char.jpg', w: 1448, h: 1086, alt: 'Clay figure of Kshitiz stacking interface components' },
  },
  {
    short: 'M3TACARD',
    mark: '2024',
    dates: 'Nov 2024 – Jul 2025',
    title: 'UI/UX Designer',
    org: 'M3TACARD · Lalitpur',
    body: 'Digital identity: a physical tap that turns into a shared, verified profile.',
    img: { src: '/assets/case-m3tacard.jpg', w: 1344, h: 756, alt: 'Simulated M3TACARD profile screens on two phones' },
  },
  {
    short: '2022',
    mark: '2022',
    dates: 'Jun 2022 – Jun 2024',
    title: 'UI/UX Designer',
    org: null, // UNCONFIRMED: is this the Dry Ice Solution (Kathmandu) role?
    body: 'Two years of product screens, flows and the systems that hold them together.',
    img: { src: '/assets/case-student-ux.jpg', w: 1344, h: 756, alt: 'Simulated campus app screens on two phones' },
  },
  {
    short: '2021',
    mark: '2021',
    dates: 'Sep 2021 – Jun 2022',
    title: 'Junior UX/UI Developer',
    org: null,
    body: 'Where it started: writing the HTML, CSS and JS behind the interfaces.',
    img: { src: '/assets/playful-hero-kshitiz.png', w: 1127, h: 1395, alt: 'Clay figure of Kshitiz holding a cursor, sitting on a browser window' },
  },
  {
    short: 'Teaching',
    mark: 'Teach',
    dates: null,
    title: 'UI/UX Lecturer',
    org: 'PCPS College · Techspire College',
    body: 'Teaching the next designers the same craft I use every day.',
    img: { src: '/assets/bento-lecturer-char.jpg', w: 1448, h: 1086, alt: 'Clay figure of Kshitiz presenting a flow diagram' },
  },
  {
    short: 'Study',
    mark: 'Study',
    dates: null,
    title: 'Computing',
    org: 'London Metropolitan University',
    body: 'The computing foundation under every interface I build.',
    img: null,
  },
]

const ease = [0.23, 1, 0.32, 1] as const

function StopCard({ stop }: { stop: Stop }) {
  return (
    <div className="relative grid h-full w-full items-center gap-8 px-5 sm:px-10 md:grid-cols-2 lg:px-24">
      {/* Giant outlined mark: depth without colour */}
      <span
        aria-hidden
        className="pointer-events-none absolute right-6 bottom-[8%] text-[clamp(7rem,20vw,18rem)] leading-none font-semibold tracking-[-0.04em] text-transparent select-none [-webkit-text-stroke:1.5px_rgb(0_0_0/0.08)]"
      >
        {stop.mark}
      </span>
      <div className="relative flex justify-center">
        {stop.img && (
          <img
            src={stop.img.src}
            width={stop.img.w}
            height={stop.img.h}
            alt={stop.img.alt}
            loading="lazy"
            className="max-h-[52svh] w-auto max-w-full rounded-[18px] object-contain"
            style={{
              maskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, #000 66%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, #000 66%, transparent 100%)',
            }}
          />
        )}
      </div>
      <div className="relative max-w-[440px]">
        {stop.dates && <p className="inline-block rounded-full bg-ink px-3 py-1 text-[13px] text-white tabular-nums">{stop.dates}</p>}
        <h3 className="mt-4 text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.015em] text-ink">{stop.title}</h3>
        {stop.org && <p className="mt-1.5 text-[17px] font-semibold text-ink-2">{stop.org}</p>}
        <p className="mt-3 text-[17px] leading-[1.47] tracking-[-0.022em] text-ink-2">{stop.body}</p>
      </div>
    </div>
  )
}

/* Desktop: native scroll drives a sticky stage sideways through the stops, with a scrubber to jump. */
function PinnedPath() {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const n = stops.length
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], ['0vw', `-${(n - 1) * 100}vw`])
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(n - 1, Math.round(v * (n - 1)))))

  const jump = (i: number) => {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + (i / (n - 1)) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' })
  }

  return (
    <div ref={ref} className="relative" style={{ height: `${n * 100}vh` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-[calc(52px+3rem)]">
        <div className="mx-auto w-full max-w-[1320px] px-10">
          <SectionHead id="path-title" title="The path so far" lead="Newest first. Four-plus years of designing, building and teaching." />
        </div>
        <motion.div className="relative flex flex-1" style={{ x, width: `${n * 100}vw` }}>
          <GuidePath progress={scrollYProgress} className="inset-x-0 top-1/2 h-24 -translate-y-1/2" amp={60} />
          {stops.map((s) => (
            <div key={s.title} className="h-full w-screen shrink-0">
              <StopCard stop={s} />
            </div>
          ))}
        </motion.div>
        {/* Scrubber */}
        <nav aria-label="Career timeline" className="mx-auto mb-8 flex items-center gap-1 rounded-full bg-white px-3 py-2 ring-1 ring-hairline">
          {stops.map((s, i) => (
            <button
              key={s.short}
              type="button"
              onClick={() => jump(i)}
              aria-current={i === active ? 'step' : undefined}
              className="press flex min-h-11 flex-col items-center justify-center gap-1 px-3 text-[12px] text-ink-3 tabular-nums aria-[current=step]:text-ink"
            >
              <span className={`size-2.5 rounded-full border transition-colors duration-200 ${i <= active ? 'border-brand bg-brand' : 'border-ink/30 bg-white'}`} />
              {s.short}
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}

/* Phones and reduced motion: the same stops, stacked. */
function StackedPath() {
  const reduce = useReducedMotion()
  return (
    <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8">
      <SectionHead id="path-title" title="The path so far" lead="Newest first. Four-plus years of designing, building and teaching." />
      <ol className="mt-12 flex flex-col gap-16">
        {stops.map((s) => (
          <motion.li
            key={s.title}
            className="relative min-h-[60svh]"
            initial={{ opacity: 0, y: reduce ? 0 : 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease }}
          >
            <StopCard stop={s} />
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

export default function Path() {
  const wide = useMedia('(min-width: 900px)')
  const reduce = useReducedMotion()
  return (
    <section id="about" aria-labelledby="path-title" className="bg-studio">
      {wide && !reduce ? <PinnedPath /> : <StackedPath />}
    </section>
  )
}
