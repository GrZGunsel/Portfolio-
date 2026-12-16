import { useEffect, useMemo, useRef, useState } from 'react'
import { LayoutGroup, MotionConfig } from 'framer-motion'
import IntroCurtain from './components/IntroCurtain'
import Hero from './components/Hero'
import Companies from './components/Companies'
import ScreenFilm from './components/ScreenFilm'
import SelectedWork from './components/SelectedWork'
import About from './components/About'
import Path from './components/Path'
import Contact from './components/Contact'
import PageScrollbar from './components/PageScrollbar'
import PortfolioMusic from './components/PortfolioMusic'
import Nav from './components/Nav'
import { usePortfolioAudio } from './lib/usePortfolioAudio'
import PortfolioChatLauncher from './components/PortfolioChatLauncher'

type Phase = 'intro' | 'docking' | 'done'

const introSessionKey = 'portfolio-intro-3d-v7'

function startPhase(): Phase {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done'
  try {
    return window.sessionStorage.getItem(introSessionKey) ? 'done' : 'intro'
  } catch {
    return 'done'
  }
}

function focusWork() {
  const work = document.getElementById('work')
  if (!work) return
  work.tabIndex = -1
  work.focus({ preventScroll: true })
}

function findSection(hash: string) {
  let id = hash.slice(1)
  try { id = decodeURIComponent(id) } catch { /* Keep the literal ID for malformed fragments. */ }
  return document.getElementById(id)
}

function scrollToSectionOnClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (!(event.target instanceof Element)) return
  const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
  if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return
  const section = findSection(link.hash)
  if (!section) return

  event.preventDefault()
  if (window.location.hash) {
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
  }
  section.tabIndex = -1
  section.focus({ preventScroll: true })
  section.scrollIntoView({ block: 'start' })
}

// The nav stays hidden at the top of the page (the hero carries the identity) and appears once the visitor scrolls.
const NAV_REVEAL_Y = 64
// Past the first screen, scrolling down tucks the nav away and any scroll up brings it back.
const NAV_TUCK_Y = 600
const NAV_TUCK_DELTA = 8 // ignore tiny jitters

export default function App() {
  const [phase, setPhase] = useState<Phase>(startPhase)
  const music = usePortfolioAudio(phase)
  const [scrolled, setScrolled] = useState(() => window.scrollY > NAV_REVEAL_Y)
  const [tucked, setTucked] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const initialHash = useRef(window.location.hash)
  const docked = phase !== 'intro'

  useEffect(() => {
    document.addEventListener('click', scrollToSectionOnClick)
    return () => document.removeEventListener('click', scrollToSectionOnClick)
  }, [])

  useEffect(() => {
    if (phase !== 'intro') return
    // A visitor who refreshes mid-intro has already started it in this session.
    try { window.sessionStorage.setItem(introSessionKey, '1') } catch { /* Continue when storage is unavailable. */ }
  }, [phase])

  useEffect(() => {
    let last = window.scrollY
    let navRevealed = last > NAV_REVEAL_Y
    let navTucked = false
    const onScroll = () => {
      const y = window.scrollY
      const revealed = y > NAV_REVEAL_Y
      if (revealed !== navRevealed) {
        navRevealed = revealed
        setScrolled(revealed)
      }
      let nextTucked = navTucked
      if (y < NAV_TUCK_Y) nextTucked = false
      else if (y - last > NAV_TUCK_DELTA) nextTucked = true
      else if (last - y > NAV_TUCK_DELTA) nextTucked = false
      if (nextTucked !== navTucked) {
        navTucked = nextTucked
        setTucked(nextTucked)
      }
      if (Math.abs(y - last) > NAV_TUCK_DELTA) last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (phase !== 'done' || !initialHash.current) return
    // The intro restores root scrolling during cleanup. By the next frame the requested section is ready.
    const frame = requestAnimationFrame(() => {
      const hash = initialHash.current
      initialHash.current = ''
      if (hash !== window.location.hash) return
      findSection(hash)?.scrollIntoView({ block: 'start', behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [phase])

  // One ClayAvatar is mounted at a time; its layoutId flies it intro → hero badge → nav and back.
  const navShown = docked && (scrolled || contactOpen)
  // Nav state flips while scrolling (reveal at 64px, tuck past 600px). Only Nav and Hero read it, so the rest of the page
  // is built once: re-rendering every section on a nav change cost several frames mid-scroll.
  const sections = useMemo(() => (
    <>
      <Companies />
      <SelectedWork />
      <ScreenFilm />
      <About />
      <Path />
    </>
  ), [])
  const footer = useMemo(() => <Contact />, [])

  return (
    <MotionConfig reducedMotion="user">
      <audio ref={music.audio} src="/assets/opening-momentum.m4a" preload="none" {...music.audioEvents} />
      <LayoutGroup>
        {phase === 'done' && (
          <a
            href="#work"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:font-semibold focus:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            onClick={focusWork}
          >
            Skip to work
          </a>
        )}
        {/* introActive also keeps the hidden nav inert and click-through */}
        <Nav
          docked={navShown}
          introActive={phase !== 'done' || !navShown}
          tucked={tucked && !contactOpen}
          onContactOpenChange={setContactOpen}
          onReplayIntro={() => {
            window.scrollTo({ top: 0, behavior: 'instant' })
            setPhase('intro')
          }}
        />
        <main>
          <Hero
            showAvatar={docked && !navShown}
            entered={docked}
            actionsReady={phase === 'done'}
            onWorkClick={focusWork}
          />
          {sections}
        </main>
        {footer}
        <PageScrollbar />
        {phase === 'done' && (
          <div data-tucked={tucked || undefined} className="dock-tuck fixed right-[max(1.25rem,env(safe-area-inset-right))] bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-2 md:flex-col">
            <PortfolioMusic music={music} />
            <PortfolioChatLauncher />
          </div>
        )}
        {phase !== 'done' && <IntroCurtain soundOn={music.playing && !music.muted && music.volume > 0} onToggleSound={() => { if (music.muted) music.toggleMute(); else music.toggle(true) }} docked={docked} onDock={() => setPhase('docking')} onDone={() => setPhase('done')} />}
      </LayoutGroup>
    </MotionConfig>
  )
}
