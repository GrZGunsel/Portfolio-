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

export default function Path() {
  const section = useRef<HTMLElement>(null)
  // The page ground blends white → parchment while this section arrives and back as it leaves (no sudden change).
  const { scrollYProgress: onScreen } = useScroll({ target: section, offset: ['start end', 'end start'] })
  const tint = useTransform(onScreen, [0, 0.12, 0.88, 1], [0, 1, 1, 0])

  return (
    <section ref={section} id="experience" aria-labelledby="path-title" className="relative section-y text-ink">
      <motion.div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-studio" style={{ opacity: tint }} />
      <div className="wrap">
        <SectionHead id="path-title" title="The path so far" lead="Newest first. Four-plus years of designing, building and teaching." />
        <ol className="mt-12 border-t border-hairline lg:mt-16">
          {stops.map(stop => <Role key={stop.title + stop.label} stop={stop} />)}
        </ol>
      </div>
    </section>
  )
}

function Role({ stop }: { stop: Stop }) {
  const still = useReducedMotion() ?? false
  const row = useRef<HTMLLIElement>(null)
  const { scrollYProgress } = useScroll({ target: row, offset: ['start 85%', 'start 50%'] })
  const opacity = useScrub(scrollYProgress, [0, 1], [0.6, 1])
  return (
    <motion.li
      ref={row}
      className="grid gap-x-8 gap-y-2 border-b border-hairline py-8 md:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,4fr)] lg:py-10"
      style={still ? undefined : { opacity }}
    >
      <p className="type-meta tabular-nums md:pt-2">{stop.dates ?? (stop.label === 'Teach' ? 'Alongside' : 'Education')}</p>
      <div>
        <h3 className="type-h3">{stop.title}</h3>
        {stop.org && <p className="mt-1 type-body font-medium text-ink">{stop.org}</p>}
      </div>
      <p className="type-body md:pt-2">{stop.body}</p>
    </motion.li>
  )
}
