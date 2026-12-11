import { useRef, type ComponentType, type ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { ArrowDown, Bag2, Cloud, Heart, Lock1, Task, Video, Weight, type IconProps } from 'iconsax-react'
import SectionHead from './SectionHead'
import { useSize } from './canvas'
import { vault, type VaultIcon, type VaultItem } from '@/data/sections'
import { person } from '@/data/site'
import { useMedia } from '@/lib/useMedia'

const icons: Record<VaultIcon, ComponentType<IconProps>> = {
  cloud: Cloud,
  video: Video,
  gym: Weight,
  task: Task,
  bag: Bag2,
  heart: Heart,
  lock: Lock1,
}

function CardBody({ item }: { item: VaultItem }) {
  const Icon = icons[item.icon]
  const body = (
    <>
      <Icon size={20} color="currentColor" variant="Linear" className="text-ink-3" />
      <p className="mt-auto text-[15px] leading-tight font-semibold tracking-[-0.01em] text-ink">{item.title}</p>
      <p className="mt-1 text-[12px] leading-snug text-ink-3">{item.detail}</p>
      <p className="mt-2.5 text-[11px] font-medium text-brand">{item.tag}</p>
    </>
  )
  const cls = 'flex h-full flex-col rounded-[18px] bg-white p-3 text-left sm:p-4'
  return item.href ? (
    <a href={item.href} className={`${cls} outline-offset-4`}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  )
}

/* One card's path out of the folder: rest inside, then rise and fan to its slot on the arc. */
function FanCard({ item, i, n, progress, spread }: { item: VaultItem; i: number; n: number; progress: MotionValue<number>; spread: number }) {
  const off = i - (n - 1) / 2
  const start = 0.3 + Math.abs(off) * 0.035 // centre card leaves first, the fan opens outward
  const t = useTransform(progress, [start, start + 0.32], [0, 1], { clamp: true })
  const x = useTransform(t, [0, 1], [off * 6, off * spread])
  const y = useTransform(t, [0, 1], [24, -250 + Math.abs(off) * 24])
  const rotate = useTransform(t, [0, 1], [off * 1.5, off * 5])

  return (
    <motion.div className="absolute top-[56px] left-1/2 -ml-[82px] h-[150px] w-[164px]" style={{ x, y, rotate, zIndex: 10 - Math.abs(Math.round(off)) }}>
      <motion.div
        className="h-full"
        whileHover={{ y: -12, scale: 1.04, transition: { type: 'spring', duration: 0.35, bounce: 0.2 } }}
      >
        <CardBody item={item} />
      </motion.div>
    </motion.div>
  )
}

function Folder({ coverAngle, hintOpacity, children }: { coverAngle?: MotionValue<number>; hintOpacity?: MotionValue<number>; children?: ReactNode }) {
  return (
    <div className="relative h-[300px] w-full [perspective:1200px]">
      {/* Back panel with its tab */}
      <div className="absolute top-0 left-0 h-7 w-[38%] rounded-t-[14px] bg-[#1d1d1f]" />
      <div className="absolute inset-x-0 top-6 bottom-0 rounded-[18px] rounded-tl-none bg-[#1d1d1f] ring-1 ring-white/10" />
      {children}
      {/* Front cover, hinged on its bottom edge */}
      <motion.div
        className="absolute inset-x-0 top-[40px] bottom-0 z-20 flex flex-col justify-end rounded-[18px] border border-white/15 bg-[#3a3a3c] p-6 [transform-origin:50%_100%] [transform-style:preserve-3d]"
        style={coverAngle ? { rotateX: coverAngle } : { rotateX: -30 }}
      >
        <p className="text-[21px] font-semibold tracking-[-0.01em] text-white">Project Vault</p>
        <p className="mt-1 text-[14px] text-[#cccccc] tabular-nums">{person.projects.replace('Projects', 'shipped and built works')}</p>
        {hintOpacity && (
          <motion.p className="mt-4 flex items-center gap-1.5 text-[12px] text-[#cccccc]" style={{ opacity: hintOpacity }}>
            <ArrowDown size={14} color="currentColor" variant="Linear" />
            Scroll to open
          </motion.p>
        )}
      </motion.div>
    </div>
  )
}

export default function ProjectFolder() {
  const desktop = useMedia('(min-width: 900px)')
  const reduce = useReducedMotion()
  const animated = desktop && !reduce

  return (
    <section aria-labelledby="vault-title" className="overflow-x-clip bg-tile text-white">
      {animated ? <ScrollVault /> : <StaticVault />}
    </section>
  )
}

/* Desktop: native scroll drives a sticky stage. No hijacking, just a tall section. */
function ScrollVault() {
  const ref = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const { w } = useSize(stage)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const coverAngle = useTransform(scrollYProgress, [0.06, 0.34], [0, -58], { clamp: true })
  const hintOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0])
  const spread = Math.max(90, Math.min(180, (w - 202) / (vault.length - 1)))

  return (
    <div ref={ref} className="relative h-[280vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-[calc(52px+3.5rem)] pb-[6vh]">
        <div className="mx-auto w-full max-w-[1320px] px-10">
          <SectionHead
            id="vault-title"
            dark
            title="More from the vault"
            lead="Private builds and client work. Hover a card to pull it forward."
          />
        </div>
        <div ref={stage} className="relative mx-auto mt-auto w-full max-w-[1320px] px-10">
          <div className="mx-auto w-[min(560px,70%)]">
            <Folder coverAngle={coverAngle} hintOpacity={hintOpacity}>
              {vault.map((item, i) => (
                <FanCard key={item.title} item={item} i={i} n={vault.length} progress={scrollYProgress} spread={spread} />
              ))}
            </Folder>
          </div>
        </div>
      </div>
    </div>
  )
}

/* Phones and reduced motion: the folder rests open and its cards sit in a readable grid. */
function StaticVault() {
  const reduce = useReducedMotion()
  return (
    <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8">
      <SectionHead id="vault-title" dark title="More from the vault" lead="Private builds and client work." />
      <div className="mx-auto mt-12 max-w-[420px]">
        <Folder />
      </div>
      <motion.ul
        className="relative z-30 mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, margin: '-60px' }}
        variants={{ shown: { transition: { staggerChildren: 0.05 } } }}
      >
        {vault.map((item) => (
          <motion.li
            key={item.title}
            className="min-h-[150px]"
            variants={{
              hidden: { opacity: 0, y: reduce ? 0 : 16 },
              shown: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.23, 1, 0.32, 1] } },
            }}
          >
            <CardBody item={item} />
          </motion.li>
        ))}
      </motion.ul>
    </div>
  )
}
