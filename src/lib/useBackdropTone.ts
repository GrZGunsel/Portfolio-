import { useEffect, useState, type RefObject } from 'react'

export type Tone = 'light' | 'dark'

/** Relative luminance (0 black – 1 white) of an `rgb()/rgba()` string, with its alpha. */
function parse(color: string): { lum: number; alpha: number } | null {
  const m = color.match(/rgba?\(([^)]+)\)/)
  if (!m) return null
  const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number)
  const [r, g, b] = parts.map(v => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return { lum: 0.2126 * r + 0.7152 * g + 0.0722 * b, alpha: parts[3] ?? 1 }
}

/** Luminance of what is painted at one point, ignoring anything inside `skip` (the nav itself). */
function luminanceAt(x: number, y: number, skip: Element): number | null {
  for (const el of document.elementsFromPoint(x, y)) {
    if (skip.contains(el)) continue
    // A section can state its tone outright: data-nav-tone="dark" | "light".
    const hinted = el.closest<HTMLElement>('[data-nav-tone]')?.dataset.navTone
    if (hinted === 'dark') return 0
    if (hinted === 'light') return 1
    const style = getComputedStyle(el)
    const bg = parse(style.backgroundColor)
    if (bg && bg.alpha >= 0.5) return bg.lum
    if (style.backgroundImage.includes('gradient')) {
      const stops = (style.backgroundImage.match(/rgba?\([^)]+\)/g) ?? []).map(parse).filter((s): s is NonNullable<typeof s> => !!s && s.alpha >= 0.5)
      if (stops.length) return stops.reduce((sum, s) => sum + s.lum, 0) / stops.length
    }
  }
  return null
}

/**
 * Whether the page behind `ref` is light or dark, re-checked as the page scrolls, resizes,
 * changes theme, or animates underneath. Samples three points across the element's middle.
 */
export function useBackdropTone(ref: RefObject<HTMLElement | null>, fallback: Tone): Tone {
  const [tone, setTone] = useState<Tone>(fallback)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const measure = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      if (!r.width) return
      // Sample where the bar rests, even while it is tucked away above the window, so it is right when it returns.
      const y = Math.max(r.top, 10) + r.height / 2
      const samples = [0.2, 0.5, 0.8].map(f => luminanceAt(r.left + r.width * f, y, el)).filter((v): v is number => v !== null)
      if (!samples.length) return
      const lum = samples.reduce((a, b) => a + b, 0) / samples.length
      // ~0.18 is where dark text and light text read equally well; a small band stops flicker at the edge.
      setTone(prev => (prev === 'dark' ? (lum > 0.22 ? 'light' : 'dark') : lum < 0.15 ? 'dark' : 'light'))
    }
    const schedule = () => { if (!raf) raf = requestAnimationFrame(measure) }

    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const themeWatch = new MutationObserver(schedule)
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    // Backgrounds also change without scrolling (intro, films), so look again now and then.
    const tick = window.setInterval(() => { if (!document.hidden) schedule() }, 700)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      themeWatch.disconnect()
      window.clearInterval(tick)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [ref])

  return tone
}
