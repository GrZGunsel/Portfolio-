import { useEffect, useMemo, useState } from 'react'
import { LayoutGroup, MotionConfig } from 'framer-motion'
import IntroCurtain from './components/IntroCurtain'
import Hero from './components/Hero'
import Companies from './components/Companies'
import ScreenFilm from './components/ScreenFilm'
import SelectedWork from './components/SelectedWork'
import Services from './components/Services'
import About from './components/About'
import Contact from './components/Contact'
import PageScrollbar from './components/PageScrollbar'
import Nav from './components/Nav'
import { MessageCircle } from 'lucide-react'
import { contact } from '@/data/site'

type Phase = 'intro' | 'docking' | 'done'

// The intro plays on every load (Kshitiz, 2026-12-10). Reduced-motion visitors skip it.
const startPhase = (): Phase => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'done' : 'intro')

// The nav stays hidden at the top of the page (the hero carries the identity) and appears once the visitor scrolls.
const NAV_REVEAL_Y = 64
// Past the first screen, scrolling down tucks the nav away and any scroll up brings it back.
const NAV_TUCK_Y = 600
const NAV_TUCK_DELTA = 8 // ignore tiny jitters

export default function App() {
  const [phase, setPhase] = useState<Phase>(startPhase)
  const [scrolled, setScrolled] = useState(() => window.scrollY > NAV_REVEAL_Y)
  const [tucked, setTucked] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const docked = phase !== 'intro'

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > NAV_REVEAL_Y)
      if (y < NAV_TUCK_Y) setTucked(false)
      else if (y - last > NAV_TUCK_DELTA) setTucked(true)
      else if (last - y > NAV_TUCK_DELTA) setTucked(false)
      if (Math.abs(y - last) > NAV_TUCK_DELTA) last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // One ClayAvatar is mounted at a time; its layoutId flies it intro → hero badge → nav and back.
  const navShown = docked && (scrolled || contactOpen)
  // Nav state flips while scrolling (reveal at 64px, tuck past 600px). Only Nav and Hero read it, so the rest of the page
  // is built once: re-rendering every section on a nav change cost several frames mid-scroll.
  const sections = useMemo(() => (
    <>
      <Companies />
      <ScreenFilm />
      <SelectedWork />
      <About />
      <Services />
    </>
  ), [])
  const footer = useMemo(() => <Contact />, [])

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        {/* introActive also keeps the hidden nav inert and click-through */}
        <Nav docked={navShown} introActive={phase !== 'done' || !navShown} tucked={tucked && !contactOpen} onContactOpenChange={setContactOpen} />
        <main>
          <Hero showAvatar={docked && !navShown} entered={docked} />
          {sections}
        </main>
        {footer}
        <PageScrollbar />
        {/* shortcut: opens email until the chatbot exists; then this button opens the chat instead. */}
        {phase === 'done' && (
          <a
            href={`mailto:${contact.email}`}
            aria-label="Chat with Kshitiz (opens email for now)"
            title="Chat with Kshitiz"
            className="press fixed right-[max(1.25rem,env(safe-area-inset-right))] bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 inline-flex size-12 items-center justify-center rounded-full border border-hairline bg-white text-ink shadow-sm hover:text-brand"
          >
            <MessageCircle size={20} strokeWidth={1.75} aria-hidden="true" />
          </a>
        )}
        {phase !== 'done' && <IntroCurtain docked={docked} onDock={() => setPhase('docking')} onDone={() => setPhase('done')} />}
      </LayoutGroup>
    </MotionConfig>
  )
}
