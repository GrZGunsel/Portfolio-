import type { MotionProps } from 'framer-motion'

// Each block observes its own bounds, including in single-column layouts.
export function scrollReveal(still: boolean, delay = 0): MotionProps {
  if (still) return { initial: false, animate: { opacity: 1, y: 0 }, transition: { duration: 0 } }
  return {
    initial: { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.08 },
    transition: { duration: 0.48, delay, ease: [0.23, 1, 0.32, 1] },
  }
}
