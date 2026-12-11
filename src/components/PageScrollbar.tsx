import { useEffect, useRef } from 'react'

/**
 * The page's scrollbar, floating over the content instead of taking a gutter (Kshitiz 2026-12-10), so locking scroll
 * (intro, case-study drawer) never shifts the layout. Desktop only: the native bar is hidden there in index.css;
 * touch devices keep their own overlay bar. Shows while scrolling or hovered, fades when idle, and drags like a real one.
 */
export default function PageScrollbar() {
  const rail = useRef<HTMLDivElement>(null)
  const thumb = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const r = rail.current!
    const t = thumb.current!
    let idle = 0
    let size = 0

    const place = () => {
      const doc = document.documentElement
      const view = window.innerHeight
      const max = doc.scrollHeight - view
      r.style.display = max > 1 ? '' : 'none'
      size = Math.max(40, (view / doc.scrollHeight) * view)
      t.style.height = `${size}px`
      t.style.transform = `translateY(${max > 0 ? (window.scrollY / max) * (view - size) : 0}px)`
    }
    const wake = () => {
      place()
      r.dataset.active = ''
      clearTimeout(idle)
      idle = window.setTimeout(() => delete r.dataset.active, 900)
    }

    // Drag the thumb: map pointer travel on the rail to page scroll.
    let startY = 0
    let startScroll = 0
    const onMove = (e: PointerEvent) => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const travel = window.innerHeight - size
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

    const grow = new ResizeObserver(place)
    grow.observe(document.body)
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', place)
    t.addEventListener('pointerdown', onDown)
    place()
    return () => {
      grow.disconnect()
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', place)
      t.removeEventListener('pointerdown', onDown)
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
