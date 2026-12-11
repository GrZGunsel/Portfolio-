import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { ArrowLeft, ArrowRight, Camera, Code2, Gamepad2, PenTool } from 'lucide-react'
import { useMedia } from '@/lib/useMedia'
import { lenses, type Lens } from '@/data/sections'
import { person, timeline } from '@/data/site'

const views = {
  designer: {
    label: 'Design & teaching',
    Icon: PenTool,
    title: 'Senior UI/UX Designer and Lecturer',
    detail: 'I design software for fintech, enterprise, and consumer teams. At PCPS College and Techspire College, I teach students how to go from a user problem to a working interface.',
    src: '/assets/bento-lecturer-char.jpg',
    alt: 'Clay illustration of Kshitiz presenting a flow diagram',
  },
  engineer: {
    label: 'Vibe coding',
    Icon: Code2,
    title: 'From design to working UI',
    detail: 'My path into design started with HTML, CSS, and JavaScript. Today I use React, TypeScript, and AI-assisted coding to build and test the interfaces I design.',
    src: '/assets/bento-systems-char.jpg',
    alt: 'Clay illustration of Kshitiz stacking interface components',
  },
  photographer: {
    label: 'Photography',
    Icon: Camera,
    title: 'What I notice through a lens',
    detail: 'I take photos while travelling and on rides and treks. Photography gives me another way to practise framing, working with light, and deciding what belongs in the frame.',
    position: 'right top',
    alt: 'Clay illustration of a film camera',
  },
  gamer: {
    label: 'Gaming',
    Icon: Gamepad2,
    title: 'In game, I’m @Gunsel',
    detail: 'I mainly play Apex Legends and Valorant. I pay attention to what a HUD makes easy to read and how quickly a ping gets the right information to teammates.',
    position: 'left bottom',
    alt: 'Clay illustration of a game controller',
  },
} satisfies Record<Lens, {
  label: string
  Icon: typeof Camera
  title: string
  detail: string
  src?: string
  position?: string
  alt: string
}>

const career = timeline.filter(entry => entry.dates || entry.role === 'UI/UX Lecturer' || entry.role === 'Computing')

const chapters = lenses.map(({ id }) => ({ id, ...views[id] }))
const shutter = [0.25, 1, 0.3, 1] as const

function chapterAnchor(id: Lens) {
  return id === 'photographer' ? 'photography' : `about-${id}`
}

function PortraitScene({ chapter }: { chapter: (typeof chapters)[number] }) {
  if ('src' in chapter) {
    return <img src={chapter.src} width={1448} height={1086} loading="lazy" alt="" className="absolute inset-0 size-full object-cover" />
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-mist">
      <div className="absolute inset-x-0 top-1/2 aspect-square w-full -translate-y-1/2 bg-[url('/assets/intro-clay-interests.jpg')] bg-size-[200%_200%] bg-no-repeat" style={{ backgroundPosition: chapter.position }} />
    </div>
  )
}

function ScrollPrint({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const cut = index / chapters.length
  const reveal = useTransform(progress, [cut - 0.045, cut + 0.045], ['inset(0 0 0 100%)', 'inset(0 0 0 0%)'])
  const travel = useTransform(progress, [cut - 0.045, cut + 0.075], [48, 0])
  return (
    <motion.div className="absolute inset-0 overflow-hidden" style={index ? { clipPath: reveal } : undefined}>
      <motion.div className="absolute inset-0" style={index ? { x: travel } : undefined}>
        <PortraitScene chapter={chapters[index]} />
      </motion.div>
    </motion.div>
  )
}

function ScrollAbout() {
  const passage = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: passage, offset: ['start 45%', 'end 45%'] })
  useMotionValueEvent(scrollYProgress, 'change', value => {
    setActive(Math.min(chapters.length - 1, Math.floor(value * chapters.length)))
  })

  return (
    <div ref={passage} className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,0.73fr)_minmax(0,1fr)] lg:gap-14">
      <ol aria-label="About Kshitiz" className="order-1">
        {chapters.map(({ id, label, Icon, title, detail }, index) => (
          <li id={chapterAnchor(id)} key={id} className="flex min-h-[39svh] scroll-mt-[42svh] items-center border-t border-hairline last:border-b">
            <article className="max-w-[43ch] py-7" aria-current={active === index ? 'step' : undefined}>
              <p className="flex items-center gap-2 text-sm font-medium text-brand">
                <Icon size={17} strokeWidth={1.75} aria-hidden="true" /> {label}
              </p>
              <h3 className="mt-3 text-balance text-[clamp(1.6rem,3.2vw,2.75rem)] leading-[1.04] font-semibold tracking-[-0.045em]">{title}</h3>
              <p className="mt-4 text-[15px] leading-relaxed text-ink-2">{detail}</p>
            </article>
          </li>
        ))}
      </ol>
      <figure className="sticky top-24 order-2">
        <div role="img" aria-label={chapters[active].alt} className="relative aspect-[4/3] max-h-[65svh] overflow-hidden rounded-[24px] bg-mist" data-about-stage>
          {chapters.map(({ id }, index) => <ScrollPrint key={id} index={index} progress={scrollYProgress} />)}
        </div>
        <figcaption className="mt-3 flex items-center justify-between gap-3 text-xs text-ink-3">
          <span>{chapters[active].label} · Clay illustration</span>
          <div className="flex flex-wrap justify-end gap-1" aria-label="Jump to an About chapter">
            {chapters.map(({ id, label, Icon }, index) => (
              <a
                key={id}
                href={`#${chapterAnchor(id)}`}
                aria-label={label}
                aria-current={active === index ? 'step' : undefined}
                className="press grid size-11 place-items-center rounded-full border border-hairline text-ink-3 hover:bg-studio aria-[current=step]:border-ink aria-[current=step]:bg-ink aria-[current=step]:text-white"
              >
                <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
              </a>
            ))}
          </div>
        </figcaption>
      </figure>
    </div>
  )
}

function ManualAbout({ still }: { still: boolean }) {
  const initial = () => window.location.hash === '#photography' ? 2 : 0
  const [active, setActive] = useState(initial)
  const [direction, setDirection] = useState(1)
  const chapter = chapters[active]

  useEffect(() => {
    const onHash = () => {
      if (location.hash === '#photography' || location.hash === '#about') setActive(initial())
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  function step(delta: number) {
    setDirection(delta)
    setActive(index => (index + delta + chapters.length) % chapters.length)
  }

  return (
    <div id="photography" className="mt-7 grid scroll-mt-24 gap-5 sm:grid-cols-[1fr_0.9fr] sm:items-center sm:gap-8">
      <figure>
        <div role="img" aria-label={chapter.alt} className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-mist" data-about-stage>
          <AnimatePresence initial={false} mode="sync">
            <motion.div
              key={chapter.id}
              className="absolute inset-0 overflow-hidden"
              initial={still ? false : { clipPath: direction > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }}
              animate={{ clipPath: 'inset(0 0 0 0)' }}
              exit={{ opacity: 0, transition: { delay: still ? 0 : 0.39, duration: still ? 0 : 0.12 } }}
              transition={{ duration: still ? 0 : 0.45, ease: shutter }}
            >
              <PortraitScene chapter={chapter} />
            </motion.div>
          </AnimatePresence>
        </div>
        <figcaption className="mt-2 text-xs text-ink-3">Clay illustration</figcaption>
      </figure>
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-sm font-medium text-brand">
            <chapter.Icon size={16} strokeWidth={1.75} aria-hidden="true" /> {chapter.label}
          </p>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => step(-1)} aria-label="Previous About chapter" className="press grid size-11 place-items-center rounded-full border border-hairline bg-white text-ink hover:bg-studio"><ArrowLeft size={17} strokeWidth={1.75} aria-hidden="true" /></button>
            <button type="button" onClick={() => step(1)} aria-label="Next About chapter" className="press grid size-11 place-items-center rounded-full bg-ink text-white hover:bg-ink-2"><ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="mt-2 min-h-[9.5rem]" aria-live="polite">
          <h3 className="text-balance text-[clamp(1.5rem,3.5vw,2.4rem)] leading-[1.06] font-semibold tracking-[-0.045em]">{chapter.title}</h3>
          <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-ink-2 sm:text-base">{chapter.detail}</p>
        </div>
      </div>
    </div>
  )
}

export default function About() {
  const still = useReducedMotion() ?? false
  const wide = useMedia('(min-width: 1024px) and (min-height: 650px)')

  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-20 bg-canvas px-5 pt-16 pb-24 text-ink sm:px-8 lg:pt-24 lg:pb-32">
      <div className="mx-auto max-w-[1180px]">
        <h2 id="about-title" className="text-[clamp(2rem,5vw,3.5rem)] leading-none font-semibold tracking-[-0.055em]">About me</h2>
        <p className="mt-4 max-w-[58ch] text-pretty text-base leading-relaxed text-ink-2 sm:text-lg">
          I’m {person.name}, a Senior UI/UX Designer and Lecturer based in {person.location}. I build interfaces in code and teach the design decisions behind them.
        </p>

        {wide && !still ? <ScrollAbout /> : <ManualAbout still={still} />}

        <div className="mt-12 grid gap-4 sm:mt-16 lg:grid-cols-[15rem_1fr] lg:gap-8">
          <h3 className="text-xl font-semibold tracking-[-0.03em] sm:text-2xl">Experience &amp; education</h3>
          <ul className="divide-y divide-hairline border-y border-hairline">
            {career.map(({ role, org, dates }) => (
              <li key={org ?? role} className="grid gap-1 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4">
                <div>
                  <p className="text-sm font-semibold">{role}</p>
                  {org && <p className="mt-0.5 text-sm text-ink-3">{org}</p>}
                </div>
                {dates && <p className="text-xs text-ink-3 tabular-nums">{dates}</p>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
