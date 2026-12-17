import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import PageHeader from './components/PageHeader'
import { ProjectArchive } from './components/SelectedWork'
import { installPressFeel } from './lib/pressFeel'
import './index.css'

installPressFeel()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <PageHeader />
      <ProjectArchive />
    </MotionConfig>
  </StrictMode>,
)
