import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Code2,
  Gamepad2,
  Layers,
  Maximize2,
  RotateCcw,
  X,
} from 'lucide-react'
import { postcards, testimonials, type TestimonialNote } from '@/data/about-media'
import { person, teaching } from '@/data/site'
import { useMedia } from '@/lib/useMedia'
import SectionHead from './SectionHead'

/*
 * About: Apple-clean Studio Notice Board + "Shot on the road." photography strip.
 * 1. StudioPinboard: .canvas-grid pinboard framing Kshitiz's portrait and intro with draggable/keyboard-movable
 *    verified craft notes (left) and testimonial slots wired to about-media.ts (right).
 * 2. Gallery (#photography): native snap-scroll road photos with live counter + accessible 100dvh PhotoLightbox.
 * 3. Verified 4-column career & foundation spec strip.
 */

const EASE_OUT = [0.23, 1, 0.32, 1] as const

type NoteTint = 'sky' | 'sage' | 'sand' | 'peach' | 'mist'

type StudioNoteItem = {
  id: string
  icon: typeof Layers
  title: string
  meta: string
  body: string
  tint: NoteTint
  tilt: number
}

const STUDIO_NOTES: readonly StudioNoteItem[] = [
  {
    id: 'craft-systems',
    icon: Layers,
    title: 'Product & systems',
    meta: 'Design & lecturing',
    body: 'Fintech LOS, enterprise & consumer UI — plus UI/UX lecturing at PCPS & Techspire College.',
    tint: 'sky',
    tilt: -2.4,
  },
  {
    id: 'craft-engineering',
    icon: Code2,
    title: 'Vibe engineering',
    meta: 'Code & craft',
    body: `${teaching.computing} + ${teaching.stack.join(', ')} — shipping Harmonia-Cloud, Web Video Editor & GymApp.`,
    tint: 'sage',
    tilt: 2,
  },
  {
    id: 'craft-life',
    icon: Gamepad2,
    title: `Off-screen · ${person.handle}`,
    meta: 'Camera & FPS',
    body: 'On the road with a camera for light & framing — and Apex Legends, Valorant, CS & R6 for HUD clarity.',
    tint: 'sand',
    tilt: -1.8,
  },
] as const

const TESTIMONIAL_TILTS = [2.4, -2, 1.8] as const

const PASTEL_VAR: Record<NoteTint, string> = {
  sky: 'var(--pastel-sky)',
  sage: 'var(--pastel-sage)',
  sand: 'var(--pastel-sand)',
  peach: 'var(--pastel-peach)',
  mist: 'var(--pastel-mist)',
}

type PhotoItem = {
  src: string
  alt: string
  width: number
  height: number
  place?: string
}

const PHOTOS: PhotoItem[] = postcards.filter(
  (card): card is PhotoItem => Boolean(card.src && card.width && card.height),
)

export default function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative scroll-mt-20 overflow-x-clip section-y text-ink [--edge:1.25rem] sm:[--edge:2rem]"
    >
      <div className="wrap">
        <SectionHead id="about-title" title="About me" />
      </div>

      <StudioPinboard />

      <Gallery />

      <div className="wrap">
        <dl className="mt-20 grid gap-y-8 border-t border-hairline pt-8 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4 lg:gap-x-8">
          {[
            ['Designing since', '2021'],
            ['Based in', person.location],
            ['Foundation', teaching.computing],
            ['Handle', person.handle],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="type-meta">{k}</dt>
              <dd className="type-body mt-1 font-semibold text-ink tabular-nums">
                {v}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/** Interactive studio pinboard flanking Kshitiz's portrait with verified craft notes and testimonial sticky notes. */
function StudioPinboard() {
  const isDesktop = useMedia('(min-width: 64rem)')
  const [offsets, setOffsets] = useState<Record<string, { x: number; y: number }>>({})
  const [zOrder, setZOrder] = useState<string[]>([])

  const hasMoved = Object.values(offsets).some(pos => pos.x !== 0 || pos.y !== 0)

  const bringToFront = useCallback((id: string) => {
    setZOrder(prev => (prev[prev.length - 1] === id ? prev : [...prev.filter(item => item !== id), id]))
  }, [])

  const moveNote = useCallback((id: string, x: number, y: number) => {
    const clampedX = Math.max(-220, Math.min(220, x))
    const clampedY = Math.max(-140, Math.min(140, y))
    setOffsets(prev => ({ ...prev, [id]: { x: clampedX, y: clampedY } }))
  }, [])

  const resetNotes = useCallback(() => {
    setOffsets({})
    setZOrder([])
  }, [])

  return (
    <div className="mt-12 w-full overflow-x-clip border-y border-hairline/70 canvas-grid py-12 sm:py-16 lg:mt-16 lg:flex lg:min-h-[calc(100svh-3rem)] lg:items-center lg:py-20">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-[232px_minmax(0,1fr)_232px] lg:items-center lg:gap-10 xl:grid-cols-[252px_minmax(0,1fr)_252px] xl:gap-14">
          {/* Left flank: verified studio craft & off-screen notes */}
          <div className="order-2 grid gap-4 sm:grid-cols-3 lg:order-1 lg:flex lg:flex-col lg:gap-6">
            {STUDIO_NOTES.map(note => {
              const Icon = note.icon
              const zIndex = 10 + Math.max(0, zOrder.indexOf(note.id) + 1)
              return (
                <PinnedNote
                  key={note.id}
                  id={note.id}
                  label={`${note.title}: ${note.body}`}
                  tint={note.tint}
                  tilt={note.tilt}
                  isDesktop={isDesktop}
                  offset={offsets[note.id] ?? { x: 0, y: 0 }}
                  zIndex={zIndex}
                  onFocusMove={bringToFront}
                  onMove={moveNote}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold tracking-[-0.01em] text-ink">
                      <Icon size={15} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-ink-2" />
                      <span>{note.title}</span>
                    </span>
                  </div>
                  <p className="mt-2.5 text-[14px] leading-[1.45] text-ink-2">{note.body}</p>
                  <p className="mt-3 text-[13px] font-medium text-ink-2/75">{note.meta}</p>
                </PinnedNote>
              )
            })}
          </div>

          {/* Center editorial focal point: portrait + first-person story + board controls */}
          <div className="order-1 flex flex-col items-center text-center lg:order-2">
            <img
              src="/assets/about/lobby-portrait.jpg"
              width={900}
              height={1200}
              loading="lazy"
              decoding="async"
              alt="Kshitiz in a black suit"
              className="aspect-[4/5] w-full max-w-[240px] rounded-[24px] bg-studio object-cover object-[50%_35%] shadow-[0_20px_44px_-24px_rgb(0_0_0/0.24)] sm:max-w-[260px]"
            />

            <p className="mt-7 max-w-[24ch] text-[clamp(1.5rem,2.4vw,2.15rem)] leading-[1.2] font-semibold tracking-[-0.03em] text-pretty text-ink-3 [&_b]:font-semibold [&_b]:text-ink">
              I’m <b>Kshitiz</b>. I <b>design</b> product UI for fintech, enterprise and consumer teams, and I{' '}
              <b>teach</b> it. I <b>build</b> what I design. Away from the screen, I’m <b>on the road</b> with a
              camera.
            </p>

            <div className="mt-4 hidden min-h-11 flex-wrap items-center justify-center gap-2 lg:flex">
              <span className="text-[13px] font-medium text-ink-2/75">
                Drag notes around the board, or use arrow keys.
              </span>
              {hasMoved && (
                <button
                  type="button"
                  onClick={resetNotes}
                  className="press inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <RotateCcw size={13} strokeWidth={1.75} aria-hidden="true" />
                  Reset notes
                </button>
              )}
            </div>
          </div>

          {/* Right flank: pinned testimonials (wired to src/data/about-media.ts) */}
          <div className="order-3 grid gap-4 sm:grid-cols-3 lg:flex lg:flex-col lg:gap-6">
            {testimonials.map((item, idx) => {
              const zIndex = 10 + Math.max(0, zOrder.indexOf(item.id) + 1)
              return (
                <TestimonialCard
                  key={item.id}
                  item={item}
                  tilt={TESTIMONIAL_TILTS[idx % TESTIMONIAL_TILTS.length]}
                  isDesktop={isDesktop}
                  offset={offsets[item.id] ?? { x: 0, y: 0 }}
                  zIndex={zIndex}
                  onFocusMove={bringToFront}
                  onMove={moveNote}
                />
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function TestimonialCard({
  item,
  tilt,
  isDesktop,
  offset,
  zIndex,
  onFocusMove,
  onMove,
}: {
  item: TestimonialNote
  tilt: number
  isDesktop: boolean
  offset: { x: number; y: number }
  zIndex: number
  onFocusMove: (id: string) => void
  onMove: (id: string, x: number, y: number) => void
}) {
  return (
    <PinnedNote
      id={item.id}
      label={`${item.author}, ${item.role}: ${item.quote}`}
      tint={item.tint}
      tilt={tilt}
      isDesktop={isDesktop}
      offset={offset}
      zIndex={zIndex}
      onFocusMove={onFocusMove}
      onMove={onMove}
    >
      <p className="text-[14px] leading-[1.45] font-medium text-ink">
        {item.placeholder ? item.quote : `“${item.quote}”`}
      </p>
      <div className="mt-3.5">
        <p className="text-[13px] font-semibold text-ink">{item.author}</p>
        <p className="text-[13px] leading-snug font-medium text-ink-2/75">{item.role}</p>
      </div>
      {item.placeholder && (
        <span className="mt-2.5 inline-block rounded-full bg-white/75 px-2.5 py-0.5 text-[13px] font-medium text-ink-2">
          Sample note
        </span>
      )}
    </PinnedNote>
  )
}

/** Tactile sticky note with machined graphite pushpin, hover-straighten, desktop drag, and arrow-key control. */
function PinnedNote({
  id,
  label,
  tint,
  tilt,
  isDesktop,
  offset,
  zIndex,
  onFocusMove,
  onMove,
  children,
}: {
  id: string
  label: string
  tint: NoteTint
  tilt: number
  isDesktop: boolean
  offset: { x: number; y: number }
  zIndex: number
  onFocusMove: (id: string) => void
  onMove: (id: string, x: number, y: number) => void
  children: ReactNode
}) {
  const still = useReducedMotion() ?? false
  const [dragging, setDragging] = useState(false)
  const [hovered, setHovered] = useState(false)
  const dragOrigin = useRef<{ clientX: number; clientY: number; x: number; y: number } | null>(null)

  const effectiveTilt = still || !isDesktop || hovered || dragging ? 0 : tilt
  const scale = dragging && !still ? 1.03 : 1

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDesktop || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragOrigin.current = { clientX: e.clientX, clientY: e.clientY, x: offset.x, y: offset.y }
    setDragging(true)
    onFocusMove(id)
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || !dragOrigin.current) return
    const dx = e.clientX - dragOrigin.current.clientX
    const dy = e.clientY - dragOrigin.current.clientY
    onMove(id, dragOrigin.current.x + dx, dragOrigin.current.y + dy)
  }

  function finishDrag(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    dragOrigin.current = null
    setDragging(false)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (!isDesktop) return
    const step = 16
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      onFocusMove(id)
      onMove(id, offset.x - step, offset.y)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      onFocusMove(id)
      onMove(id, offset.x + step, offset.y)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      onFocusMove(id)
      onMove(id, offset.x, offset.y - step)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      onFocusMove(id)
      onMove(id, offset.x, offset.y + step)
    } else if (e.key === '0' || e.key === 'Backspace') {
      e.preventDefault()
      onMove(id, 0, 0)
    }
  }

  return (
    <div
      tabIndex={isDesktop ? 0 : undefined}
      aria-label={isDesktop ? `${label}. Drag or use arrow keys to move; press 0 to reset.` : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onPointerEnter={e => {
        if (e.pointerType === 'mouse') setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
      onKeyDown={onKeyDown}
      style={{
        background: PASTEL_VAR[tint],
        zIndex: dragging ? 40 : hovered ? 30 : zIndex,
        transform: isDesktop
          ? `translate3d(${offset.x}px, ${offset.y}px, 0) rotate(${effectiveTilt}deg) scale(${scale})`
          : undefined,
        transition: dragging || still
          ? 'none'
          : 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 220ms cubic-bezier(0.23, 1, 0.32, 1)',
      }}
      className={`relative rounded-[14px] p-5 pt-6 text-left shadow-[0_14px_30px_-18px_rgb(0_0_0/0.28),0_2px_6px_rgb(0_0_0/0.06)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus ${
        isDesktop ? (dragging ? 'cursor-grabbing select-none' : 'cursor-grab select-none') : ''
      }`}
    >
      {/* Machined graphite tack pin */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2"
      >
        <span className="block size-3.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#6e6e73,#272729_55%,#0e0e10)] shadow-[0_4px_6px_rgb(0_0_0/0.35),0_1px_1px_rgb(0_0_0/0.4)] ring-1 ring-white/25" />
      </span>

      {children}
    </div>
  )
}

/** Real photography gallery with native snap-scroll, live photo counter, and accessible Apple Photos Lightbox. */
function Gallery() {
  const row = useRef<HTMLUListElement>(null)
  const itemRefs = useRef<(HTMLLIElement | null)[]>([])
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const still = useReducedMotion() ?? false

  const formatIndex = (idx: number) =>
    `${String(idx + 1).padStart(2, '0')} / ${String(PHOTOS.length).padStart(2, '0')}`

  const updateActiveFromScroll = useCallback(() => {
    const container = row.current
    if (!container) return
    const containerRect = container.getBoundingClientRect()
    const scrollStyle = window.getComputedStyle(container)
    const padLeft = parseFloat(scrollStyle.paddingLeft) || 0
    const anchorX = containerRect.left + padLeft

    let closest = 0
    let minDist = Number.POSITIVE_INFINITY
    itemRefs.current.forEach((li, i) => {
      if (!li) return
      const dist = Math.abs(li.getBoundingClientRect().left - anchorX)
      if (dist < minDist) {
        minDist = dist
        closest = i
      }
    })
    setActiveIndex(closest)
  }, [])

  useEffect(() => {
    const container = row.current
    if (!container) return
    let rafId = 0
    const onScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        updateActiveFromScroll()
      })
    }
    container.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      container.removeEventListener('scroll', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [updateActiveFromScroll])

  const stepGallery = (dir: 1 | -1) => {
    const next = Math.max(0, Math.min(PHOTOS.length - 1, activeIndex + dir))
    const target = itemRefs.current[next]
    if (target) {
      target.scrollIntoView({
        behavior: still ? 'auto' : 'smooth',
        inline: 'start',
        block: 'nearest',
      })
      setActiveIndex(next)
    } else {
      row.current?.scrollBy({
        left: dir * (row.current.clientWidth * 0.8),
        behavior: still ? 'auto' : 'smooth',
      })
    }
  }

  const closeLightbox = useCallback(() => {
    const lastIdx = lightboxIndex
    setLightboxIndex(null)
    if (lastIdx !== null) {
      window.requestAnimationFrame(() => {
        triggerRefs.current[lastIdx]?.focus()
      })
    }
  }, [lightboxIndex])

  return (
    <div id="photography" className="mt-24 scroll-mt-24 lg:mt-28">
      <div className="wrap flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Camera size={22} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-ink-3" />
          <h3 className="type-h3">Shot on the road.</h3>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="type-meta tabular-nums" aria-live="polite" aria-atomic="true">
            {formatIndex(activeIndex)}
          </span>
          <div className="flex gap-2">
            {(
              [
                [-1, ChevronLeft, 'Previous photo'],
                [1, ChevronRight, 'Next photo'],
              ] as const
            ).map(([dir, Icon, label]) => (
              <button
                key={label}
                type="button"
                onClick={() => stepGallery(dir)}
                aria-label={label}
                className="press grid size-11 place-items-center rounded-full bg-studio text-ink-2 hover:text-brand"
              >
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <ul
        ref={row}
        aria-label="Photos by Kshitiz"
        className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{
          paddingInline: 'max(var(--edge), calc((100vw - 1180px) / 2 + var(--edge)))',
          scrollPaddingInline: 'max(var(--edge), calc((100vw - 1180px) / 2 + var(--edge)))',
        }}
      >
        {PHOTOS.map((card, index) => (
          <li
            key={card.src}
            ref={el => {
              itemRefs.current[index] = el
            }}
            className="shrink-0 snap-start"
          >
            <button
              ref={el => {
                triggerRefs.current[index] = el
              }}
              type="button"
              onClick={() => setLightboxIndex(index)}
              aria-label={`View photo: ${card.alt}`}
              className="press group relative block overflow-hidden rounded-[20px] bg-studio text-left transition-transform duration-200 ease-out [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <img
                src={card.src}
                alt={card.alt}
                width={card.width}
                height={card.height}
                loading="lazy"
                decoding="async"
                className="block h-[min(46svh,390px)] max-w-[calc(100vw-4.5rem)] w-auto bg-studio object-cover sm:h-[min(56svh,500px)] sm:max-w-none"
                style={{ aspectRatio: `${card.width} / ${card.height}` }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 bottom-3.5 grid size-10 place-items-center rounded-full bg-[#050507]/70 text-white opacity-0 backdrop-blur-sm transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
              >
                <Maximize2 size={16} strokeWidth={1.75} />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <PhotoLightbox
        index={lightboxIndex}
        onClose={closeLightbox}
        onSelect={setLightboxIndex}
      />
    </div>
  )
}

/** Accessible Apple Photos-style Lightbox with keyboard navigation, Escape close, focus trap, and focus return. */
function PhotoLightbox({
  index,
  onClose,
  onSelect,
}: {
  index: number | null
  onClose: () => void
  onSelect: (next: number) => void
}) {
  const still = useReducedMotion() ?? false
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const prevBtnRef = useRef<HTMLButtonElement>(null)
  const nextBtnRef = useRef<HTMLButtonElement>(null)

  const isOpen = index !== null
  const photo = index !== null ? PHOTOS[index] : null

  const step = useCallback(
    (dir: 1 | -1) => {
      if (index === null) return
      const next = (index + dir + PHOTOS.length) % PHOTOS.length
      onSelect(next)
    },
    [index, onSelect],
  )

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus()
    })

    return () => {
      window.cancelAnimationFrame(focusTimer)
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        step(-1)
        return
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        step(1)
        return
      }
      if (e.key === 'Tab') {
        const focusables = [closeBtnRef.current, prevBtnRef.current, nextBtnRef.current].filter(
          (el): el is HTMLButtonElement => Boolean(el),
        )
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose, step])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {isOpen && photo && index !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          initial={still ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={still ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: still ? 0 : 0.18, ease: EASE_OUT }}
          onClick={e => {
            if (e.target === e.currentTarget) onClose()
          }}
          className="fixed inset-0 z-50 flex h-dvh flex-col justify-between bg-[#050507]/92 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] text-white backdrop-blur-md sm:p-6"
        >
          <div className="mx-auto flex w-full max-w-[1180px] items-center justify-between">
            <span className="text-[13px] font-semibold tracking-[0.01em] text-white/75 tabular-nums">
              {String(index + 1).padStart(2, '0')} / {String(PHOTOS.length).padStart(2, '0')}
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close photo viewer"
              className="press grid size-11 place-items-center rounded-full bg-white/12 text-white hover:bg-white/20"
            >
              <X size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          <div
            className="relative mx-auto flex min-h-0 w-full max-w-[1180px] flex-1 items-center justify-center py-4"
            onClick={e => {
              if (e.target === e.currentTarget) onClose()
            }}
          >
            <button
              ref={prevBtnRef}
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photo"
              className="press absolute left-0 z-10 grid size-11 place-items-center rounded-full bg-white/12 text-white hover:bg-white/20 sm:left-2"
            >
              <ChevronLeft size={22} strokeWidth={1.75} aria-hidden="true" />
            </button>

            <motion.img
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              initial={still ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: still ? 0 : 0.18, ease: EASE_OUT }}
              className="max-h-[calc(100dvh-11.5rem)] max-w-[calc(100%-6.5rem)] rounded-[16px] object-contain sm:max-w-[min(84vw,1000px)]"
            />

            <button
              ref={nextBtnRef}
              type="button"
              onClick={() => step(1)}
              aria-label="Next photo"
              className="press absolute right-0 z-10 grid size-11 place-items-center rounded-full bg-white/12 text-white hover:bg-white/20 sm:right-2"
            >
              <ChevronRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          <p className="mx-auto max-w-[60ch] pb-1 text-center text-[15px] leading-snug text-white/85 text-pretty">
            {photo.alt}
          </p>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
