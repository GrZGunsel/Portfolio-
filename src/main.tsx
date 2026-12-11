import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { installPressFeel } from './lib/pressFeel'
import './index.css'

// Press feel for every link and button (and the glass sheen); see lib/pressFeel.
installPressFeel()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
