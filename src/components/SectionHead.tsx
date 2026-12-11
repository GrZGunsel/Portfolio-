import { motion, useReducedMotion } from 'framer-motion'
import AnimatedTitle from './AnimatedTitle'

const ease = [0.23, 1, 0.32, 1] as const

/**
 * Shared display heading: staggered word reveal followed by a quiet lead line.
 * Replays when the heading re-enters the viewport; reduced motion stays static.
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
    <div className="max-w-[820px]">
        <AnimatedTitle
          id={id}
          title={title}
          className={`text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.98] font-bold tracking-[-0.05em] text-balance ${dark ? 'text-white' : 'text-ink'}`}
        />
      {lead && (
        <motion.p
          className={`mt-5 max-w-[56ch] text-[clamp(1.0625rem,1.4vw,1.25rem)] leading-[1.45] tracking-[-0.015em] text-pretty ${dark ? 'text-white/65' : 'text-ink-2'}`}
          initial={still ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.4 }}
          transition={{ duration: still ? 0 : 0.6, ease, delay: still ? 0 : 0.2 }}
        >
          {lead}
        </motion.p>
      )}
    </div>
  )
}
