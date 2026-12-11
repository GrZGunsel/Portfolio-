import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, Code2, Ear, GraduationCap, PenTool, type LucideIcon } from 'lucide-react'
import SectionHead from './SectionHead'
import { useSize } from './canvas'
import { useMedia } from '@/lib/useMedia'
import { contact } from '@/data/site'

/*
 * Ways we can work together: the start of the dark finale (Kshitiz 2026-12-11: reimagined, scroll-driven).
 * Desktop: a black panel rises over About, then pins while the four cards slide past sideways as you scroll down
 * (native scroll mapped to translateX, no hijacking), ending on a "Start a project" card. Mobile / reduced motion: a plain grid.
 * Motion: transform and opacity only. No metrics or client names here.
 */

const services: { icon: LucideIcon; tint: string; bg: string; title: string; line: string; tags: string[] }[] = [
  { icon: Ear, tint: '#0066cc', bg: '#dcecfb', title: 'Research & UX', line: 'Talk to the people who use it, map the flows, and find what actually gets in their way.', tags: ['Interviews', 'User flows', 'Information architecture'] },
  { icon: PenTool, tint: '#c22c76', bg: '#fde0ec', title: 'Product design & systems', line: 'Clear screens for web and mobile, built on tokens and components your team can reuse.', tags: ['Figma', 'Prototypes', 'Design systems'] },
  { icon: Code2, tint: '#4f7a12', bg: '#e8f6d2', title: 'Front-end build', line: 'I ship the design in React myself, so nothing gets lost between Figma and production.', tags: ['React', 'Tailwind', 'Motion'] },
  { icon: GraduationCap, tint: '#5b45c9', bg: '#e6e1fc', title: 'Teaching & workshops', line: 'UI/UX courses, critiques and talks for design students and product teams.', tags: ['Courses', 'Workshops', 'Critiques'] },
]

const title = 'Ways we can work together.'
const lead = 'Pick one or all four. I can take a screen from the first conversation to the shipped build.'

export default function Services() {
  const still = useReducedMotion() ?? false
  const wide = useMedia('(min-width: 1024px)')
  return still || !wide ? <StackedServices /> : <PinnedServices />
}

function PinnedServices() {
  const section = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLUListElement>(null)
  const { w: frameW } = useSize(frame)
  const { w: rowW } = useSize(row)
  const travel = Math.max(0, rowW - frameW)

  // The panel arrives: inset while it enters, full bleed once its top reaches the upper third.
  const { scrollYProgress: arrive } = useScroll({ target: section, offset: ['start end', 'start 30%'] })
  const scale = useTransform(arrive, [0, 1], [0.92, 1])
  // While pinned: a short hold, the sideways slide, a short hold on the last card.
  const { scrollYProgress: pin } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const x = useTransform(pin, [0.08, 0.92], [0, -travel])

  return (
    <section ref={section} id="services" aria-labelledby="services-title" className="relative z-10 -mt-10 h-[320svh]">
      <motion.div className="sticky top-0 flex h-[100svh] origin-top flex-col overflow-hidden rounded-t-[44px] bg-black pt-20 pb-12 text-white" style={{ scale }}>
        <div ref={frame} className="mx-auto w-full max-w-[1180px] px-10">
          <SectionHead dark id="services-title" title={title} lead={lead} />
        </div>
        <div className="mt-auto pl-[max(2.5rem,calc((100vw-1180px)/2+2.5rem))]">
          <motion.ul ref={row} className="flex w-max gap-5 pr-[max(2.5rem,calc((100vw-1180px)/2+2.5rem))]" style={{ x }}>
            {services.map(s => <Card key={s.title} service={s} className="h-[min(48svh,420px)] w-[420px]" />)}
            <li className="flex h-[min(48svh,420px)] w-[420px] flex-col justify-between rounded-[28px] border border-white/15 p-7">
              <p className="text-[clamp(1.75rem,2.4vw,2.25rem)] leading-[1.05] font-bold tracking-[-0.04em]">Got a screen that needs work?</p>
              <StartLink />
            </li>
          </motion.ul>
        </div>
        <div aria-hidden="true" className="mx-auto mt-10 h-0.5 w-full max-w-[1100px] overflow-hidden rounded-full bg-white/15">
          <motion.div className="h-full origin-left bg-white" style={{ scaleX: pin }} />
        </div>
      </motion.div>
    </section>
  )
}

function StackedServices() {
  return (
    <section id="services" aria-labelledby="services-title" className="relative z-10 -mt-10">
      <div className="rounded-t-[44px] bg-black pt-24 pb-24 text-white">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          <SectionHead dark id="services-title" title={title} lead={lead} />
          <ul className="mt-14 grid gap-4 sm:grid-cols-2">
            {services.map(s => <Card key={s.title} service={s} className="min-h-[300px]" />)}
          </ul>
          <div className="mt-12"><StartLink /></div>
        </div>
      </div>
    </section>
  )
}

function StartLink() {
  return (
    <a href={`mailto:${contact.email}`} className="press group inline-flex h-12 w-fit items-center gap-1.5 rounded-full bg-white px-6 text-[15px] font-semibold text-ink">
      Start a project
      <ArrowUpRight size={17} strokeWidth={1.75} aria-hidden="true" className="transition-transform duration-150 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-0.5" />
    </a>
  )
}

function Card({ service: { icon: Icon, tint, bg, title, line, tags }, className = '' }: {
  service: (typeof services)[number]; className?: string
}) {
  return (
    <li className={`flex flex-col rounded-[28px] p-7 text-ink ${className}`} style={{ background: bg }}>
      <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-white" style={{ color: tint }}>
        <Icon size={22} strokeWidth={1.75} />
      </span>
      <h3 className="mt-auto pt-10 text-[clamp(1.375rem,1.9vw,1.625rem)] leading-[1.08] font-bold tracking-[-0.035em]">{title}</h3>
      <p className="mt-2.5 text-[15px] leading-[1.45] text-ink-2">{line}</p>
      <ul className="mt-4 flex flex-wrap gap-1.5">
        {tags.map(tag => (
          <li key={tag} className="rounded-full bg-white/70 px-2.5 py-1 text-[12px] font-medium text-ink-2">{tag}</li>
        ))}
      </ul>
    </li>
  )
}

