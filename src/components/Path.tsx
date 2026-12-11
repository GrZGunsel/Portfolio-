import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import SectionHead from './SectionHead'
import { useScrub } from '@/lib/useScrub'

/*
 * Experience, v4 (Kshitiz 2026-12-11: "revamp this", "things Apple would give"). A calm list, no giant year, no guide cursor.
 * One row per role: dates, then role and company, then one line. Rows sit between hairlines and ink in (60% → 100%)
 * as they reach the middle of the screen. The page ground still blends to parchment while this section is on screen.
 * Company names are ink, not blue: blue is only for things you can click.
 */

type Stop = { label: string; dates: string | null; title: string; org: string | null; body: string; tags: string[] }

// Newest first. Dates only where LinkedIn confirms them. Tags restate the body; no invented claims.
const stops: Stop[] = [
  { label: 'Jun ’24', dates: 'Jun 2024 – Nov 2025', title: 'Senior UI/UX Designer', org: 'Code Himalaya · Lalitpur', body: 'The senior chapter: product UI from the first flow to the shipped screen.', tags: ['Product UI', 'Design systems', 'Handoff'] },
  { label: 'Nov ’24', dates: 'Nov 2024 – Jul 2025', title: 'UI/UX Designer', org: 'M3TACARD · Lalitpur', body: 'Digital identity: a physical tap that turns into a shared, verified profile.', tags: ['Digital identity', 'Mobile', 'Tap to share'] },
  // UNCONFIRMED org: is this the Dry Ice Solution (Kathmandu) role?
  { label: 'Jun ’22', dates: 'Jun 2022 – Jun 2024', title: 'UI/UX Designer', org: null, body: 'Two years of product screens, flows and the systems that hold them together.', tags: ['Product screens', 'User flows', 'Systems'] },
  { label: 'Sep ’21', dates: 'Sep 2021 – Jun 2022', title: 'Junior UX/UI Developer', org: null, body: 'Where it started: writing the HTML, CSS and JS behind the interfaces.', tags: ['HTML', 'CSS', 'JavaScript'] },
  { label: 'Teach', dates: null, title: 'UI/UX Lecturer', org: 'PCPS College · Techspire College', body: 'Teaching the next designers the same craft I use every day.', tags: ['UI/UX courses', 'Critiques'] },
  { label: 'Study', dates: null, title: 'Computing', org: 'London Metropolitan University', body: 'The computing foundation under every interface I build.', tags: ['Computing'] },
]

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "Jun 2024 – Nov 2025" → "1 yr 6 mos", counting both end months the way LinkedIn does. */
function tenure(dates: string | null) {
  const m = dates?.match(/(\w{3}) (\d{4}) – (\w{3}) (\d{4})/)
  if (!m) return null
  const months = (Number(m[4]) - Number(m[2])) * 12 + MONTHS.indexOf(m[3]) - MONTHS.indexOf(m[1]) + 1
  const y = Math.floor(months / 12)
  const mo = months % 12
  return [y && `${y} yr${y > 1 ? 's' : ''}`, mo && `${mo} mo${mo > 1 ? 's' : ''}`].filter(Boolean).join(' ')
}

export default function Path() {
  const section = useRef<HTMLElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const still = useReducedMotion() ?? false
  // The page ground blends white → parchment while this section arrives and back as it leaves (no sudden change).
  const { scrollYProgress: onScreen } = useScroll({ target: section, offset: ['start end', 'end start'] })
  const tint = useTransform(onScreen, [0, 0.12, 0.88, 1], [0, 1, 1, 0])
  // The rail fills as the list passes the reading line (60% down the screen), in step with the dots.
  const { scrollYProgress: read } = useScroll({ target: list, offset: ['start 60%', 'end 60%'] })

  return (
    <section ref={section} id="experience" aria-labelledby="path-title" className="relative section-y text-ink">
      <motion.div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-studio" style={{ opacity: tint }} />
      <div className="wrap">
        <SectionHead id="path-title" title="The path so far" lead="Newest first. Four-plus years of designing, building and teaching." />
        <ol ref={list} className="relative mt-12 lg:mt-16">
          {/* Rail: a hairline track with an ink fill that grows with scroll. */}
          <span aria-hidden="true" className="absolute top-0 bottom-0 left-[7px] w-px bg-hairline md:left-[9px]" />
          <motion.span
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-[7px] w-px origin-top bg-ink md:left-[9px]"
            style={{ scaleY: still ? 1 : read }}
          />
          {stops.map((stop, i) => <Role key={stop.title + stop.label} stop={stop} last={i === stops.length - 1} />)}
        </ol>
      </div>
    </section>
  )
}

function Role({ stop, last }: { stop: Stop; last: boolean }) {
  const still = useReducedMotion() ?? false
  const row = useRef<HTMLLIElement>(null)
  // Arrival: the row rises and inks in from 85% → 55% of the screen.
  const { scrollYProgress: arrive } = useScroll({ target: row, offset: ['start 92%', 'start 55%'] })
  const opacity = useScrub(arrive, [0, 1], [0.25, 1])
  const y = useScrub(arrive, [0, 1], [36, 0])
  // The dot lights as the row's top crosses the reading line the rail fill uses.
  const { scrollYProgress: cross } = useScroll({ target: row, offset: ['start 64%', 'start 56%'] })
  const dotFill = useScrub(cross, [0, 1], [0, 1])
  const dotScale = useScrub(cross, [0, 0.6, 1], [0.6, 1.25, 1])
  const alongside = !stop.dates
  const length = tenure(stop.dates)

  return (
    <motion.li
      ref={row}
      className={`group relative grid gap-x-8 gap-y-3 pt-7 pl-9 md:pt-0 md:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,4fr)] md:pl-12 ${last ? '' : 'border-b border-hairline'}`}
      style={still ? undefined : { opacity, y }}
    >
      {/* Timeline dot: ring for side roles (teaching, study), solid for jobs. */}
      <span aria-hidden="true" className="absolute top-[32px] left-0 grid size-[15px] place-items-center rounded-full border border-ink/25 bg-canvas md:top-[38px] md:left-[2px] lg:top-[46px]">
        <motion.span
          className={`size-[9px] rounded-full ${alongside ? 'border-2 border-ink bg-canvas' : 'bg-ink'}`}
          style={still ? undefined : { opacity: dotFill, scale: dotScale }}
        />
      </span>

      <div className="py-1 md:py-0 md:pt-[34px] lg:pt-[42px]">
        <p className="type-meta tabular-nums">{stop.dates ?? (stop.label === 'Teach' ? 'Alongside' : 'Education')}</p>
        {length && <p className="mt-1 text-[12px] text-ink-3 tabular-nums">{length}</p>}
      </div>
      <div className="md:py-8 lg:py-10 md:pt-8 lg:pt-10">
        <h3 className="type-h3 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-1 motion-reduce:transition-none">{stop.title}</h3>
        {stop.org && <p className="mt-1 type-body font-medium text-ink">{stop.org}</p>}
      </div>
      <div className="pb-8 md:py-8 md:pt-[34px] lg:pb-10 lg:pt-[42px]">
        <p className="type-body">{stop.body}</p>
        {stop.tags.length > 0 && (
          <ul aria-label="Focus" className="mt-4 flex flex-wrap gap-1.5">
            {stop.tags.map(tag => (
              <li key={tag} className="rounded-full border border-hairline bg-canvas/70 px-2.5 py-1 text-[12px] font-medium text-ink-2">{tag}</li>
            ))}
          </ul>
        )}
      </div>
    </motion.li>
  )
}
