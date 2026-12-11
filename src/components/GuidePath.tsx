import { useRef } from 'react'
import { motion, useReducedMotion, useTransform, type MotionValue } from 'framer-motion'
import { useSize } from './canvas'

/** Gentle S-curve across the box, in the box's own pixels so offset-path lines up with the drawn path. */
function wave(w: number, h: number, amp: number) {
  const m = h / 2
  return `M 0 ${m} C ${w * 0.25} ${m - amp}, ${w * 0.25} ${m + amp}, ${w * 0.5} ${m} S ${w * 0.75} ${m - amp}, ${w} ${m}`
}

/**
 * The guide: a dotted path with Kshitiz's blue @Gunsel cursor riding it as the section scrolls.
 * It tells the eye where to go next. Decorative only, so it is hidden from assistive tech.
 */
/** part: draw only the dotted path or only the cursor, so the path can sit behind cards while the cursor flies over them. */
export default function GuidePath({ progress, className = '', amp = 36, part = 'both' }: { progress: MotionValue<number>; className?: string; amp?: number; part?: 'both' | 'path' | 'cursor' }) {
  const box = useRef<HTMLDivElement>(null)
  const { w, h } = useSize(box)
  const reduce = useReducedMotion()
  const distance = useTransform(progress, [0, 1], ['2%', '98%'])
  const d = w > 0 ? wave(w, h, amp) : ''

  return (
    <div ref={box} aria-hidden className={`pointer-events-none absolute ${className}`}>
      {d && (
        <>
          {part !== 'cursor' && <svg width={w} height={h} className="absolute inset-0 overflow-visible">
            <path d={d} fill="none" stroke="#0066cc" strokeOpacity={0.4} strokeWidth={1.5} strokeDasharray="1 7" strokeLinecap="round" />
          </svg>}
          {!reduce && part !== 'path' && (
            <motion.div
              className="absolute top-0 left-0 flex items-start gap-0.5"
              style={{ offsetPath: `path("${d}")`, offsetDistance: distance, offsetRotate: '0deg', offsetAnchor: '2px 2px' }}
            >
              <svg width="16" height="18" viewBox="0 0 14 16">
                <path d="M1 1l11 6.2-5 1.3-2.2 4.8L1 1z" fill="#0066CC" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
              </svg>
              <span className="mt-3.5 rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">@Gunsel</span>
            </motion.div>
          )}
        </>
      )}
    </div>
  )
}
