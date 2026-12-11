import { useLayoutEffect, useState, type ReactNode, type RefObject } from 'react'
import { motion } from 'framer-motion'

/** Live rounded size of an element, for the W × H dimension pill. */
export function useSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ w: Math.round(width), h: Math.round(height) })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return size
}

export const selectSpring = { type: 'spring', duration: 0.42, bounce: 0.12 } as const

const corners = ['-left-[4px] -top-[4px]', '-right-[4px] -top-[4px]', '-left-[4px] -bottom-[4px]', '-right-[4px] -bottom-[4px]']

/** The one blue selection box. Shared layoutId: selecting another layer springs this box to it. */
export function SelectionBox({ w, h, layoutId = 'canvas-selection' }: { w: number; h: number; layoutId?: string }) {
  return (
    <motion.div
      aria-hidden
      layoutId={layoutId}
      transition={selectSpring}
      className="pointer-events-none absolute -inset-[6px] z-10 border border-brand"
    >
      {corners.map((c) => (
        <motion.span layout key={c} className={`absolute size-2 border border-brand bg-white ${c}`} />
      ))}
      <motion.span
        layout="position"
        className="absolute -bottom-[26px] left-0 rounded-[5px] bg-brand px-1.5 py-0.5 text-[11px] leading-[1.3] font-medium text-white tabular-nums"
      >
        {w} × {h}
      </motion.span>
    </motion.div>
  )
}

/** Layer name row that sits above every object on the canvas, like a design tool's frame label. */
export function LayerName({
  icon,
  children,
  active,
  onSelect,
}: {
  icon: ReactNode
  children: ReactNode
  active: boolean
  onSelect?: () => void
}) {
  const cls = `mb-2.5 flex min-h-6 items-center gap-1.5 text-[12px] leading-none font-medium transition-colors duration-150 ${
    active ? 'text-brand' : 'text-ink-3'
  }`
  if (!onSelect) return <p className={cls}>{icon}{children}</p>
  return (
    <button type="button" onClick={onSelect} onFocus={onSelect} aria-pressed={active} className={`${cls} rounded-[5px] hover:text-ink`}>
      {icon}
      {children}
    </button>
  )
}
