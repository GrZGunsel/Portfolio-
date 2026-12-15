import { useEffect, type RefObject } from 'react'

/** Stops trackpad wheel sweeps inside non-modal popovers from chaining onto the background page. */
export function useContainWheel(ref: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    if (!active) return
    let el = ref.current
    let raf = 0

    const onWheel = (event: WheelEvent) => {
      const target = ref.current
      if (!target) return
      const { scrollTop, scrollHeight, clientHeight } = target
      const canScroll = scrollHeight > clientHeight + 1
      if (!canScroll) {
        event.preventDefault()
        return
      }
      if (event.deltaY < 0 && scrollTop <= 0) {
        event.preventDefault()
      } else if (event.deltaY > 0 && scrollTop + clientHeight >= scrollHeight - 1) {
        event.preventDefault()
      }
    }

    const attach = () => {
      el = ref.current
      if (el) {
        el.addEventListener('wheel', onWheel, { passive: false })
      } else {
        raf = requestAnimationFrame(attach)
      }
    }
    attach()

    return () => {
      if (raf) cancelAnimationFrame(raf)
      el?.removeEventListener('wheel', onWheel)
    }
  }, [ref, active])
}
