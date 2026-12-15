import { useEffect } from 'react'

let lockCount = 0
let savedStyles: {
  htmlOverflow: string
  htmlOverscroll: string
  bodyOverflow: string
  bodyOverscroll: string
} | null = null

/** Reference-counted scroll lock on <html> and <body> so overlays never leak trackpad/wheel scroll to the background page. */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return

    const html = document.documentElement
    const body = document.body

    if (lockCount === 0) {
      savedStyles = {
        htmlOverflow: html.style.overflow,
        htmlOverscroll: html.style.overscrollBehavior,
        bodyOverflow: body.style.overflow,
        bodyOverscroll: body.style.overscrollBehavior,
      }
      html.style.overflow = 'hidden'
      html.style.overscrollBehavior = 'none'
      body.style.overflow = 'hidden'
      body.style.overscrollBehavior = 'none'
    }
    lockCount += 1

    return () => {
      lockCount = Math.max(0, lockCount - 1)
      if (lockCount === 0 && savedStyles) {
        html.style.overflow = savedStyles.htmlOverflow
        html.style.overscrollBehavior = savedStyles.htmlOverscroll
        body.style.overflow = savedStyles.bodyOverflow
        body.style.overscrollBehavior = savedStyles.bodyOverscroll
        savedStyles = null
      }
    }
  }, [locked])
}
