import { interpolate, useTransform, type MotionValue } from 'framer-motion'

/** useTransform through a function, so Framer keeps it on its own frame loop. Its WAAPI scroll acceleration mis-maps
 * pinned / page-end ranges (opacity stuck mid-way or at 0) and rejects offsets outside 0–1. Use for scroll-linked opacity. */
export function useScrub<T extends number | string>(progress: MotionValue<number>, input: number[], output: T[]) {
  const map = interpolate(input, output)
  return useTransform(progress, v => map(v))
}
