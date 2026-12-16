import { useEffect, useRef, type CSSProperties } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { person } from '@/data/site'
import ClayAvatar from './ClayAvatar'
import ContactSheet from './ContactSheet'
import { Button } from './ui/button'

// Thoughts that fly out of his head: work, teaching, and the life around it.
const words = [
  'auto layout', 'f/1.8', 'design tokens', '@Gunsel', '8pt grid', '<Button />', ':focus-visible', 'golden hour',
  'lecture notes', 'trail ride', 'useState()', 'ISO 400', 'Figma', 'WCAG AA', 'summit', 'UX critique',
]

// Spread the flight paths across the sides and below the head, never upward: words must not cross the headline (polish, 2026-12-10).
const flights = words.map((text, i) => {
  // (i * 7) % 16 walks the circle in big steps, so words launched one after another never share a path.
  // -8° (just above right) through straight down to ~188° (just above left); angles grow clockwise because screen y points down.
  // 122–176° is skipped: on 16:9–4:3 screens that path (stretched by the vw/vh flight) crosses the signature beside the portrait.
  const deg = -8 + (((i * 7) % words.length) / (words.length - 1)) * 142 + ((i * 37) % 11) - 5
  const angle = ((deg > 122 ? deg + 54 : deg) * Math.PI) / 180
  const reach = 0.78 + ((i * 53) % 9) / 40 // 0.78–1.0
  return {
    text,
    style: {
      '--x': `${(Math.cos(angle) * 50 * reach).toFixed(1)}vw`,
      '--y': `${(Math.sin(angle) * 46 * reach).toFixed(1)}vh`,
      '--r': `${((i * 7) % 21) - 10}deg`,
      '--dur': `${11 + ((i * 13) % 50) / 10}s`, // 11–15.9s
      '--delay': `${-(i * 0.93).toFixed(2)}s`, // negative: the loop is already full on the first frame
    } as CSSProperties,
  }
})

/** showAvatar: the clay avatar sits in the identity badge while the nav is hidden; on scroll it flies into the nav. */
// Each line settles into place without an animated filter over the large heading surface.
const EASE_OUT = [0.23, 1, 0.32, 1] as const
const zoomFrom = { opacity: 0, scale: 1.12 }
const zoomTo = { opacity: 1, scale: 1 }

/** entered: the intro has handed off, so the headline plays its arrival where the visitor can see it. */
export default function Hero({ showAvatar, entered, actionsReady, onWorkClick }: {
  showAvatar: boolean
  entered: boolean
  actionsReady: boolean
  onWorkClick: () => void
}) {
  const section = useRef<HTMLElement>(null)
  const still = useReducedMotion()
  // Scene 1 exit: the words lift away faster than the portrait, so the eye drops to the face and on to the credits.
  const { scrollYProgress: raw } = useScroll({ target: section, offset: ['start start', 'end start'] })
  // A plain JS copy: Framer otherwise hands opacity to a native scroll timeline, which misreads it here.
  const scrollYProgress = useTransform(raw, v => v)
  const textY = useTransform(scrollYProgress, [0.08, 1], [0, -96])
  const textOpacity = useTransform(scrollYProgress, [0.14, 0.66], [1, 0])
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, -40])
  // The thoughts dissolve first, so nothing drifts into the companies scene below.
  const wordsOpacity = useTransform(scrollYProgress, [0.04, 0.48], [1, 0])
  // The thought words run only while the hero is on screen.
  useEffect(() => {
    const el = section.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) delete el.dataset.offscreen; else el.dataset.offscreen = '' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section ref={section} id="top" aria-labelledby="hero-title" data-hero-entered={entered || undefined} className="relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-x-clip bg-canvas px-5 pt-[calc(2.5rem+env(safe-area-inset-top))] pb-[calc(2.5rem+env(safe-area-inset-bottom))] text-center text-ink sm:px-8">
      <motion.div className="relative z-10 flex flex-col items-center" style={still ? undefined : { y: textY, opacity: textOpacity }}>
        <div className="flex items-center gap-2.5">
          <span className="relative size-9 shrink-0">
            {showAvatar && <ClayAvatar className="size-9 ring-1 ring-black/10" />}
          </span>
          {/* The page's h1 is the full name (the main identity for search); it keeps the small label styling. */}
          <motion.h1 id="hero-title" className="text-sm font-semibold tracking-[-0.016em]"
            initial={still ? false : { opacity: 0, y: 10 }}
            animate={entered ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: still ? 0 : 0.65, ease: EASE_OUT }}>
            {person.name}
          </motion.h1>
        </div>
        <p className="mt-5 text-[clamp(2rem,4.4vw,3.75rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-balance">
          {['Clear interfaces,', 'designed and built to ship.'].map((line, i) => (
            <motion.span
              key={line}
              className={`block ${i ? 'text-ink-3' : ''}`}
              initial={still ? { opacity: 0 } : zoomFrom}
              animate={entered ? (still ? { opacity: 1 } : zoomTo) : undefined}
              transition={{ duration: still ? 0.3 : 1, delay: i * 0.12, ease: EASE_OUT }}
            >
              {line}
            </motion.span>
          ))}
        </p>
        {/* Two set lines rather than a wrapped paragraph, so the break always falls between the two thoughts. */}
        <motion.p
          className="mt-5 text-sm leading-[1.6] text-ink-3 sm:text-base"
          initial={{ opacity: 0, y: still ? 0 : 10 }}
          animate={entered ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: still ? 0 : 0.6, delay: still ? 0 : 0.45, ease: EASE_OUT }}
        >
          <span className="block">{person.role} &amp; Lecturer in {person.location}.</span>
          <span className="block">I design product UI, build it in code, and teach the craft to new designers.</span>
        </motion.p>
        <div inert={!actionsReady} className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Button asChild className="min-h-11 rounded-full px-4 text-sm font-semibold sm:px-5">
            <a href="#work" onClick={onWorkClick}>
              View selected work
              <ArrowDown aria-hidden="true" strokeWidth={1.75} data-icon="inline-end" />
            </a>
          </Button>
          <ContactSheet variant="secondary" />
        </div>
      </motion.div>

      <motion.div className="relative mt-6 w-full max-w-5xl sm:mt-8" style={still ? undefined : { y: portraitY }}>
        <div className="relative mx-auto w-[clamp(14rem,45svh,26rem)] max-w-[88%]">
          {/* Decorative; the headline carries the facts. Origin sits on the head; the words pass behind the figure. */}
          <motion.div aria-hidden="true" className="pointer-events-none absolute top-[36%] left-1/2 size-0 select-none" style={still ? undefined : { opacity: wordsOpacity }}>
            {flights.map(({ text, style }, i) => (
              // Phone: the portrait fills the width, so half the words keep the thought cloud readable.
              <span key={text} className={`hero-fly ${i % 2 ? 'max-sm:hidden' : ''} whitespace-nowrap font-mono text-[13px] font-medium text-ink/30`} style={style}>
                {text}
              </span>
            ))}
          </motion.div>

          <img
            id="hero-portrait"
            src="/assets/hero-clay-portrait.webp"
            width={1216}
            height={1293}
            alt="Clay portrait of Kshitiz with curly hair and translucent lavender glasses"
            fetchPriority="high"
            draggable={false}
            className="relative block h-auto w-full [mask-image:linear-gradient(to_bottom,#000_0%,#000_86%,transparent_100%)]"
          />
          <p className="absolute top-[49%] right-[97%] hidden w-40 -rotate-6 text-right font-['Segoe_Print',cursive] text-[17px] font-semibold leading-snug text-brand lg:block">
            {person.name}
            <span aria-hidden="true" className="ml-auto mt-0.5 block h-3 w-12 -rotate-6 rounded-[50%] border-b border-brand" />
          </p>
        </div>
      </motion.div>
    </section>
  )
}
