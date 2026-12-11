import { useEffect, useRef } from 'react'

/**
 * The page's scrollbar, floating over the content instead of taking a gutter (Kshitiz 2026-12-10), so locking scroll
 * (intro, case-study drawer) never shifts the layout. Desktop only: the native bar is hidden there in index.css;
 * touch devices keep their own overlay bar. Shows while scrolling or hovered, fades when idle, and drags like a real one.
 * Performance: page size is measured only on resize; a scroll writes one transform, at most once per frame.
 */
export default function PageScrollbar() {
  const rail = useRef<HTMLDivElement>(null)
  const thumb = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const r = rail.current!
    const t = thumb.current!
    let idle = 0
    let frame = 0
    let size = 0
    let max = 0
    let travel = 0

    const move = () => {
      frame = 0
      t.style.transform = `translateY(${max > 0 ? (window.scrollY / max) * travel : 0}px)`
    }
    const measure = () => {
      const view = window.innerHeight
      const full = document.documentElement.scrollHeight
      max = full - view
      r.style.display = max > 1 ? '' : 'none'
      size = Math.max(40, (view / full) * view)
      travel = view - size
      t.style.height = `${size}px`
      move()
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(move)
      if (!('active' in r.dataset)) r.dataset.active = ''
      clearTimeout(idle)
      idle = window.setTimeout(() => delete r.dataset.active, 900)
    }

    // Drag the thumb: map pointer travel on the rail to page scroll.
    let startY = 0
    let startScroll = 0
    const onMove = (e: PointerEvent) => {
      window.scrollTo({ top: startScroll + ((e.clientY - startY) / travel) * max, behavior: 'instant' })
    }
    const onUp = (e: PointerEvent) => {
      t.releasePointerCapture(e.pointerId)
      delete r.dataset.dragging
      t.removeEventListener('pointermove', onMove)
    }
    const onDown = (e: PointerEvent) => {
      e.preventDefault()
      startY = e.clientY
      startScroll = window.scrollY
      r.dataset.dragging = ''
      t.setPointerCapture(e.pointerId)
      t.addEventListener('pointermove', onMove)
      t.addEventListener('pointerup', onUp, { once: true })
      t.addEventListener('pointercancel', onUp, { once: true })
    }

    const grow = new ResizeObserver(measure)
    grow.observe(document.body)
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', measure)
    t.addEventListener('pointerdown', onDown)
    measure()
    return () => {
      grow.disconnect()
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', measure)
      t.removeEventListener('pointerdown', onDown)
      cancelAnimationFrame(frame)
      clearTimeout(idle)
    }
  }, [])

  return (
    // Decorative mirror of native scrolling: keyboard, wheel and screen readers use the page scroll itself.
    <div ref={rail} aria-hidden="true" className="page-scrollbar">
      <div ref={thumb} className="page-scrollbar-thumb" />
    </div>
  )
}
