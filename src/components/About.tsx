import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { Camera, Code2, Files, Frame, Gamepad2, GitBranch, Hash, MousePointer2, Mountain, PenTool, Play, Search, Square, Type, type LucideIcon } from 'lucide-react'
import { useScrub } from '@/lib/useScrub'
import { clips, postcards } from '@/data/about-media'
import { person, timeline } from '@/data/site'
import SectionHead from './SectionHead'

/*
 * About (Kshitiz 2026-12-11): four separate parts, each shown in the tool that side of him lives in.
 * Design → a Figma canvas. Vibe coding → a VS Code window. Travel → postcards (his photos). Gaming → a clip player (his clips).
 * Every scene is scroll-linked (transform / opacity only) and builds up as it scrolls into view. Static under reduced motion.
 */

const career = timeline.filter(entry => entry.dates || entry.role === 'UI/UX Lecturer' || entry.role === 'Computing')

export default function About() {
  const still = useReducedMotion() ?? false
  return (
    <section id="about" aria-labelledby="about-title" className="relative scroll-mt-20 overflow-x-clip bg-canvas px-5 pt-16 pb-24 text-ink sm:px-8 lg:pt-28 lg:pb-36">
      <div className="mx-auto max-w-[1180px]">
        <SectionHead
          id="about-title"
          title="About me"
          lead={`I’m ${person.name}, a Senior UI/UX Designer and Lecturer based in ${person.location}. Four sides of me, each in the tool it lives in.`}
        />

        <div className="mt-16 grid gap-28 lg:mt-24 lg:gap-40">
          <Part id="about-designer" Icon={PenTool} label="UI/UX design" title="Senior UI/UX Designer and Lecturer" still={still}
            detail="I design software for fintech, enterprise, and consumer teams. At PCPS College and Techspire College, I teach students how to go from a user problem to a working interface.">
            {p => <FigmaScene p={p} />}
          </Part>
          <Part id="about-engineer" Icon={Code2} label="Vibe coding" title="From design to working UI" still={still} flip
            detail="My path into design started with HTML, CSS, and JavaScript. Today I use React, TypeScript, and AI-assisted coding to build and test the interfaces I design. This site is one of them.">
            {p => <CodeScene p={p} />}
          </Part>
          <Part id="photography" Icon={Camera} label="Travel" title="Postcards from the road" still={still}
            detail="I take photos while travelling and on rides and treks. It’s another way to practise framing, working with light, and deciding what belongs in the frame.">
            {p => <Postcards p={p} />}
          </Part>
          <Part id="about-gamer" Icon={Gamepad2} label="Gaming" title="In game, I’m @Gunsel" still={still} flip
            detail="I mainly play Apex Legends and Valorant. I pay attention to what a HUD makes easy to read and how quickly a ping gets the right information to teammates.">
            {p => <ClipPlayer p={p} />}
          </Part>
        </div>

        <Timeline still={still} />
      </div>
    </section>
  )
}

/** One side of Kshitiz: words on one side, its scene on the other. The scene gets a 0→1 progress as it scrolls into view. */
function Part({ id, Icon, label, title, detail, flip, still, children }: {
  id: string; Icon: LucideIcon; label: string; title: string; detail: string; flip?: boolean; still: boolean
  children: (p: MotionValue<number>) => ReactNode
}) {
  const row = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: row, offset: ['start end', 'center 45%'] })
  const done = useMotionValue(1)
  const p = still ? done : scrollYProgress
  const rise = useTransform(p, [0, 0.6], [90, 0])
  const grow = useTransform(p, [0, 0.6], [0.92, 1])
  return (
    <article id={id} aria-labelledby={`${id}-title`} className={`grid scroll-mt-24 items-center gap-10 lg:gap-16 ${flip ? "lg:grid-cols-[minmax(0,1.28fr)_minmax(0,0.72fr)]" : "lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]"}`}>
      <div className={flip ? 'lg:order-last' : undefined}>
        <p className="flex items-center gap-2 text-[15px] font-medium text-ink-2">
          <Icon size={16} strokeWidth={1.75} aria-hidden="true" /> {label}
        </p>
        <h3 id={`${id}-title`} className="mt-4 text-[clamp(1.875rem,3.4vw,3rem)] leading-[1.02] font-bold tracking-[-0.045em] text-balance">{title}</h3>
        <p className="mt-4 max-w-[42ch] text-[17px] leading-[1.5] text-ink-2">{detail}</p>
      </div>
      <motion.figure ref={row} className="m-0 will-change-transform" style={{ y: rise, scale: grow }}>
        {children(p)}
      </motion.figure>
    </article>
  )
}

/* ─── Design: a Figma canvas ───────────────────────────────────────────────────────────────────── */

const layers = ['Top bar', 'KPI cards', 'Activity chart', 'Bottom nav']
// Scroll steps for the selection: one layer after another, from the moment the scene is mostly in.
const step = (i: number) => [0.3 + i * 0.16, 0.36 + i * 0.16] as const

function FigmaScene({ p }: { p: MotionValue<number> }) {
  // The cursor visits each selected layer (positions are % of the canvas).
  const cx = useScrub(p, [0.2, 0.36, 0.52, 0.68, 0.84], ['70%', '46%', '46%', '50%', '46%'])
  const cy = useScrub(p, [0.2, 0.36, 0.52, 0.68, 0.84], ['80%', '18%', '36%', '58%', '84%'])
  return (
    <Window className="bg-[#f5f5f5]" label="Figma-style canvas, redrawn: a phone home screen with one layer selected at a time">
      <div className="flex h-9 shrink-0 items-center gap-3 bg-[#2c2c2c] px-3 text-white/70">
        {[MousePointer2, Frame, Square, PenTool, Type].map((I, i) => (
          <I key={i} size={14} strokeWidth={1.75} className={i === 0 ? 'text-white' : undefined} />
        ))}
        <span className="mx-auto text-[11px] text-white/60">Mobile UI <span className="text-white/35">/</span> Home</span>
        <span className="grid size-5 place-items-center rounded-full bg-[#0d99ff] text-[10px] font-semibold text-white">K</span>
        <span className="rounded-[5px] bg-[#0d99ff] px-2 py-0.5 text-[10px] font-semibold text-white">Share</span>
      </div>
      <div className="flex min-h-0 flex-1 text-[11px] text-[#333]">
        <div className="hidden w-[22%] shrink-0 border-r border-black/10 bg-white p-2.5 sm:block">
          <p className="font-semibold">Layers</p>
          <p className="mt-2 flex items-center gap-1.5 text-[#333]"><Hash size={11} strokeWidth={1.75} /> Home · Light</p>
          <ul className="mt-1">
            {layers.map((name, i) => <Layer key={name} name={name} index={i} p={p} />)}
          </ul>
        </div>
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <p className="absolute top-[5%] left-[31%] text-[10px] text-[#888]">Home · Light</p>
          <div className="absolute top-[10%] bottom-[-8%] left-[31%] w-[38%] rounded-[14px] bg-white p-[4%] shadow-[0_8px_30px_-12px_rgba(0,0,0,0.25)]">
            <Selectable index={0} p={p} className="h-[7%] rounded-[4px]">
              <div className="flex h-full items-center justify-between"><span className="h-1.5 w-1/3 rounded-full bg-[#1d1d1f]" /><span className="size-3 rounded-full bg-[#e8e8ed]" /></div>
            </Selectable>
            <Selectable index={1} p={p} className="mt-[6%] grid h-[17%] grid-cols-2 gap-[6%]">
              {['#dcecfb', '#fde0ec'].map(c => <span key={c} className="rounded-[6px]" style={{ background: c }} />)}
            </Selectable>
            <Selectable index={2} p={p} className="mt-[6%] flex h-[26%] items-end gap-[5%] rounded-[6px] bg-[#f5f5f7] p-[5%]">
              {[40, 65, 50, 85, 60, 75, 45].map((h, i) => <span key={i} className="flex-1 rounded-t-[2px] bg-[#0066cc]" style={{ height: `${h}%`, opacity: i === 3 ? 1 : 0.35 }} />)}
            </Selectable>
            <div className="mt-[6%] grid gap-[4%]">
              {[0, 1].map(i => <span key={i} className="h-3 rounded-[4px] bg-[#f5f5f7]" />)}
            </div>
            <Selectable index={3} p={p} className="absolute inset-x-[4%] bottom-[10%] flex h-[7%] items-center justify-around rounded-[6px] bg-[#f5f5f7]">
              {[0, 1, 2, 3].map(i => <span key={i} className={`size-2 rounded-full ${i ? 'bg-[#c7c7cc]' : 'bg-[#1d1d1f]'}`} />)}
            </Selectable>
          </div>
          {/* A component sheet beside the screen */}
          <div className="absolute top-[14%] left-[74%] hidden w-[22%] gap-2 md:grid">
            <span className="h-4 rounded-full bg-[#1d1d1f]" />
            <span className="h-4 rounded-full border border-[#1d1d1f]" />
            <div className="flex gap-1">{['#0066cc', '#c22c76', '#4f7a12', '#5b45c9'].map(c => <span key={c} className="size-3 rounded-full" style={{ background: c }} />)}</div>
          </div>
          <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ x: cx, y: cy }}>
            <MousePointer2 size={16} strokeWidth={1.75} className="fill-[#0d99ff] text-white" />
            <span className="ml-3 inline-block rounded-[4px] bg-[#0d99ff] px-1.5 py-0.5 text-[10px] font-medium text-white">Kshitiz</span>
          </motion.div>
        </div>
        <div className="hidden w-[22%] shrink-0 border-l border-black/10 bg-white p-2.5 md:block">
          <p className="font-semibold">Design</p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-[#666] tabular-nums">
            <dt>W</dt><dd className="text-[#333]">430</dd>
            <dt>H</dt><dd className="text-[#333]">932</dd>
            <dt>Layout</dt><dd className="text-[#333]">Vertical · 16</dd>
            <dt>Fill</dt><dd className="flex items-center gap-1 text-[#333]"><span className="size-2.5 rounded-[2px] border border-black/10 bg-[#f5f5f7]" />F5F5F7</dd>
            <dt>Font</dt><dd className="text-[#333]">Inter</dd>
          </dl>
        </div>
      </div>
    </Window>
  )
}

function Layer({ name, index, p }: { name: string; index: number; p: MotionValue<number> }) {
  const opacity = useStep(p, index)
  return (
    <li className="relative mt-0.5 rounded-[4px] py-1 pl-5">
      <motion.span aria-hidden="true" className="absolute inset-0 rounded-[4px] bg-[#e5f4ff]" style={{ opacity }} />
      <span className="relative">{name}</span>
    </li>
  )
}

function Selectable({ index, p, className, children }: { index: number; p: MotionValue<number>; className: string; children: ReactNode }) {
  const opacity = useStep(p, index)
  return (
    <div className={`relative ${className}`}>
      {children}
      <motion.span aria-hidden="true" className="pointer-events-none absolute -inset-[3px] border-[1.5px] border-[#0d99ff]" style={{ opacity }}>
        {['-top-[3px] -left-[3px]', '-top-[3px] -right-[3px]', '-bottom-[3px] -left-[3px]', '-bottom-[3px] -right-[3px]'].map(pos => (
          <span key={pos} className={`absolute size-[5px] border border-[#0d99ff] bg-white ${pos}`} />
        ))}
      </motion.span>
    </div>
  )
}

/** On during its own step, off when the next starts; the last one stays on. */
function useStep(p: MotionValue<number>, i: number) {
  const [a, b] = step(i)
  const last = i === layers.length - 1
  return useScrub(p, last ? [a, b] : [a, b, step(i + 1)[0], step(i + 1)[1]], last ? [0, 1] : [0, 1, 1, 0])
}

/* ─── Vibe coding: a VS Code window ───────────────────────────────────────────────────────────── */

const K = '#c586c0', S = '#569cd6', F = '#dcdcaa', V = '#9cdcfe', T = '#4ec9b0', N = '#b5cea8', P = '#d4d4d4', C = '#6a9955'
// The real ProjectCard pattern from this site, trimmed. [text, colour] per token.
const code: [string, string][][] = [
  [['// Each card rises into place as you scroll', C]],
  [['export ', K], ['function ', S], ['ProjectCard', F], ['({ ', P], ['project', V], [' }) {', P]],
  [['  const ', S], ['{ ', P], ['scrollYProgress', V], [' } = ', P], ['useScroll', F], ['({ ', P], ['target', V], [': ', P], ['card', V], [' })', P]],
  [['  const ', S], ['y', V], [' = ', P], ['useTransform', F], ['(', P], ['scrollYProgress', V], [', [', P], ['0', N], [', ', P], ['1', N], ['], [', P], ['60', N], [', ', P], ['0', N], ['])', P]],
  [['  return ', K], ['(', P]],
  [['    <', S], ['motion.li', T], [' style', V], ['={{ ', P], ['y', V], [' }}>', P]],
  [['      <', S], ['Thumb', T], [' shot', V], ['={', P], ['project', V], ['.', P], ['shot', V], ['} />', P]],
  [['      <', S], ['h3', S], ['>{', P], ['project', V], ['.', P], ['name', V], ['}</', P], ['h3', S], ['>', P]],
  [['    </', S], ['motion.li', T], ['>', P]],
  [['  )', P]],
  [['}', P]],
]

function CodeScene({ p }: { p: MotionValue<number> }) {
  const ready = useScrub(p, [0.82, 0.88], [0, 1])
  return (
    <Window className="bg-[#1f1f1f] font-mono" label="VS Code-style editor, redrawn: the scroll animation code behind this site, typed line by line">
      <div className="flex h-8 shrink-0 items-center justify-center bg-[#181818] text-[11px] text-white/55">ProjectCard.tsx · Testing Portfolio</div>
      <div className="flex min-h-0 flex-1 text-[11px]">
        <div className="flex w-10 shrink-0 flex-col items-center gap-4 bg-[#181818] pt-3 text-white/40">
          <Files size={16} strokeWidth={1.75} className="text-white/85" /><Search size={16} strokeWidth={1.75} /><GitBranch size={16} strokeWidth={1.75} />
        </div>
        <div className="hidden w-[24%] shrink-0 border-r border-white/5 bg-[#181818] px-2 pt-2 text-white/60 sm:block">
          <p className="text-[10px] tracking-wide text-white/40">EXPLORER</p>
          <ul className="mt-2 grid gap-1">
            <li>src</li>
            <li className="pl-3">components</li>
            {['About.tsx', 'Hero.tsx', 'ProjectCard.tsx', 'Services.tsx'].map(f => (
              <li key={f} className={`rounded-[3px] pl-6 ${f === 'ProjectCard.tsx' ? 'bg-[#37373d] text-white' : ''}`}>{f}</li>
            ))}
            <li className="pl-3">lib</li>
            <li className="pl-6">useScrub.ts</li>
          </ul>
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-8 shrink-0 items-end bg-[#181818]">
            <span className="flex h-full items-center border-t border-[#0078d4] bg-[#1f1f1f] px-3 text-white/85">ProjectCard.tsx</span>
          </div>
          <ol className="min-h-0 flex-1 overflow-hidden py-2 leading-[1.75]">
            {code.map((tokens, i) => <CodeLine key={i} tokens={tokens} index={i} p={p} />)}
          </ol>
          <div className="h-[24%] shrink-0 border-t border-white/10 px-3 py-2 text-white/70">
            <p className="text-[10px] tracking-wide text-white/40">TERMINAL</p>
            <p className="mt-1.5"><span className="text-[#4ec9b0]">&gt;</span> npm.cmd run dev</p>
            <motion.p className="mt-0.5" style={{ opacity: ready }}><span className="text-[#4ec9b0]">VITE</span> ready · <span className="text-[#9cdcfe]">http://localhost:5173/</span></motion.p>
          </div>
        </div>
      </div>
    </Window>
  )
}

function CodeLine({ tokens, index, p }: { tokens: [string, string][]; index: number; p: MotionValue<number> }) {
  const at = 0.18 + index * 0.055
  const opacity = useScrub(p, [at, at + 0.04], [0, 1])
  const x = useTransform(p, [at, at + 0.04], [-6, 0])
  return (
    <motion.li className="flex whitespace-pre" style={{ opacity, x }}>
      <span className="w-9 shrink-0 pr-3 text-right text-white/25 tabular-nums">{index + 1}</span>
      <span>{tokens.map(([text, color], j) => <span key={j} style={{ color }}>{text}</span>)}</span>
    </motion.li>
  )
}

/* ─── Travel: postcards ───────────────────────────────────────────────────────────────────────── */

// Where each card lands when the stack fans out (x / y as % of the card, rotate in degrees). Front card last.
const fan = [
  { x: '-30%', y: '-6%', r: -9 },
  { x: '28%', y: '-10%', r: 7 },
  { x: '0%', y: '10%', r: -2 },
]

function Postcards({ p }: { p: MotionValue<number> }) {
  return (
    <div className="relative aspect-[16/11] overflow-hidden rounded-[20px] bg-studio">
      {postcards.slice(0, 3).map((card, i) => <Postcard key={i} card={card} index={i} p={p} />)}
    </div>
  )
}

function Postcard({ card, index, p }: { card: (typeof postcards)[number]; index: number; p: MotionValue<number> }) {
  const { x, y, r } = fan[index]
  const tx = useScrub(p, [0.25, 0.85], ['0%', x])
  const ty = useScrub(p, [0.25, 0.85], ['0%', y])
  const rotate = useTransform(p, [0.25, 0.85], [index * 2 - 2, r])
  return (
    <motion.div
      className="absolute top-1/2 left-1/2 -mt-[18%] -ml-[27%] grid aspect-[3/2] w-[54%] grid-cols-[1.15fr_1fr] gap-[4%] bg-[#fbf8f1] p-[3%] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)] will-change-transform"
      style={{ x: tx, y: ty, rotate }}
    >
      {card.src
        ? <img src={card.src} alt={card.alt} width={600} height={600} loading="lazy" className="size-full object-cover" />
        : (
          <div className="grid size-full place-items-center bg-[#ebe5d6] text-center text-[#8a7f66]">
            <span className="grid justify-items-center gap-1 text-[11px]"><Camera size={18} strokeWidth={1.75} aria-hidden="true" />Photo coming soon</span>
          </div>
        )}
      <div className="relative flex flex-col">
        <span aria-hidden="true" className="ml-auto grid aspect-[4/5] w-[30%] place-items-center border border-dashed border-[#c9bfa6] text-[#b3a789]">
          <Mountain size={14} strokeWidth={1.75} />
        </span>
        <span aria-hidden="true" className="absolute top-[4%] right-[22%] aspect-square w-[26%] rounded-full border border-[#c9bfa6]/70" />
        <span className="mt-auto text-[11px] text-[#5c5444] italic">{card.place ?? 'From Kshitiz'}</span>
        {[0, 1, 2].map(i => <span key={i} aria-hidden="true" className="mt-[9%] h-px bg-[#d8cfba]" />)}
      </div>
    </motion.div>
  )
}

/* ─── Gaming: a clip player ───────────────────────────────────────────────────────────────────── */

function ClipPlayer({ p }: { p: MotionValue<number> }) {
  const [active, setActive] = useState(0)
  const clip = clips[active]
  const video = useRef<HTMLVideoElement>(null)
  const shown = useInView(video, { amount: 0.4 })
  const scrub = useTransform(p, [0.2, 1], [0.08, 0.62])
  // Play only while on screen.
  useEffect(() => {
    const v = video.current
    if (!v) return
    if (shown) v.play().catch(() => {})
    else v.pause()
  }, [shown, clip.src])

  return (
    <div>
      <div className="relative aspect-video overflow-hidden rounded-[20px] bg-[#0b0b0f] text-white">
        {clip.src
          ? <video ref={video} key={clip.src} src={clip.src} poster={clip.poster} muted loop playsInline preload="metadata" className="size-full object-cover" aria-label={`${clip.game} clip by Kshitiz`} />
          : (
            <div className="grid size-full place-items-center text-center">
              <span className="grid justify-items-center gap-3">
                <span className="grid size-14 place-items-center rounded-full bg-white/10"><Play size={22} strokeWidth={1.75} aria-hidden="true" className="ml-0.5" /></span>
                <span className="text-[13px] text-white/60">{clip.game} clip coming soon</span>
              </span>
            </div>
          )}
        {/* HUD: name tag, corner brackets, a timeline that follows your scroll */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <p className="absolute top-4 left-5 text-[12px] font-semibold tracking-wide">@Gunsel <span className="font-normal text-white/50">· {clip.game}</span></p>
          {['top-3 left-3 border-t-2 border-l-2', 'top-3 right-3 border-t-2 border-r-2', 'bottom-3 left-3 border-b-2 border-l-2', 'bottom-3 right-3 border-b-2 border-r-2'].map(c => (
            <span key={c} className={`absolute size-5 border-white/40 ${c}`} />
          ))}
          <span className="absolute inset-x-5 bottom-5 h-[3px] overflow-hidden rounded-full bg-white/15">
            <motion.span className="absolute inset-0 origin-left bg-white" style={{ scaleX: clip.src ? 0 : scrub }} />
          </span>
        </div>
      </div>
      <div role="tablist" aria-label="Choose a clip" className="mt-4 flex gap-2">
        {clips.map((c, i) => (
          <button
            key={c.game}
            type="button"
            role="tab"
            aria-selected={active === i}
            onClick={() => setActive(i)}
            className="press h-10 rounded-full border border-hairline px-4 text-[14px] font-medium text-ink-2 hover:border-ink/30 aria-selected:border-ink aria-selected:bg-ink aria-selected:text-white"
          >
            {c.game}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ─── Shared ──────────────────────────────────────────────────────────────────────────────────── */

function Window({ className, label, children }: { className: string; label: string; children: ReactNode }) {
  return (
    <div role="img" aria-label={label} className={`flex aspect-[16/10] flex-col overflow-hidden rounded-[16px] border border-black/10 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)] ${className}`}>
      {children}
    </div>
  )
}

/*
 * Experience (Kshitiz 2026-12-11: "this also needs work"). The heading holds on the left while the roles scroll past; each
 * role lights up from grey as it reaches the reading line. Start year big on the left; undated roles show their kind instead.
 */
function Timeline({ still }: { still: boolean }) {
  return (
    <div className="mt-28 grid gap-8 lg:mt-40 lg:grid-cols-[17rem_1fr] lg:gap-12">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <h3 className="text-[clamp(1.875rem,3.4vw,3rem)] leading-[1.02] font-bold tracking-[-0.045em]">Experience &amp; education</h3>
        <p className="mt-3 text-[15px] text-ink-2">Designing, building and teaching since 2021.</p>
      </div>
      <ol className="border-t border-hairline">
        {career.map((entry, i) => <Role key={(entry.org ?? '') + entry.role + i} entry={entry} still={still} />)}
      </ol>
    </div>
  )
}

function Role({ entry: { role, org, dates }, still }: { entry: (typeof career)[number]; still: boolean }) {
  const row = useRef<HTMLLIElement>(null)
  const { scrollYProgress } = useScroll({ target: row, offset: ['start 88%', 'start 58%'] })
  const opacity = useScrub(scrollYProgress, [0, 1], [0.22, 1])
  const y = useTransform(scrollYProgress, [0, 1], [28, 0])
  const year = dates?.match(/\d{4}/)?.[0]
  const kind = role.includes('Lecturer') ? 'Teaching' : role === 'Computing' ? 'Education' : 'Work'
  return (
    <motion.li ref={row} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-5 border-b border-hairline py-6 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:gap-x-8 lg:py-8" style={still ? undefined : { opacity, y }}>
      <p className={year ? 'text-[clamp(1.5rem,2.6vw,2.25rem)] leading-none font-semibold tracking-[-0.04em] tabular-nums' : 'pt-1.5 text-[15px] font-medium text-ink-2'}>{year ?? kind}</p>
      <div>
        <p className="text-[clamp(1.25rem,1.9vw,1.625rem)] leading-tight font-semibold tracking-[-0.03em]">{role}</p>
        {org && <p className="mt-1 text-[15px] text-ink-2">{org}</p>}
      </div>
      {dates && <p className="col-start-2 mt-2 text-[14px] text-ink-3 tabular-nums sm:col-start-3 sm:mt-1.5">{dates}</p>}
    </motion.li>
  )
}
