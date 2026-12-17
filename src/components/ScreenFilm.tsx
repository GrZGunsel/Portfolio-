import {
  lazy,
  useDeferredValue,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'
import {
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useSize } from './canvas'
import SectionHead from './SectionHead'
import { PHONE_H, PHONE_W, PhoneBezel } from './film/phone'
import { Assignments, C, Dashboard, Library } from './film/portalScreens'
import { AttendanceCardContent, ClassesCardContent, KpiPairCardContent, ProgressCardContent, ScheduleCardContent } from './film/deckCards'
import { ComparisonStage } from './film/comparison'
import { clamp01, easeInOutQuart, easeInQuint, easeOutBack, easeOutExpo, seg } from '@/lib/motion'

const CraftScene3D = lazy(() => import('./CraftScene3D'))

/*
 * Scroll-driven After Effects UI Motion Graphics Reel for #craft ("How I make a screen better.")
 * 6 continuous acts driven via speed-graph math curves, composited directional motion cues,
 * physical 3D stacked card-deck peeling, horizontal phone whips, camera-tracking typewriter,
 * and seamless pure-#ffffff entry & exit blending into SelectedWork and About.
 */


const TYPEWRITER_TEXT = 'Designed in Figma. Built in real code.'


const DECK_CARDS = [
  { id: 'classes', label: 'Classes this week' },
  { id: 'kpis', label: 'Key figures' },
  { id: 'progress', label: 'Assignment progress' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'schedule', label: 'Today’s schedule' },
] as const

function animateWordWave(
  words: Array<HTMLSpanElement | null>,
  v: number,
  enterStart: number,
  enterEnd: number,
  exitStart: number,
  exitEnd: number,
) {
  const count = words.length
  if (!count) return
  const enterSpan = (enterEnd - enterStart) / Math.max(1, count)
  const exitSpan = (exitEnd - exitStart) / Math.max(1, count)

  for (let i = 0; i < count; i++) {
    const el = words[i]
    if (!el) continue

    const wInStart = enterStart + i * enterSpan * 0.55
    const wInEnd = wInStart + enterSpan * 1.15
    const revIdx = count - 1 - i
    const wOutStart = exitStart + revIdx * exitSpan * 0.55
    const wOutEnd = wOutStart + exitSpan * 1.15

    let op = 0
    let y = 0
    let scale = 1

    if (v < wInStart) {
      op = 0
      y = 22
      scale = 0.94
    } else if (v <= wInEnd) {
      const e = easeOutExpo(seg(v, wInStart, wInEnd))
      op = e
      y = (1 - e) * 22
      scale = 0.94 + e * 0.06
    } else if (v < wOutStart) {
      op = 1
      y = 0
      scale = 1
    } else if (v <= wOutEnd) {
      const o = easeInQuint(seg(v, wOutStart, wOutEnd))
      op = 1 - o
      y = -o * 26
      scale = 1 - o * 0.04
    } else {
      op = 0
    }

    el.style.opacity = op.toFixed(3)
    el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
  }
}


function setActVisibility(node: HTMLDivElement, visible: boolean) {
  const state = visible ? 'visible' : 'hidden'
  if (node.style.visibility === state) return
  node.style.visibility = state
  node.style.contentVisibility = state
  node.style.willChange = visible ? 'transform, opacity' : 'auto'
}

export default function ScreenFilm() {
  const still = useReducedMotion() ?? false
  const track = useRef<HTMLElement>(null)
  // Keep the anchor and scroll distance stable while React prepares the film offscreen.
  const nearby = useInView(track, { once: true, margin: '1800px 0px' })
  // Mounting the stage is one long commit. Do it while the page sits still, where a busy frame can't be seen,
  // instead of mid-scroll above the film. Visitors who scroll straight here still get the `nearby` mount.
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    if (!('requestIdleCallback' in window)) return
    let handle = 0
    let timer = 0
    let busySince = performance.now()
    const onScroll = () => { busySince = performance.now() }
    const schedule = () => { handle = window.requestIdleCallback(tryMount) }
    const tryMount = () => {
      // The intro (and any open overlay) holds the scroll lock; the hero entrance plays in the first ~1.5s after it.
      if (document.documentElement.style.overflow === 'hidden') busySince = performance.now()
      if (performance.now() - busySince < 2000) timer = window.setTimeout(schedule, 500)
      else setIdle(true)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    schedule()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.cancelIdleCallback(handle)
      window.clearTimeout(timer)
    }
  }, [])
  const ready = useDeferredValue(nearby || idle)
  return (
    <section
      ref={track}
      id="craft"
      aria-labelledby="film-title"
      className={still ? 'section-y scroll-mt-20 bg-canvas text-ink' : 'relative h-[740svh] scroll-mt-0 bg-canvas text-ink'}
    >
      {!still && <h2 id="film-title" className="sr-only">How I make a screen better.</h2>}
      {(still || ready) && <FilmStage key={still ? 'static' : 'motion'} track={track} still={still} />}
    </section>
  )
}

function FilmStage({ track, still }: { track: RefObject<HTMLElement | null>; still: boolean }) {
  const box = useRef<HTMLDivElement>(null)

  const { w, h } = useSize(box)
  const inView = useInView(track, { margin: '250px 0px' })

  const { scrollYProgress: raw } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const eased = useSpring(raw, { stiffness: 220, damping: 28, mass: 0.4 })
  const nativeProgress = useTransform(raw, (v) => v)
  const p = still ? nativeProgress : eased

  const progressRef = useRef(0)
  const sizeRef = useRef({ w: 0, h: 0 })
  sizeRef.current = { w, h }

  const surfaceToneRef = useRef<'light' | 'dark'>('light')
  const finaleInteractiveRef = useRef(false)
  const deckIdxRef = useRef(-1)

  const [surfaceTone, setSurfaceTone] = useState<'light' | 'dark'>('light')
  const [finaleInteractive, setFinaleInteractive] = useState(false)

  /* ---------- Chrome Refs ---------- */
  const progressBarWrapRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)

  /* ---------- Act 1 Refs ---------- */
  const act1Ref = useRef<HTMLDivElement>(null)
  const beat1SlamRef = useRef<HTMLParagraphElement>(null)
  const beat2WrapRef = useRef<HTMLParagraphElement>(null)
  const beat2WordRefs = useRef<Array<HTMLSpanElement | null>>([])
  const noiseWrapRef = useRef<HTMLDivElement>(null)
  const noiseLettersRef = useRef<HTMLParagraphElement>(null)
  const noiseCharRefs = useRef<Array<HTMLSpanElement | null>>([])
  const stripWrapRef = useRef<HTMLDivElement>(null)
  const stripCopyRef = useRef<HTMLParagraphElement>(null)
  const stripVectorRef = useRef<HTMLDivElement>(null)

  /* ---------- Act 2 Refs ---------- */
  const act2Ref = useRef<HTMLDivElement>(null)
  const act2QWrapRef = useRef<HTMLParagraphElement>(null)
  const act2QWordRefs = useRef<Array<HTMLSpanElement | null>>([])
  const act2SignalWrapRef = useRef<HTMLDivElement>(null)
  const act2CapWordRefs = useRef<Array<HTMLSpanElement | null>>([])
  const act2PhoneMotionRef = useRef<HTMLDivElement>(null)
  const act2InnerScrollRef = useRef<HTMLDivElement>(null)

  /* ---------- Act 3 Refs ---------- */
  const act3Ref = useRef<HTMLDivElement>(null)
  const act3Head1Ref = useRef<HTMLParagraphElement>(null)
  const act3Head1WordRefs = useRef<Array<HTMLSpanElement | null>>([])
  const act3Head2Ref = useRef<HTMLParagraphElement>(null)
  const act3Head2WordRefs = useRef<Array<HTMLSpanElement | null>>([])
  const cardSlotRefs = useRef<Array<HTMLDivElement | null>>([])
  const cardShadeRefs = useRef<Array<HTMLDivElement | null>>([])
  const deckBarRefs = useRef<Array<HTMLSpanElement | null>>([])
  const deckDoneRef = useRef<HTMLSpanElement>(null)
  const deckPendingRef = useRef<HTMLSpanElement>(null)
  const deckPassRingRef = useRef<HTMLDivElement>(null)
  const compactBarRef = useRef<HTMLDivElement>(null)
  const deckCounterRef = useRef<HTMLParagraphElement>(null)

  /* ---------- Act 4 Refs ---------- */
  const act4Ref = useRef<HTMLDivElement>(null)
  const act4CapRefs = useRef<Array<HTMLParagraphElement | null>>([])
  const act4PhoneRefs = useRef<Array<HTMLDivElement | null>>([])

  /* ---------- Act 5 Refs ---------- */
  const act5Ref = useRef<HTMLDivElement>(null)
  const typewriterTrackRef = useRef<HTMLDivElement>(null)
  const typedTextRef = useRef<HTMLSpanElement>(null)
  const typewriterMeasureRef = useRef<HTMLSpanElement>(null)
  const typewriterWidthRef = useRef(0)
  const punch1Ref = useRef<HTMLParagraphElement>(null)
  const punch2Ref = useRef<HTMLParagraphElement>(null)

  /* ---------- Act 6 Refs ---------- */
  const act6Ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = typewriterMeasureRef.current
    if (!element) return
    let disposed = false
    const measure = () => {
      if (!disposed) typewriterWidthRef.current = element.getBoundingClientRect().width
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    measure()
    void document.fonts.ready.then(measure)
    return () => { disposed = true; observer.disconnect() }
  }, [still])

  const applyFrame = useCallback((rawV: number) => {
    const v = clamp01(rawV)
    progressRef.current = v
    const stageW = sizeRef.current.w || window.innerWidth || 1280

    /* ----- Coarse UI State Sync ----- */
    const nextTone: 'light' | 'dark' = v < 0.185 || v >= 0.942 ? 'light' : 'dark'
    if (nextTone !== surfaceToneRef.current) {
      surfaceToneRef.current = nextTone
      setSurfaceTone(nextTone)
    }

    const nextFinaleInteractive = v >= 0.855
    if (nextFinaleInteractive !== finaleInteractiveRef.current) {
      finaleInteractiveRef.current = nextFinaleInteractive
      setFinaleInteractive(nextFinaleInteractive)
    }

    /* ----- Chrome: Bottom Hairline Blend-Out ----- */
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${v.toFixed(4)})`
    }
    if (progressBarWrapRef.current) {
      const barOp = 1 - easeInOutQuart(seg(v, 0.92, 0.955))
      progressBarWrapRef.current.style.opacity = barOp.toFixed(3)
    }


    /* =================================================================
     * ACT 1 (0.000 - 0.185): Pure White Kinetic Opener
     * ================================================================= */
    const act1Visible = v < 0.19
    if (act1Ref.current) {
      setActVisibility(act1Ref.current, act1Visible)
      act1Ref.current.style.opacity = act1Visible ? (1 - seg(v, 0.182, 0.189)).toFixed(3) : '0'
    }

    if (act1Visible) {
      // Beat 1: "Most screens" zoom-out slam (immediately readable at v=0)
      if (beat1SlamRef.current) {
        if (v <= 0.047) {
          const enter = easeOutExpo(seg(v, 0, 0.022))
          const out = easeInQuint(seg(v, 0.036, 0.046))
          const sc = 1.24 - enter * 0.24 - out * 0.08
          const y = -out * 28
          const op = 1 - out
          beat1SlamRef.current.style.visibility = op > 0.01 ? 'visible' : 'hidden'
          beat1SlamRef.current.style.opacity = op.toFixed(3)
          beat1SlamRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`
        } else {
          beat1SlamRef.current.style.visibility = 'hidden'
          beat1SlamRef.current.style.opacity = '0'
        }
      }

      // Beat 2: "start as pure" 3-word staggered pop -> reverse lift
      if (beat2WrapRef.current) {
        const activeB2 = v >= 0.042 && v <= 0.1
        beat2WrapRef.current.style.visibility = activeB2 ? 'visible' : 'hidden'
        if (activeB2) {
          animateWordWave(beat2WordRefs.current, v, 0.044, 0.068, 0.086, 0.098)
        }
      }

      // Beat 3: "NOISE" 5-letter L->R pop -> exponential AE tracking explosion
      if (noiseWrapRef.current && noiseLettersRef.current) {
        const activeNoise = v >= 0.094 && v <= 0.144
        noiseWrapRef.current.style.visibility = activeNoise ? 'visible' : 'hidden'
        if (activeNoise) {
          const letters = noiseCharRefs.current
          const explode = easeInQuint(seg(v, 0.118, 0.142))
          for (let i = 0; i < letters.length; i++) {
            const ch = letters[i]
            if (!ch) continue
            const cIn = seg(v, 0.096 + i * 0.0032, 0.106 + i * 0.0032)
            const e = easeOutBack(cIn)
            const cOut = easeInQuint(seg(v, 0.132, 0.142))
            const op = easeOutExpo(cIn) * (1 - cOut)
            const y = (1 - e) * 18
            ch.style.opacity = op.toFixed(3)
            ch.style.transform = `translate3d(${((i - (letters.length - 1) / 2) * explode * 2.55).toFixed(3)}em, ${y.toFixed(1)}px, 0) scale(${(0.84 + e * 0.16).toFixed(3)})`
          }

          const sc = 1 + explode * 0.34
          noiseLettersRef.current.style.transform = `scale(${sc.toFixed(3)})`
          noiseLettersRef.current.style.opacity = (1 - easeInOutQuart(seg(v, 0.134, 0.142))).toFixed(3)
        }
      }

      // Beat 4: "So I strip it back." + tilted minimal vector phone sketch rising cleanly
      if (stripWrapRef.current && stripCopyRef.current && stripVectorRef.current) {
        const activeStrip = v >= 0.136 && v <= 0.187
        stripWrapRef.current.style.visibility = activeStrip ? 'visible' : 'hidden'
        if (activeStrip) {
          const inCopy = easeOutExpo(seg(v, 0.138, 0.155))
          const glideUp = easeInOutQuart(seg(v, 0.15, 0.168))
          const inVec = easeOutExpo(seg(v, 0.148, 0.168))
          const exitAll = easeInQuint(seg(v, 0.178, 0.186))

          const copyY = (1 - inCopy) * 20 - glideUp * 12 - exitAll * 18
          stripCopyRef.current.style.opacity = (inCopy * (1 - exitAll)).toFixed(3)
          stripCopyRef.current.style.transform = `translate3d(0, ${copyY.toFixed(1)}px, 0)`

          const vecY = (1 - inVec) * 84 + exitAll * 32
          const vecRot = -14 + (1 - inVec) * 4
          const vecScale = 0.9 + inVec * 0.1
          stripVectorRef.current.style.opacity = (inVec * (1 - exitAll)).toFixed(3)
          stripVectorRef.current.style.transform = `translate3d(0, ${vecY.toFixed(1)}px, 0) rotate(${vecRot.toFixed(2)}deg) scale(${vecScale.toFixed(3)})`
        }
      }
    }

    /* =================================================================
     * ACT 2 (0.185 - 0.335): Hard Dark Cut + Bottom-Rising Hero Phone
     * ================================================================= */
    const act2Visible = v >= 0.183 && v <= 0.338
    if (act2Ref.current) {
      setActVisibility(act2Ref.current, act2Visible)
      act2Ref.current.style.opacity = act2Visible ? '1' : '0'
    }

    if (act2Visible) {
      // "What if clarity came first?"
      if (act2QWrapRef.current) {
        const showQ = v >= 0.185 && v <= 0.238
        act2QWrapRef.current.style.visibility = showQ ? 'visible' : 'hidden'
        if (showQ) {
          animateWordWave(act2QWordRefs.current, v, 0.187, 0.212, 0.222, 0.236)
        }
      }

      // "Start with the real signal." + Giant Bottom-Rising HomeScreen Phone
      if (act2SignalWrapRef.current && act2PhoneMotionRef.current) {
        const showSignal = v >= 0.233 && v <= 0.337
        act2SignalWrapRef.current.style.visibility = showSignal ? 'visible' : 'hidden'
        if (showSignal) {
          animateWordWave(act2CapWordRefs.current, v, 0.235, 0.258, 0.314, 0.332)

          const rise = easeOutExpo(seg(v, 0.236, 0.268))
          const whipOut = easeInQuint(seg(v, 0.312, 0.336))

          const yPct = 115 - rise * 115
          const xPx = -whipOut * stageW * 0.98
          const phoneOp = clamp01(rise * 2.2) * (1 - seg(v, 0.326, 0.336))

          act2PhoneMotionRef.current.style.opacity = phoneOp.toFixed(3)
          act2PhoneMotionRef.current.style.transform = `translate3d(${xPx.toFixed(1)}px, ${yPct.toFixed(2)}%, 0)`

          // Gentle internal scroll inside the HomeScreen while held
          if (act2InnerScrollRef.current) {
            const innerT = easeInOutQuart(seg(v, 0.268, 0.312))
            act2InnerScrollRef.current.style.transform = `translate3d(0, ${(-innerT * 115).toFixed(1)}px, 0)`
          }
        }
      }
    }

    /* =================================================================
     * ACT 3 (0.335 - 0.560): Signature 3D Stacked Peeling Card Deck
     * ================================================================= */
    const act3Visible = v >= 0.332 && v <= 0.565
    if (act3Ref.current) {
      setActVisibility(act3Ref.current, act3Visible)
      act3Ref.current.style.opacity = act3Visible ? '1' : '0'
    }

    if (act3Visible) {
      const deckIn = easeOutExpo(seg(v, 0.334, 0.354))
      if (act3Head1Ref.current) {
        const showH1 = v < 0.438
        act3Head1Ref.current.style.visibility = showH1 ? 'visible' : 'hidden'
        if (showH1) {
          animateWordWave(act3Head1WordRefs.current, v, 0.335, 0.362, 0.422, 0.436)
        }
      }
      if (act3Head2Ref.current) {
        const showH2 = v >= 0.432
        act3Head2Ref.current.style.visibility = showH2 ? 'visible' : 'hidden'
        if (showH2) {
          animateWordWave(act3Head2WordRefs.current, v, 0.434, 0.456, 0.545, 0.56)
        }
      }

      // 5 full cards + 6th compact bar at deckProgress ∈ [0, 5]
      const deckProgress = seg(v, 0.345, 0.545) * 5
      const curFrontIdx = Math.min(4, Math.max(0, Math.round(deckProgress)))

      for (let i = 0; i < 5; i++) {
        const slot = cardSlotRefs.current[i]
        const shade = cardShadeRefs.current[i]
        if (!slot) continue

        const rel = i - deckProgress

        if (rel < -0.95 || rel > 3.95) {
          slot.style.visibility = 'hidden'
          slot.style.opacity = '0'
          continue
        }

        slot.style.visibility = 'visible'
        let y = 0
        let sc = 1
        let op = 1
        let rotX = 0
        let shadeOp = 0

        if (rel >= 0) {
          // Stacked behind front card: peeking neatly above with progressive scale depth
          y = -14 * rel - 1.5 * rel * rel + (1 - deckIn) * 32
          sc = (1 - 0.055 * rel) * (0.94 + deckIn * 0.06)
          op = clamp01(1 - 0.16 * rel) * deckIn
          shadeOp = clamp01(rel * 0.14)
        } else {
          // Peeling & dropping off the bottom with speed-graph acceleration
          const absRel = -rel
          const drop = easeInQuint(absRel)
          y = drop * 480
          sc = 1 + drop * 0.08
          rotX = -drop * 7
          // Each card clears early in its fall, so it never slides under the counter or the deadline bar.
          op = 1 - seg(absRel, 0.12, 0.45)

        }

        slot.style.zIndex = String(30 - i)
        slot.style.opacity = op.toFixed(3)
        slot.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) perspective(900px) rotateX(${rotX.toFixed(2)}deg) scale(${sc.toFixed(4)})`

        if (shade) {
          shade.style.opacity = shadeOp.toFixed(3)
        }

        // Scroll-linked micro-animations inside active front cards
        if (i === 0) {
          const barGrow = 0.25 + 0.75 * easeOutExpo(clamp01(1 - Math.max(0, rel)))
          for (let b = 0; b < deckBarRefs.current.length; b++) {
            const bar = deckBarRefs.current[b]
            if (bar) bar.style.transform = `scaleY(${barGrow.toFixed(3)})`
          }
        } else if (i === 2) {
          const fwGrow = easeOutExpo(clamp01(1.3 - Math.abs(rel)))
          if (deckDoneRef.current) {
            deckDoneRef.current.style.transform = `scaleX(${fwGrow.toFixed(3)})`
          }
          if (deckPendingRef.current) {
            deckPendingRef.current.style.transform = `scaleX(${fwGrow.toFixed(3)})`
          }
        } else if (i === 3 && deckPassRingRef.current) {
          const ringRot = -90 + (1 - clamp01(rel)) * 22
          deckPassRingRef.current.style.transform = `rotate(${ringRot.toFixed(1)}deg)`
        }
      }

      // 6th Compact Deadline Bar popping cleanly as card 5 peels off
      if (compactBarRef.current) {
        const relBar = 5 - deckProgress
        if (relBar < 0.85 && v <= 0.563) {
          const barPop = easeOutBack(seg(deckProgress, 4.35, 4.92))
          const barExit = easeInQuint(seg(v, 0.545, 0.562))
          const y = (1 - barPop) * 36 + barExit * 340
          const sc = 0.88 + barPop * 0.12 + barExit * 0.05
          const op = clamp01(barPop * 1.4) * (1 - seg(v, 0.554, 0.562))
          compactBarRef.current.style.visibility = op > 0.01 ? 'visible' : 'hidden'
          compactBarRef.current.style.opacity = op.toFixed(3)
          compactBarRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`
        } else {
          compactBarRef.current.style.visibility = 'hidden'
          compactBarRef.current.style.opacity = '0'
        }
      }

      // Counter below card deck
      if (deckCounterRef.current) {
        const showCompactLabel = deckProgress >= 4.55
        const targetIdx = showCompactLabel ? 5 : curFrontIdx
        if (targetIdx !== deckIdxRef.current) {
          deckIdxRef.current = targetIdx
          deckCounterRef.current.textContent =
            targetIdx === 5
              ? '06 / 06 · Actionable deadline bar'
              : `0${targetIdx + 1} / 05 · ${DECK_CARDS[targetIdx].label}`
        }
        const counterOp = deckIn * (1 - seg(v, 0.545, 0.558))
        deckCounterRef.current.style.opacity = (counterOp * 0.65).toFixed(3)
      }
    }

    /* =================================================================
     * ACT 4 (0.560 - 0.735): Horizontal Phone Whip-Carousel (3 Real Views)
     * ================================================================= */
    const act4Visible = v >= 0.558 && v <= 0.74
    if (act4Ref.current) {
      setActVisibility(act4Ref.current, act4Visible)
      act4Ref.current.style.opacity = act4Visible ? '1' : '0'
    }

    if (act4Visible) {
      const captionWindows: Array<[number, number, number, number]> = [
        [0.562, 0.582, 0.606, 0.618],
        [0.622, 0.64, 0.664, 0.676],
        [0.68, 0.698, 0.716, 0.732],
      ]

      for (let i = 0; i < 3; i++) {
        const cap = act4CapRefs.current[i]
        if (!cap) continue
        const [a, b, c, d] = captionWindows[i]
        const cin = easeOutExpo(seg(v, a, b))
        const cout = easeInQuint(seg(v, c, d))
        const op = cin * (1 - cout)
        const y = (1 - cin) * 16 - cout * 16
        cap.style.visibility = op > 0.01 ? 'visible' : 'hidden'
        cap.style.opacity = op.toFixed(3)
        cap.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`
      }

      // View 1: HomeScreen rises from below, then exits left
      const p0 = act4PhoneRefs.current[0]
      if (p0) {
        if (v >= 0.559 && v <= 0.638) {
          const rise = easeOutExpo(seg(v, 0.56, 0.584))
          const whipR = easeInQuint(seg(v, 0.61, 0.636))
          const y = (1 - rise) * 420
          const x = -whipR * stageW * 0.95
          const sc = 0.94 + rise * 0.06
          const op = clamp01(rise * 2) * (1 - seg(v, 0.628, 0.637))
          p0.style.visibility = op > 0.01 ? 'visible' : 'hidden'
          p0.style.opacity = op.toFixed(3)
          p0.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`

        } else {
          p0.style.visibility = 'hidden'
          p0.style.opacity = '0'
        }
      }

      // View 2: AssignmentsScreen enters from right, exits left
      const p1 = act4PhoneRefs.current[1]
      if (p1) {
        if (v >= 0.609 && v <= 0.696) {
          const whipIn = easeOutExpo(seg(v, 0.612, 0.638))
          const whipOut = easeInQuint(seg(v, 0.668, 0.694))
          const x = (1 - whipIn) * stageW * 0.95 - whipOut * stageW * 0.95
          const op = clamp01(whipIn * 2.2) * (1 - seg(v, 0.686, 0.695))
          p1.style.visibility = op > 0.01 ? 'visible' : 'hidden'
          p1.style.opacity = op.toFixed(3)
          p1.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`
        } else {
          p1.style.visibility = 'hidden'
          p1.style.opacity = '0'
        }
      }

      // View 3: LibraryScreen enters from right, exits left into Act 5
      const p2 = act4PhoneRefs.current[2]
      if (p2) {
        if (v >= 0.667 && v <= 0.74) {
          const whipIn = easeOutExpo(seg(v, 0.67, 0.696))
          const whipOut = easeInQuint(seg(v, 0.716, 0.738))
          const x = (1 - whipIn) * stageW * 0.95 - whipOut * stageW * 0.98
          const op = clamp01(whipIn * 2.2) * (1 - seg(v, 0.73, 0.739))
          p2.style.visibility = op > 0.01 ? 'visible' : 'hidden'
          p2.style.opacity = op.toFixed(3)
          p2.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`
        } else {
          p2.style.visibility = 'hidden'
          p2.style.opacity = '0'
        }
      }
    }

    /* =================================================================
     * ACT 5 (0.735 - 0.855): Camera-Tracking Typewriter + Two-Beat Punchline
     * ================================================================= */
    const act5Visible = v >= 0.733 && v <= 0.86
    if (act5Ref.current) {
      setActVisibility(act5Ref.current, act5Visible)
      act5Ref.current.style.opacity = act5Visible ? '1' : '0'
    }

    if (act5Visible) {
      // Camera-tracking horizontal typewriter marquee
      if (typewriterTrackRef.current && typedTextRef.current) {
        const showType = v >= 0.734 && v <= 0.806
        typewriterTrackRef.current.style.visibility = showType ? 'visible' : 'hidden'
        if (showType) {
          const typeT = seg(v, 0.738, 0.79)
          const chars = Math.min(TYPEWRITER_TEXT.length, Math.max(2, Math.round(typeT * TYPEWRITER_TEXT.length)))
          const slice = TYPEWRITER_TEXT.slice(0, chars)
          if (typedTextRef.current.textContent !== slice) {
            typedTextRef.current.textContent = slice
          }
          const caretOffset = typewriterWidthRef.current * chars / TYPEWRITER_TEXT.length
          const anchorX = stageW * 0.34
          const panX = Math.max(0, caretOffset - anchorX)
          const fadeIn = easeOutExpo(seg(v, 0.735, 0.744))
          const fadeOut = 1 - easeInQuint(seg(v, 0.792, 0.804))
          const startX = stageW * 0.5 - Math.min(anchorX, caretOffset * 0.5) - panX
          typewriterTrackRef.current.style.opacity = (fadeIn * fadeOut).toFixed(3)
          typewriterTrackRef.current.style.transform = `translate3d(${startX.toFixed(1)}px, -50%, 0)`
        }
      }

      // Punchline 1: "No fluff." (-1.5deg tilted)
      if (punch1Ref.current) {
        const showP1 = v >= 0.802 && v <= 0.831
        punch1Ref.current.style.visibility = showP1 ? 'visible' : 'hidden'
        if (showP1) {
          const pin = easeOutBack(seg(v, 0.804, 0.816))
          const pout = easeInQuint(seg(v, 0.822, 0.83))
          const op = easeOutExpo(seg(v, 0.804, 0.812)) * (1 - pout)
          const sc = 0.88 + pin * 0.12 + pout * 0.04
          const y = (1 - pin) * 18 - pout * 24
          punch1Ref.current.style.opacity = op.toFixed(3)
          punch1Ref.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(-1.5deg) scale(${sc.toFixed(3)})`
        }
      }

      // Punchline 2: "Just craft." (-1.5deg tilted)
      if (punch2Ref.current) {
        const showP2 = v >= 0.828 && v <= 0.858
        punch2Ref.current.style.visibility = showP2 ? 'visible' : 'hidden'
        if (showP2) {
          const pin = easeOutBack(seg(v, 0.83, 0.842))
          const pout = easeInQuint(seg(v, 0.847, 0.856))
          const op = easeOutExpo(seg(v, 0.83, 0.838)) * (1 - pout)
          const sc = 0.88 + pin * 0.12 + pout * 0.04
          const y = (1 - pin) * 18 - pout * 20
          punch2Ref.current.style.opacity = op.toFixed(3)
          punch2Ref.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(-1.5deg) scale(${sc.toFixed(3)})`
        }
      }
    }

    /* =================================================================
     * ACT 6 (0.855 - 1.000): Interactive Before/After + Pure White Blend-Out
     * ================================================================= */
    const act6Visible = v >= 0.85
    if (act6Ref.current) {
      setActVisibility(act6Ref.current, act6Visible)
      if (act6Visible) {
        const enter = easeOutExpo(seg(v, 0.852, 0.884))
        const y = (1 - enter) * 26
        act6Ref.current.style.opacity = enter.toFixed(3)
        act6Ref.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`
      } else {
        act6Ref.current.style.opacity = '0'
      }
    }
  }, [])

  useMotionValueEvent(p, 'change', applyFrame)

  useEffect(() => {
    applyFrame(p.get())
  }, [applyFrame, p, w, h])

  if (still) {
    return (
      <div className="wrap">
        <SectionHead
          id="film-title"
          title="How I make a screen better."
          lead="Most screens start as pure noise. So I strip it back. Start with the real signal. Hierarchy before decoration."
        />

        <div ref={box} className="mt-12 text-center">
          <ComparisonStage paired={w >= 620} landscape={false} finaleScale={w ? Math.min(0.9, w / PHONE_W) : 0.8} isLightChrome finaleInteractive stageWidth={w} />
        </div>
      </div>
    )
  }

  const heroPhoneScale =
    w && h ? Math.max(0.5, Math.min(1.2, (h - 220) / PHONE_H, (w - 64) / PHONE_W)) : 0.82
  // Room above for the caption; on large screens the phone grows to full design size so its text stays readable.
  const carouselPhoneScale =
    w && h ? Math.max(0.5, Math.min(1.3, (h - 230) / PHONE_H, (w - 72) / PHONE_W)) : 0.7
  const paired = w >= 680 && h >= 520
  const landscape = h > 0 && h < 520 && w >= 540
  const reserved = landscape ? 70 : paired ? 260 : 310
  const finaleScale = w && h
    ? Math.max(0.28, Math.min(0.86, (h - reserved) / PHONE_H, (w - 64) / PHONE_W))
    : 0.72
  const isLightChrome = surfaceTone === 'light'

  return (
      <div
        ref={box}
        className={`h-stage sticky top-0 overflow-hidden transition-colors duration-300 ${
          isLightChrome ? 'bg-canvas text-ink' : 'bg-[#030408] text-white'
        }`}
      >
        <Suspense fallback={null}>
          <CraftScene3D progressRef={progressRef} progress={p} active={inView} />
        </Suspense>

        {/* Stage Content */}
        <div className="relative z-10 size-full overflow-hidden">
          {/* ===============================================================
           * ACT 1: Pure White Kinetic Opener
           * =============================================================== */}
          <div
            ref={act1Ref}
            className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center"
          >
            {/* Beat 1: Zoom-out slam */}
            <p
              ref={beat1SlamRef}
              className="absolute text-[clamp(2.25rem,6vw,4.75rem)] font-semibold tracking-[-0.045em] text-ink"
            >
              Most screens
            </p>

            {/* Beat 2: 3-word staggered wave */}
            <p
              ref={beat2WrapRef}
              className="invisible absolute flex flex-wrap justify-center gap-x-[0.3em] text-[clamp(1.9rem,4.8vw,4rem)] font-medium tracking-[-0.035em] text-ink"
            >
              {['start', 'as', 'pure'].map((word, idx) => (
                <span
                  key={word}
                  ref={(el) => {
                    beat2WordRefs.current[idx] = el
                  }}
                  className="inline-block"
                >
                  {word}
                </span>
              ))}
            </p>

            {/* Beat 3: "NOISE" L->R pop + exponential letter-spacing explosion */}
            <div
              ref={noiseWrapRef}
              className="invisible absolute flex items-center justify-center"
            >
              <p
                ref={noiseLettersRef}
                className="flex items-center justify-center text-[clamp(2.75rem,8vw,6.25rem)] leading-none font-bold tracking-[0.02em] text-ink uppercase"
              >
                {'NOISE'.split('').map((ch, idx) => (
                  <span
                    key={`${ch}-${idx}`}
                    ref={(el) => {
                      noiseCharRefs.current[idx] = el
                    }}
                    className="inline-block"
                  >
                    {ch}
                  </span>
                ))}
              </p>
            </div>

            {/* Beat 4: "So I strip it back." + tilted minimal wireframe phone vector */}
            <div
              ref={stripWrapRef}
              className="invisible absolute flex flex-col items-center justify-center"
            >
              <p
                ref={stripCopyRef}
                className="text-[clamp(1.75rem,3.6vw,3rem)] font-medium tracking-[-0.035em] text-ink"
              >
                So I strip it <span className="font-semibold text-brand">back.</span>
              </p>

              <div ref={stripVectorRef} aria-hidden="true" className="mt-8">
                <svg width="164" height="190" viewBox="0 0 164 190" fill="none">
                  {/* Minimal dashed orbital signal arc */}
                  <path
                    d="M114 58C136 62 150 78 150 100C150 124 132 142 108 144"
                    stroke="#0071e3"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    opacity="0.45"
                  />
                  {/* Tilted phone wireframe outline */}
                  <rect
                    x="22"
                    y="12"
                    width="88"
                    height="164"
                    rx="18"
                    fill="#ffffff"
                    stroke="#1d1d1f"
                    strokeWidth="2.5"
                  />
                  <rect x="52" y="21" width="28" height="5" rx="2.5" fill="#1d1d1f" />
                  {/* Clean prioritized blocks inside wireframe */}
                  <rect x="33" y="40" width="66" height="18" rx="6" fill="#0071e3" fillOpacity="0.12" stroke="#0071e3" strokeWidth="1.5" />
                  <rect x="33" y="68" width="66" height="36" rx="8" fill="#f5f5f7" stroke="#d2d2d7" strokeWidth="1.2" />
                  <rect x="41" y="77" width="32" height="5" rx="2.5" fill="#1d1d1f" fillOpacity="0.8" />
                  <rect x="41" y="88" width="48" height="4" rx="2" fill="#6e6e73" fillOpacity="0.45" />
                  <rect x="33" y="114" width="30" height="28" rx="6" fill="#f5f5f7" stroke="#d2d2d7" strokeWidth="1.2" />
                  <rect x="69" y="114" width="30" height="28" rx="6" fill="#0071e3" fillOpacity="0.9" />
                  {/* Floating cobalt signal badge */}
                  <circle cx="136" cy="96" r="16" fill="#ffffff" stroke="#0071e3" strokeWidth="2" />
                  <path d="M130 96L134.5 100.5L142.5 91.5" stroke="#0071e3" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>

          {/* ===============================================================
           * ACT 2: Hard Dark Cut + Bottom-Rising Hero Phone
           * =============================================================== */}
          <div
            ref={act2Ref}
            className="pointer-events-none invisible absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
          >
            <p
              ref={act2QWrapRef}
              className="invisible absolute flex max-w-[16ch] flex-wrap justify-center gap-x-[0.28em] text-[clamp(2rem,5vw,4.25rem)] leading-[1.1] font-medium tracking-[-0.04em] text-white/75"
            >
              {['What', 'if', 'clarity', 'came', 'first?'].map((word, idx) => (
                <span
                  key={word}
                  ref={(el) => {
                    act2QWordRefs.current[idx] = el
                  }}
                  className={`inline-block ${idx >= 3 ? 'font-semibold text-white' : ''}`}
                >
                  {word}
                </span>
              ))}
            </p>

            <div
              ref={act2SignalWrapRef}
              className="invisible absolute inset-0 flex flex-col items-center justify-center gap-[clamp(1.25rem,4vh,2.75rem)] overflow-hidden px-6 pt-16"
            >
              <p className="flex flex-wrap justify-center gap-x-[0.28em] text-[clamp(1.5rem,3.4vw,2.75rem)] leading-tight font-medium tracking-[-0.035em] text-white">
                {['Start', 'with', 'the', 'real', 'signal.'].map((word, idx) => (
                  <span
                    key={word}
                    ref={(el) => {
                      act2CapWordRefs.current[idx] = el
                    }}
                    className={`inline-block ${idx >= 3 ? 'font-semibold text-[#2997ff]' : ''}`}
                  >
                    {word}
                  </span>
                ))}
              </p>

              <div ref={act2PhoneMotionRef} className="shrink-0">
                <PhoneBezel scale={heroPhoneScale}>
                  <Dashboard scrollOffsetRef={act2InnerScrollRef} />
                </PhoneBezel>
              </div>
            </div>
          </div>

          {/* ===============================================================
           * ACT 3: Signature 3D Stacked Peeling Card Deck
           * =============================================================== */}
          <div
            ref={act3Ref}
            className="pointer-events-none invisible absolute inset-0 flex flex-col items-center justify-center px-5"
          >
            <div className="relative mb-12 flex h-[4.5rem] w-full items-center justify-center sm:mb-14">
              <p
                ref={act3Head1Ref}
                className="absolute flex max-w-[20ch] flex-wrap justify-center gap-x-[0.28em] text-center text-[clamp(1.45rem,3.2vw,2.65rem)] leading-tight font-medium tracking-[-0.035em] text-white"
              >
                {['Give', 'every', 'metric', 'one', 'clear', 'home.'].map((word, idx) => (
                  <span
                    key={word}
                    ref={(el) => {
                      act3Head1WordRefs.current[idx] = el
                    }}
                    className={`inline-block ${idx >= 3 ? 'font-bold italic' : ''}`}
                  >
                    {word}
                  </span>
                ))}
              </p>

              <p
                ref={act3Head2Ref}
                className="invisible absolute flex max-w-[20ch] flex-wrap justify-center gap-x-[0.28em] text-center text-[clamp(1.45rem,3.2vw,2.65rem)] leading-tight font-medium tracking-[-0.035em] text-white"
              >
                {['Hierarchy', 'before', 'decoration.'].map((word, idx) => (
                  <span
                    key={word}
                    ref={(el) => {
                      act3Head2WordRefs.current[idx] = el
                    }}
                    className={`inline-block ${idx >= 1 ? 'font-bold italic text-[#2997ff]' : ''}`}
                  >
                    {word}
                  </span>
                ))}
              </p>
            </div>

            <div className="relative h-[300px] w-[min(90vw,430px)] scale-90 sm:h-[325px]">
              {DECK_CARDS.map((cardItem, idx) => (
                <div
                  key={cardItem.id}
                  ref={(el) => {
                    cardSlotRefs.current[idx] = el
                  }}
                  style={{ color: C.text }}
                  className="invisible absolute inset-0 flex flex-col justify-center overflow-hidden rounded-[22px] border border-black/10 bg-white p-5 shadow-[0_32px_64px_-24px_rgba(0,0,0,0.65)] sm:p-6"
                >
                  {idx === 0 && <ClassesCardContent barRefs={deckBarRefs} />}
                  {idx === 1 && <KpiPairCardContent />}
                  {idx === 2 && <ProgressCardContent doneRef={deckDoneRef} pendingRef={deckPendingRef} />}
                  {idx === 3 && <AttendanceCardContent ringRef={deckPassRingRef} />}
                  {idx === 4 && <ScheduleCardContent />}

                  <div
                    ref={(el) => {
                      cardShadeRefs.current[idx] = el
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-black opacity-0"
                  />
                </div>
              ))}

              {/* 6th Compact Deadline Bar */}
              <div
                ref={compactBarRef}
                style={{ color: C.text }}
                className="invisible absolute inset-x-0 top-1/2 z-40 flex -translate-y-1/2 items-center justify-between gap-3 rounded-full border border-black/10 bg-white px-4 py-3 shadow-[0_24px_56px_-18px_rgba(0,0,0,0.75)] sm:px-5"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="size-2.5 shrink-0 rounded-full bg-[#f5a524]" />
                  <span className="truncate text-[13px] font-semibold tracking-[-0.015em] sm:text-[14px]">
                    <span className="sm:hidden">2 due this week</span>
                    <span className="hidden sm:inline">2 assignments due this week</span>
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0b2a7a] px-3 py-1.5 text-[12px] font-semibold text-white">
                  Open assignments
                  <ArrowRight size={12} strokeWidth={2.2} />
                </span>
              </div>
            </div>

            <p
              ref={deckCounterRef}
              className="relative z-50 mt-7 font-mono text-[12px] tracking-[0.06em] text-white/65 tabular-nums uppercase"
            >
              01 / 05 · Classes this week
            </p>
          </div>

          {/* ===============================================================
           * ACT 4: Horizontal Phone Whip-Carousel (3 Real Views)
           * =============================================================== */}
          <div
            ref={act4Ref}
            className="pointer-events-none invisible absolute inset-0 flex flex-col items-center justify-center px-5"
          >
            <div className="relative mb-6 flex h-12 w-full items-center justify-center">
              {[
                ['One glance.', 'Today at college'],
                ['No missed deadlines.', 'Assignments'],
                ['Everything in reach.', 'Library'],
              ].map(([title, sub], idx) => (
                <p
                  key={title}
                  ref={(el) => {
                    act4CapRefs.current[idx] = el
                  }}
                  className="invisible absolute text-center text-[clamp(1.35rem,3vw,2.25rem)] font-medium tracking-[-0.03em] text-white"
                >
                  {title}{' '}
                  <span className="font-normal text-white/55">{sub}</span>
                </p>
              ))}
            </div>

            <div className="relative flex items-center justify-center">
              <div
                ref={(el) => {
                  act4PhoneRefs.current[0] = el
                }}
                className="invisible"
              >
                <PhoneBezel scale={carouselPhoneScale}>
                  <Dashboard />
                </PhoneBezel>
              </div>

              <div
                ref={(el) => {
                  act4PhoneRefs.current[1] = el
                }}
                className="invisible absolute"
              >
                <PhoneBezel scale={carouselPhoneScale}>
                  <Assignments />
                </PhoneBezel>
              </div>

              <div
                ref={(el) => {
                  act4PhoneRefs.current[2] = el
                }}
                className="invisible absolute"
              >
                <PhoneBezel scale={carouselPhoneScale}>
                  <Library />
                </PhoneBezel>
              </div>
            </div>
          </div>

          {/* ===============================================================
           * ACT 5: Camera-Tracking Typewriter + Two-Beat Tilted Punchline
           * =============================================================== */}
          <div
            ref={act5Ref}
            className="pointer-events-none invisible absolute inset-0 overflow-hidden"
          >
            {/* Camera-tracking single-line horizontal typewriter */}
            <div
              ref={typewriterTrackRef}
              className="invisible absolute top-1/2 left-0 flex items-center whitespace-nowrap"
            >
              <p className="text-[clamp(1.85rem,4.8vw,4rem)] leading-none font-medium tracking-[-0.035em] text-white">
                <span ref={typewriterMeasureRef} aria-hidden="true" className="pointer-events-none invisible absolute whitespace-pre">{TYPEWRITER_TEXT}</span>
                <span ref={typedTextRef} />
                <span
                  aria-hidden="true"
                  className="ml-1 inline-block h-[0.9em] w-[3px] animate-pulse bg-[#0071e3] align-middle"
                />
              </p>
            </div>

            {/* Tilted Punchline Beat 1 */}
            <p
              ref={punch1Ref}
              className="invisible absolute inset-x-6 top-1/2 -translate-y-1/2 text-center text-[clamp(2.15rem,5.4vw,4.5rem)] leading-tight font-medium tracking-[-0.04em] text-white"
            >
              No <span className="font-bold italic text-[#2997ff]">fluff.</span>
            </p>

            {/* Tilted Punchline Beat 2 */}
            <p
              ref={punch2Ref}
              className="invisible absolute inset-x-6 top-1/2 -translate-y-1/2 text-center text-[clamp(2.15rem,5.4vw,4.5rem)] leading-tight font-medium tracking-[-0.04em] text-white"
            >
              Just <span className="font-bold italic">craft.</span>
            </p>
          </div>

          {/* ===============================================================
           * ACT 6: Interactive Before/After Finale + Pure White Blend-Out
           * =============================================================== */}
          <div
            ref={act6Ref}
            className={`invisible absolute inset-0 flex items-center justify-center px-4 text-center ${
              finaleInteractive ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 ${isLightChrome ? 'bg-canvas/90' : 'bg-[#030408]/45'}`} />
            <ComparisonStage
              paired={paired}
              landscape={landscape}
              finaleScale={finaleScale}
              isLightChrome={isLightChrome}
              finaleInteractive={finaleInteractive}
              stageWidth={w}
            />
          </div>
        </div>

        {/* Bottom 2px cobalt progress hairline — fades cleanly before <About /> */}
        <div
          ref={progressBarWrapRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[2px]"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-[#0071e3]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>
  )
}
