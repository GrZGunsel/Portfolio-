import { type ComponentType } from 'react'
import { Tabs as TabsPrimitive } from 'radix-ui'
import { ArrowUpRight, Check, Code2, Ear, GraduationCap, PenTool, type LucideIcon } from 'lucide-react'
import SectionHead from './SectionHead'
import { HomeScreen } from './ScreenFilm'
import { contact } from '@/data/site'

/*
 * Ways we can work together (Kshitiz 2026-12-11: "pick-a-need tabs"). The start of the dark finale.
 * The visitor picks what they need; one panel shows what they get, who it suits, and a small drawing of the work.
 * Radix tabs give arrow-key navigation and keep the selected service in view.
 */

type Need = { id: string; icon: LucideIcon; tab: string; ground: string; title: string; line: string; get: string[]; who: string; Art: ComponentType }

const needs: Need[] = [
  {
    id: 'research', icon: Ear, tab: 'Research', ground: 'bg-pastel-sky', title: 'Research & UX',
    line: 'Talk to the people who use it, map the flows, and find what actually gets in their way.',
    get: ['Interview notes and findings', 'User flows and journey maps', 'Information architecture'],
    who: 'Teams starting something new, or fixing a flow people keep getting stuck in.',
    Art: ResearchArt,
  },
  {
    id: 'design', icon: PenTool, tab: 'Design', ground: 'bg-pastel-peach', title: 'Product design & systems',
    line: 'Clear screens for web and mobile, built on tokens and components your team can reuse.',
    get: ['Screens for web and mobile', 'Clickable Figma prototypes', 'Tokens and a component library'],
    who: 'Products that need a clean, consistent interface their developers can build from.',
    Art: DesignArt,
  },
  {
    id: 'build', icon: Code2, tab: 'Build', ground: 'bg-pastel-sage', title: 'Front-end build',
    line: 'I ship the design in React myself, so nothing gets lost between Figma and production.',
    get: ['React and TypeScript components', 'Responsive, accessible layouts', 'Motion that stays smooth'],
    who: 'Teams who want the design built as designed, without a long handoff.',
    Art: BuildArt,
  },
  {
    id: 'teaching', icon: GraduationCap, tab: 'Teaching', ground: 'bg-pastel-sand', title: 'Teaching & workshops',
    line: 'UI/UX courses, critiques and talks for design students and product teams.',
    get: ['Courses and lectures', 'Hands-on workshops', 'Design critiques'],
    who: 'Colleges and teams. I teach UI/UX at PCPS College and Techspire College.',
    Art: TeachArt,
  },
]

export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="section-y scroll-mt-20 rounded-t-[32px] bg-black text-white sm:rounded-t-[44px]">
      <div className="wrap">
        <SectionHead dark id="services-title" title="Ways we can work together." lead="Pick what you need. I can take a screen from the first conversation to the shipped build." />
        <TabsPrimitive.Root defaultValue={needs[0].id} className="mt-12 lg:mt-16">
          <TabsPrimitive.List aria-label="What you need" className="flex w-fit max-w-full flex-wrap gap-1 rounded-[24px] bg-white/10 p-1">
            {needs.map(n => (
              <TabsPrimitive.Trigger
                key={n.id}
                value={n.id}
                className="press type-meta h-11 shrink-0 rounded-full px-3 text-white/80 outline-none focus-visible:ring-2 focus-visible:ring-white data-[state=active]:bg-white data-[state=active]:text-ink sm:px-5"
              >
                {n.tab}
              </TabsPrimitive.Trigger>
            ))}
          </TabsPrimitive.List>
          {needs.map(n => (
            <TabsPrimitive.Content key={n.id} value={n.id} className="mt-6 outline-none focus-visible:ring-2 focus-visible:ring-white">
              <div className={`grid min-h-[460px] overflow-hidden rounded-[24px] text-ink md:grid-cols-2 ${n.ground}`}>
                <div className="flex flex-col p-7 max-sm:pr-12 sm:p-10">
                  <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-white text-brand">
                    <n.icon size={22} strokeWidth={1.75} />
                  </span>
                  <h3 className="type-h3 mt-8">{n.title}</h3>
                  <p className="type-body mt-3">{n.line}</p>
                  <ul className="mt-6 grid gap-2.5">
                    {n.get.map(item => (
                      <li key={item} className="type-small flex items-center gap-2.5">
                        <Check size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-brand" /> {item}
                      </li>
                    ))}
                  </ul>
                  <p className="type-small mt-6 mb-8">{n.who}</p>
                  <a href={`mailto:${contact.email}?subject=${encodeURIComponent(n.title)}`} className="press group mt-auto inline-flex h-12 w-fit items-center gap-1.5 rounded-full bg-ink px-6 text-[15px] font-semibold text-white">
                    Start a project
                    <ArrowUpRight size={17} strokeWidth={1.75} aria-hidden="true" className="transition-transform duration-150 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-0.5" />
                  </a>
                </div>
                <div aria-hidden="true" className="relative hidden min-h-[320px] md:block"><n.Art /></div>
              </div>
            </TabsPrimitive.Content>
          ))}
        </TabsPrimitive.Root>
      </div>
    </section>
  )
}

/* ---------- Small drawings of each kind of work (decorative) ---------- */

function ResearchArt() {
  const notes = ['-rotate-3 top-[14%] left-[10%]', 'rotate-2 top-[20%] left-[42%]', '-rotate-1 top-[46%] left-[22%]']
  return (
    <>
      {notes.map(position => (
        <div key={position} className={`absolute w-[34%] rounded-[6px] bg-white p-3 shadow-[0_10px_24px_-14px_rgba(0,0,0,0.35)] ${position}`}>
          <span className="block h-1.5 w-3/4 rounded-full bg-ink/70" />
          <span className="mt-2 block h-1.5 w-full rounded-full bg-ink/20" />
          <span className="mt-1.5 block h-1.5 w-2/3 rounded-full bg-ink/20" />
        </div>
      ))}
      <div className="absolute inset-x-[10%] bottom-[12%] flex items-center gap-2">
        {[0, 1, 2].map(i => (
          <div key={i} className="contents">
            {i > 0 && <span className="h-px flex-1 bg-ink/30" />}
            <span className="h-9 w-16 rounded-[8px] border border-ink/20 bg-white" />
          </div>
        ))}
      </div>
    </>
  )
}

function DesignArt() {
  // Kshitiz's own Figma home screen (HomeScreen draws at 280 × 600), on a phone cropped by the panel edge.
  return (
    <div className="absolute top-[10%] left-1/2 h-[600px] w-[300px] -translate-x-1/2 origin-top scale-[0.82] rounded-[44px] bg-[#1d1d1f] p-[10px] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.5)]">
      <div className="size-full overflow-hidden rounded-[34px] bg-white grayscale"><HomeScreen /></div>
    </div>
  )
}

function BuildArt() {
  const lines = [40, 70, 55, 30, 62, 48, 26, 58]
  return (
    <div className="absolute inset-y-[12%] right-0 left-[8%] overflow-hidden rounded-l-[14px] bg-[#1e1e1e] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.5)]">
      <div className="flex h-8 items-center gap-1.5 bg-[#2d2d2d] px-3">
        {[0, 1, 2].map(i => <span key={i} className="size-2.5 rounded-full bg-white/40" />)}
        <span className="ml-3 text-[11px] text-white/50">Dashboard.tsx</span>
      </div>
      <div className="grid gap-2.5 p-5">
        {lines.map((width, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="w-4 text-right text-[10px] text-white/25 tabular-nums">{i + 1}</span>
            <span className={`h-1.5 rounded-full ${i % 3 === 1 ? 'bg-brand' : 'bg-white/45'}`} style={{ width: `${width}%`, marginLeft: `${(i % 3) * 6}%` }} />
          </div>
        ))}
      </div>
    </div>
  )
}

function TeachArt() {
  return (
    <div className="absolute inset-x-[10%] top-[16%] aspect-[16/10] rounded-[12px] bg-white p-[6%] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.4)]">
      <span className="block h-2.5 w-1/2 rounded-full bg-ink" />
      <span className="mt-2 block h-1.5 w-1/3 rounded-full bg-ink/25" />
      <div className="mt-[10%] flex items-center gap-2">
        {['Problem', 'Flow', 'Screen'].map((label, i) => (
          <div key={label} className="contents">
            {i > 0 && <span className="h-px flex-1 bg-ink/30" />}
            <span className="rounded-[8px] border border-ink/15 bg-[#f5f5f7] px-3 py-2 text-[12px] font-medium text-ink-2">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
