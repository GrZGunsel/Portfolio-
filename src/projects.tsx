import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import ContactSheet from './components/ContactSheet'
import ThemeToggle from './components/ThemeToggle'
import { ProjectArchive } from './components/SelectedWork'
import { installPressFeel } from './lib/pressFeel'
import './index.css'

installPressFeel()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <header className="border-b border-hairline bg-canvas pt-[env(safe-area-inset-top)]">
        <div className="wrap flex min-h-18 items-center justify-between gap-3">
          <a href="/#work" className="press inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-sm font-semibold text-ink hover:text-brand">
            <ArrowLeft size={17} aria-hidden="true" strokeWidth={1.75} />
            <span className="hidden sm:inline">Back to selected work</span>
            <span className="sm:hidden">Back</span>
          </a>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <ContactSheet variant="nav" />
          </div>
        </div>
      </header>
      <ProjectArchive />
    </MotionConfig>
  </StrictMode>,
)
