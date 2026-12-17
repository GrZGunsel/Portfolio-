import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { ChevronsLeftRight } from 'lucide-react'
import { PHONE_W, PhoneBezel, SCREEN_W } from './phone'
import { Dashboard, LegacyDashboard } from './portalScreens'

export function ComparisonStage({ paired, landscape, finaleScale, isLightChrome, finaleInteractive, stageWidth }: {
  stageWidth: number
  paired: boolean
  landscape: boolean
  finaleScale: number
  isLightChrome: boolean
  finaleInteractive: boolean
}) {
  const [comparison, setComparison] = useState(100)
  const [overlay, setOverlay] = useState(false)
  const sideBySide = paired && !overlay
  // Notes sit outside the two phones; show them only when both sides have room for a full note.
  const notesFit = stageWidth - (PHONE_W * finaleScale * 2 + 28) >= 2 * CALLOUT_W
  const secondary = isLightChrome ? 'text-ink-2' : 'text-white/85'
  const presets = paired
    ? [[0, 'Side by side'], [1, 'Drag to compare']] as const
    : [[0, 'Before'], [50, 'Compare'], [100, 'After']] as const
  const selectedIndex = paired ? Number(overlay) : Math.round(comparison / 50)

  return (
    <div className={`flex min-w-0 items-center justify-center ${landscape ? 'w-full gap-8' : 'flex-col gap-4 max-md:pb-10'} ${isLightChrome ? 'text-ink' : 'text-white'}`}>
      <div className={landscape ? 'max-w-[48%]' : 'max-w-2xl'}>
        <h3 className="text-[clamp(1.55rem,3.8vw,2.75rem)] leading-[1.08] font-semibold tracking-[-0.045em] text-balance">
          Same screen. A clearer view.
        </h3>
        <p className={`mx-auto mt-3 max-w-[53ch] text-[15px] leading-snug text-pretty sm:text-base ${secondary}`}>
          I put today’s class and the next deadline first, so students see what needs them now instead of digging through a notice board.
        </p>
        <div role="group" aria-label="Home screen comparison" className={`mt-4 inline-flex rounded-full p-1 ring-1 ${isLightChrome ? 'bg-studio ring-ink/10' : 'bg-white/8 ring-white/20'}`}>
          <div className="relative isolate grid grid-flow-col auto-cols-fr">
          <span aria-hidden="true" className={`pointer-events-none absolute inset-y-0 left-0 -z-10 rounded-full transition-transform duration-200 ease-(--ease-out) motion-reduce:transition-none ${isLightChrome ? 'bg-ink' : 'bg-white'}`}
            style={{ width: `${100 / presets.length}%`, transform: `translateX(${selectedIndex * 100}%)` }} />
            {presets.map(([value, label]) => {
              const selected = paired ? Number(overlay) === value : value === selectedIndex * 50
              return (
                <button key={label} type="button" aria-pressed={selected} disabled={!finaleInteractive}
                  onClick={() => {
                    if (paired) {
                      setOverlay(value === 1)
                      if (!overlay) setComparison(50)
                    } else setComparison(value)
                  }}
                  className={`min-h-11 rounded-full px-3 text-[13px] font-semibold transition-transform duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none sm:px-4 ${
                    selected ? isLightChrome ? 'text-canvas' : 'text-[#1d1d1f]'
                      : isLightChrome ? 'text-ink-2 hover:text-ink' : 'text-white/80 hover:text-white'
                  }`}>{label}</button>
              )
            })}
          </div>
        </div>
      </div>
      <div key={sideBySide ? 'paired' : 'slider'} className="comparison-view">
        {sideBySide ? (
          <div role="group" aria-label="Student portal mockups" className="flex items-start justify-center gap-5 lg:gap-7">
            {['Before', 'After'].map((label, index) => (
              <figure key={label} className="flex flex-col items-center gap-2">
                <figcaption className={`flex w-full items-center justify-between gap-2 border-b pb-2 text-left text-xs ${isLightChrome ? 'border-ink/15' : 'border-white/20'} ${secondary}`}>
                  <strong className={`rounded-full px-2.5 py-1 ${index ? (isLightChrome ? 'bg-brand/10 text-brand' : 'bg-[#2997ff]/20 text-[#a9d5ff]') : (isLightChrome ? 'bg-ink/8' : 'bg-white/10')}`}>{label}</strong>
                  {index ? 'Today first' : 'Raw notice board'}
                </figcaption>
                <div className="relative">
                  {index ? (
                    <span aria-hidden="true" className="pointer-events-none absolute -inset-20 -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(41,151,255,0.42),transparent)]" />
                  ) : null}
                  <div aria-hidden="true" className={index ? '' : 'opacity-80 saturate-[0.55]'}>
                    <PhoneBezel scale={finaleScale}>{index ? <Dashboard /> : <LegacyDashboard />}</PhoneBezel>
                  </div>
                  {notesFit && <Callouts side={index ? 'right' : 'left'} notes={index ? AFTER_NOTES : BEFORE_NOTES} scale={finaleScale} show={finaleInteractive} light={isLightChrome} positive={index === 1} />}
                </div>
              </figure>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <p className={`border-b pb-2 text-xs leading-6 ${isLightChrome ? 'border-ink/15' : 'border-white/20'} ${secondary}`}>Drag the divider to compare</p>
            <PhoneBezel scale={finaleScale}>
              <ScreenComparison value={comparison} onChange={setComparison} active={finaleInteractive} />
            </PhoneBezel>
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------- Before / After callouts ---------- */

/** Width a note needs beside its phone: line, number and the longest note at 13px, plus a margin. */
const CALLOUT_W = 250

/** [y position on the 300 × 620 phone, note]. Placed beside the phone they explain, when the stage has room. */
const BEFORE_NOTES: [number, string][] = [
  [110, 'Six tabs, no priority'],
  [186, 'Numbers without context'],
  [350, 'Codes instead of words'],
]
const AFTER_NOTES: [number, string][] = [
  [111, 'Results alert, up top'],
  [276, 'Today’s class at a glance'],
  [470, 'Next deadline in red'],
]

function Callouts({ side, notes, scale, show, light, positive }: {
  side: 'left' | 'right'
  notes: [number, string][]
  scale: number
  show: boolean
  light: boolean
  positive: boolean
}) {
  const right = side === 'right'
  const badge = positive
    ? light ? 'bg-brand text-white' : 'bg-[#2997ff] text-white'
    : light ? 'bg-ink/10 text-ink-2' : 'bg-white/12 text-white/70'
  const text = positive
    ? light ? 'text-ink' : 'text-white'
    : light ? 'text-ink-2' : 'text-white/60'
  return (
    <ul aria-label={positive ? 'What changed' : 'What was wrong'} className={`pointer-events-none absolute inset-y-0 w-[200px] ${right ? 'left-full' : 'right-full'}`}>
      {notes.map(([y, note], i) => (
        <li
          key={note}
          className={`absolute flex -translate-y-1/2 items-center gap-2.5 text-[13px] leading-tight font-medium whitespace-nowrap transition-[opacity,translate] duration-500 ease-(--ease-out) motion-reduce:transition-none ${
            right ? 'left-0' : 'right-0 flex-row-reverse text-right'
          } ${text} ${show ? 'opacity-100' : `opacity-0 ${right ? '-translate-x-2' : 'translate-x-2'}`}`}
          style={{ top: y * scale, transitionDelay: show ? `${250 + i * 150}ms` : '0ms' }}
        >
          <span aria-hidden="true" className={`h-px w-7 ${light ? 'bg-ink/25' : 'bg-white/30'}`} />
          <span aria-hidden="true" className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-semibold tabular-nums ${badge}`}>
            {i + 1}
          </span>
          {note}
        </li>
      ))}
    </ul>
  )
}

/* ---------- Before / After split slider ---------- */

function ScreenComparison({
  value,
  onChange,
  active,
}: {
  value: number
  onChange: (value: number) => void
  active: boolean
}) {
  const screen = useRef<HTMLDivElement>(null)
  const updateFromPointer = (clientX: number) => {
    const bounds = screen.current?.getBoundingClientRect()
    if (!bounds?.width) return
    onChange(Math.round(Math.max(0, Math.min(100, 100 - ((clientX - bounds.left) / bounds.width) * 100))))
  }
  const split = SCREEN_W * (100 - value) / 100
  const releasePointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }

  return (
    <div ref={screen} role="slider" aria-label="Reveal the redesigned home screen"
      aria-orientation="horizontal" aria-valuemin={0} aria-valuemax={100}
      aria-valuenow={value} aria-valuetext={`${value}% redesigned home screen`}
      tabIndex={active ? 0 : -1} aria-hidden={!active}
      className={`relative size-full touch-pan-y outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand ${active ? 'cursor-ew-resize' : 'pointer-events-none'}`}
      onPointerDown={event => {
        if (!active || event.button !== 0) return
        event.currentTarget.focus({ preventScroll: true })
        event.currentTarget.setPointerCapture(event.pointerId)
        updateFromPointer(event.clientX)
      }}
      onPointerMove={event => {
        if (active && event.currentTarget.hasPointerCapture(event.pointerId)) updateFromPointer(event.clientX)
      }}
      onPointerUp={releasePointer} onPointerCancel={releasePointer}
      onKeyDown={event => {
        if (!active) return
        const next = event.key === 'ArrowRight' || event.key === 'ArrowUp' ? value + 5
          : event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? value - 5
          : event.key === 'PageUp' ? value + 10 : event.key === 'PageDown' ? value - 10
          : event.key === 'Home' ? 0 : event.key === 'End' ? 100 : null
        if (next === null) return
        event.preventDefault()
        onChange(Math.max(0, Math.min(100, next)))
      }}>
      <div aria-hidden="true" className="pointer-events-none size-full select-none">
        <Dashboard />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${value}% 0 0)` }}><LegacyDashboard /></div>
        {value > 0 && value < 100 && <>
          <span className="absolute inset-y-0 left-0 z-10 w-0.5 bg-brand shadow-[0_0_8px_#00000035]" style={{ transform: `translate3d(${Math.max(0, Math.min(SCREEN_W - 2, split - 1))}px,0,0)` }} />
          <span className="absolute top-1/2 left-0 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-black/10 bg-white text-[#0066cc] shadow-lg"
            style={{ transform: `translate3d(${Math.max(0, Math.min(SCREEN_W - 44, split - 22))}px,0,0)` }}>
            <ChevronsLeftRight size={20} strokeWidth={2} />
          </span>
        </>}
      </div>
    </div>
  )
}
