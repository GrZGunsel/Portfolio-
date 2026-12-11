import { motion, useReducedMotion } from 'framer-motion'

const ease = [0.23, 1, 0.32, 1] as const

/**
 * The one section heading (Kshitiz 2026-12-11: every section below the film shares it). Large display type that rises out
 * of a mask as it enters, then one quiet line. No kicker. Transform and opacity only; plays once.
 * The wrapper is what gets observed: the heading itself starts fully clipped by its mask, and a clipped element never
 * counts as in view.
 */
export default function SectionHead({
  title,
  lead,
  dark = false,
  id,
}: {
  title: string
  lead?: string
  dark?: boolean
  id?: string
}) {
  const still = useReducedMotion() ?? false
  return (
    <motion.div className="max-w-[820px]" initial="hidden" whileInView="shown" viewport={{ once: true, margin: '-10% 0px' }}>
      {/* The mask: the heading slides up from below its own baseline. Padding keeps descenders inside the clip. */}
      <div className="overflow-hidden pb-[0.08em]">
        <motion.h2
          id={id}
          className={`text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.98] font-bold tracking-[-0.05em] text-balance ${dark ? 'text-white' : 'text-ink'}`}
          variants={still ? { hidden: { opacity: 0 }, shown: { opacity: 1 } } : { hidden: { y: '105%' }, shown: { y: '0%' } }}
          transition={{ duration: 0.9, ease }}
        >
          {title}
        </motion.h2>
      </div>
      {lead && (
        <motion.p
          className={`mt-5 max-w-[56ch] text-[clamp(1.0625rem,1.4vw,1.25rem)] leading-[1.45] tracking-[-0.015em] text-pretty ${dark ? 'text-white/65' : 'text-ink-2'}`}
          variants={{ hidden: { opacity: 0, y: still ? 0 : 10 }, shown: { opacity: 1, y: 0 } }}
          transition={{ duration: 0.7, ease, delay: still ? 0 : 0.18 }}
        >
          {lead}
        </motion.p>
      )}
    </motion.div>
  )
}
