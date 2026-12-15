/*
 * Site-wide press feel: every link and button answers the moment a finger (or mouse) lands on it.
 * - Sets data-pressed on the element while pressed, so components can add a tint (e.g. data-pressed:bg-ink/5).
 * - Sinks it slightly and springs it back on release. The sink is size-aware (about 6px in total, at most 4%),
 *   so a small button and a big project card feel equally firm.
 * - Releases if the touch turns into a scroll or slides away, so scrolling over cards never leaves one pressed.
 * - Uses the independent `scale` property through the Web Animations API, so it composes with any transform an
 *   element already has (Framer Motion, rotations) and never fights CSS transitions.
 * Opt out with data-no-press. Reduced motion keeps data-pressed but skips the movement.
 */

const PRESSABLE = 'a[href], button, [role="button"], [role="menuitem"], [role="tab"], [role="link"], summary, label[for], [data-press]'
const MOVE_SLOP = 10

let active: { el: HTMLElement; x: number; y: number; anim?: Animation } | null = null
let installed = false
let lastPointer = 'mouse'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function target(e: PointerEvent) {
  const el = (e.target as Element | null)?.closest?.(PRESSABLE) as HTMLElement | null
  if (!el || el.closest('[data-no-press]')) return null
  if ((el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true' || el.hasAttribute('data-disabled')) return null
  return el
}

function release() {
  if (!active) return
  const { el, anim } = active
  active = null
  delete el.dataset.pressed
  if (!anim) return
  const from = getComputedStyle(el).scale
  anim.cancel()
  const back = el.animate({ scale: [from === 'none' ? '1' : from, '1'] }, { duration: 150, easing: 'cubic-bezier(0.2, 0, 0.38, 0.9)' })
  back.onfinish = () => back.cancel()
}

function onDown(e: PointerEvent) {
  lastPointer = e.pointerType
  sheen(e)
  if (e.button !== 0) return
  release()
  const el = target(e)
  if (!el) return
  el.dataset.pressed = ''
  active = { el, x: e.clientX, y: e.clientY }
  if (reduced()) return
  const { width, height } = el.getBoundingClientRect()
  const sink = Math.min(0.04, 6 / Math.max(width, height, 1))
  active.anim = el.animate({ scale: ['1', String(1 - sink)] }, { duration: 110, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'forwards' })
}

let sheenFrame = 0
let pendingSheen: { glass: HTMLElement; x: number; y: number } | null = null

/** Glass sheen follows the pointer across any .liquid-glass surface (rAF-throttled to avoid layout thrashing). */
function sheen(e: PointerEvent) {
  if (reduced()) return
  const glass = (e.target as Element | null)?.closest?.('.liquid-glass') as HTMLElement | null
  if (!glass) return
  pendingSheen = { glass, x: e.clientX, y: e.clientY }
  if (sheenFrame) return
  sheenFrame = requestAnimationFrame(() => {
    sheenFrame = 0
    const next = pendingSheen
    pendingSheen = null
    if (reduced() || !next || !next.glass.isConnected) return
    const r = next.glass.getBoundingClientRect()
    if (!r.width || !r.height) return
    next.glass.style.setProperty('--gx', `${((next.x - r.left) / r.width) * 100}%`)
    next.glass.style.setProperty('--gy', `${((next.y - r.top) / r.height) * 100}%`)
  })
}

function onMove(e: PointerEvent) {
  sheen(e)
  if (active && Math.hypot(e.clientX - active.x, e.clientY - active.y) > MOVE_SLOP) release()
}

/** A light tick on confirmed taps (Android; iOS ignores vibrate). */
function onClick(e: MouseEvent) {
  if (lastPointer !== 'touch') return
  const el = (e.target as Element | null)?.closest?.(PRESSABLE)
  if (el && !el.closest('[data-no-press]')) navigator.vibrate?.(6)
}

export function installPressFeel() {
  if (installed) return
  installed = true
  const opts = { passive: true, capture: true } as const
  document.addEventListener('pointerdown', onDown, opts)
  document.addEventListener('pointermove', onMove, opts)
  document.addEventListener('pointerup', release, opts)
  document.addEventListener('pointercancel', release, opts)
  document.addEventListener('dragstart', release, opts)
  document.addEventListener('click', onClick, opts)
  window.addEventListener('scroll', release, { passive: true })
  window.addEventListener('blur', release)
  // iOS Safari only applies :active styles while a touchstart listener exists.
  document.addEventListener('touchstart', () => {}, { passive: true })
}
