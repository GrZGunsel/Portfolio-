import { motion, useReducedMotion } from 'framer-motion'
import { EASE_OUT as ease } from '@/lib/motion'


/** A shared word reveal. Observe the heading box, rather than its clipped words. */
export default function AnimatedTitle({ title, id, className, as = 'h2' }: {
  title: string
  id?: string
  className?: string
  as?: 'h1' | 'h2'
}) {
  const still = useReducedMotion() ?? false
  const Heading = as === 'h1' ? motion.h1 : motion.h2
  return (
    <Heading id={id} aria-label={title} className={className}
      initial={still ? false : 'hidden'} whileInView="shown"
      viewport={{ once: true, amount: 0.35, margin: '0px 0px -24px 0px' }}
      variants={{ hidden: {}, shown: { transition: { staggerChildren: still ? 0 : 0.065 } } }}>
      {title.split(/\s+/).map((word, index, words) => (
        <span key={`${word}-${index}`} aria-hidden="true">
          <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top">
            <motion.span className="inline-block"
              variants={{ hidden: { y: still ? 0 : '110%', opacity: still ? 1 : 0 }, shown: { y: 0, opacity: 1 } }}
              transition={{ duration: still ? 0 : 0.75, ease }}>
              {word}
            </motion.span>
          </span>{index < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Heading>
  )
}
