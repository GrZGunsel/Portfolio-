/**
 * Shared motion values, so every animation on the site moves with the same feel.
 * EASE_OUT matches the --ease-out CSS variable in index.css.
 */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

/* Easing curves for hand-driven animation (scroll-linked frames and WebGL scenes). Input and output run 0–1. */

export function clamp01(x: number) {
  return x < 0 ? 0 : x > 1 ? 1 : x
}

/** Where `v` sits between `start` and `end`, as 0–1. */
export function seg(v: number, start: number, end: number) {
  return clamp01((v - start) / (end - start))
}

export function easeOutExpo(t: number) {
  const x = clamp01(t)
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)
}

export function easeOutQuart(t: number) {
  return 1 - (1 - clamp01(t)) ** 4
}

export function easeInQuint(t: number) {
  const x = clamp01(t)
  return x * x * x * x * x
}

export function easeInOutCubic(t: number) {
  const x = clamp01(t)
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2
}

export function easeInOutQuart(t: number) {
  const x = clamp01(t)
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2
}

export function easeOutBack(t: number) {
  const x = clamp01(t)
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}
