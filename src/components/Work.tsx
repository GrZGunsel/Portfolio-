import { useRef } from 'react'
import { motion, useReducedMotion, useScroll } from 'framer-motion'
import { ArrangeHorizontal, ArrowRight2, TickCircle, Warning2 } from 'iconsax-react'
import GuidePath from './GuidePath'
import SectionHead from './SectionHead'
import UnderwritingDemo from './UnderwritingDemo'
import { flagships, type Flagship } from '@/data/sections'

const ease = [0.23, 1, 0.32, 1] as const
const icon = { size: 18, color: 'currentColor', variant: 'Linear' } as const

const beats = [
  { key: 'friction', label: 'The friction', Icon: Warning2 },
  { key: 'tradeoff', label: 'The trade-off', Icon: ArrangeHorizontal },
  { key: 'shipped', label: 'The system', Icon: TickCircle },
] as const

function Chapter({ item }: { item: Flagship }) {
  const reduce = useReducedMotion()
  return (
    <article id={item.slug} className="grid scroll-mt-24 gap-8 border-t border-hairline pt-10 lg:grid-cols-12 lg:gap-10 lg:pt-14">
      {/* Title rail: sticks while its chapter scrolls past */}
      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-[calc(52px+2.5rem)]">
          <p className="text-[13px] text-ink-3 tabular-nums">
            {item.kind}
            {item.dates && <> · {item.dates}</>}
          </p>
          <h3 className="mt-2 text-[clamp(1.5rem,2.4vw,2.125rem)] leading-[1.12] font-semibold tracking-[-0.015em] text-ink">
            {item.title}
          </h3>
        </div>
      </div>

      <div className="lg:col-span-8">
        {/* Image reveal: the frame opens from a soft inset while the render settles from a slight zoom */}
        <motion.figure
          className={`overflow-hidden rounded-[18px] ${item.image.dark ? 'bg-[#0b0c0e]' : 'bg-[#e6e9ec]'}`}
          initial={reduce ? { opacity: 0 } : { clipPath: 'inset(6% 6% 6% 6% round 18px)', opacity: 0.4 }}
          whileInView={reduce ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0% round 18px)', opacity: 1 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.9, ease }}
        >
          <motion.img
            src={item.image.src}
            width={item.image.width}
            height={item.image.height}
            alt={item.image.alt}
            loading="lazy"
            decoding="async"
            className="block aspect-[16/9] h-auto w-full object-cover"
            initial={reduce ? false : { scale: 1.06 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true, margin: '-120px' }}
            transition={{ duration: 1.1, ease }}
          />
        </motion.figure>
        <p className="mt-2.5 text-[11px] text-ink-3">Simulated UI reconstruction · Real screenshots pending</p>

        <motion.ol
          className="mt-8 grid gap-6 sm:grid-cols-3"
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, margin: '-80px' }}
          variants={{ shown: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } } }}
        >
          {beats.map(({ key, label, Icon }) => (
            <motion.li
              key={key}
              variants={{
                hidden: { opacity: 0, y: reduce ? 0 : 10 },
                shown: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
              }}
            >
              <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                <Icon {...icon} className="text-ink-3" />
                {label}
              </p>
              <p className="mt-2 text-[15px] leading-[1.47] tracking-[-0.01em] text-ink-2">{item.story[key]}</p>
            </motion.li>
          ))}
        </motion.ol>
        {item.slug === 'fintech-los' && (
          <div className="mt-9">
            <UnderwritingDemo />
          </div>
        )}
      </div>
    </article>
  )
}

/* Overview row: one card per project, one real fact each, linking down to its full story. */
function Overview() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 90%', 'end 40%'] })
  return (
    <div ref={ref}>
      <div className="relative hidden h-16 lg:block">
        <GuidePath progress={scrollYProgress} className="inset-0" amp={22} />
      </div>
      <motion.ul
        className="mt-10 grid gap-5 md:grid-cols-3 lg:mt-4"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, margin: '-80px' }}
        variants={{ shown: { transition: { staggerChildren: 0.08 } } }}
      >
        {flagships.map((f) => (
          <motion.li
            key={f.slug}
            variants={{ hidden: { opacity: 0, y: reduce ? 0 : 24 }, shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }}
          >
            <a href={`#${f.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[18px] bg-white ring-1 ring-hairline">
              <div className={`relative overflow-hidden ${f.image.dark ? 'bg-[#0b0c0e]' : 'bg-[#e6e9ec]'}`}>
                <img
                  src={f.image.src}
                  width={f.image.width}
                  height={f.image.height}
                  alt=""
                  loading="lazy"
                  className="block aspect-[16/10] h-auto w-full object-cover transition-transform duration-500 ease-(--ease-out) group-hover:scale-[1.04] motion-reduce:transition-none"
                />
                <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[12px] text-ink tabular-nums">{f.dates ?? f.kind}</span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-[21px] leading-[1.19] font-semibold tracking-[-0.01em] text-ink">{f.title}</h3>
                <p className="mt-2 text-[15px] leading-[1.47] text-ink-3">{f.kind}</p>
                <div className="mt-auto border-t border-hairline pt-5">
                  {f.fact ? (
                    <p className="flex items-baseline gap-3">
                      <span className="text-[40px] leading-none font-semibold tracking-[-0.02em] text-ink tabular-nums">{f.fact.value}</span>
                      <span className="text-[14px] leading-snug text-ink-2">{f.fact.label}</span>
                    </p>
                  ) : (
                    <p className="text-[15px] leading-[1.47] text-ink-2">{f.story.shipped}</p>
                  )}
                  <span className="mt-4 inline-flex items-center gap-1 text-[15px] text-brand">
                    Read the story
                    <ArrowRight2 size={14} color="currentColor" variant="Linear" className="transition-transform duration-200 ease-(--ease-out) group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </a>
          </motion.li>
        ))}
      </motion.ul>
    </div>
  )
}

export default function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="bg-studio py-24 lg:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <SectionHead
          id="work-title"
          title="Selected work"
          lead="Three case studies across lending, digital identity, and campus life."
        />
        <Overview />
        <div className="mt-24 flex flex-col gap-16 lg:mt-32 lg:gap-24">
          {flagships.map((f) => (
            <Chapter key={f.slug} item={f} />
          ))}
        </div>
      </div>
    </section>
  )
}
