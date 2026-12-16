import { useEffect, useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'

const key = 'portfolio-theme'

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  useEffect(() => {
    const sync = () => {
      try {
        setDark(localStorage.getItem(key) === 'dark')
      } catch { /* Keep the in-memory choice. */ }
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) sync()
    }
    sync()
    window.addEventListener('storage', onStorage)
    window.addEventListener('pageshow', sync)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('pageshow', sync)
    }
  }, [])

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (meta) meta.content = dark ? '#17181b' : '#ffffff'
  }, [dark])

  const Icon = dark ? Sun : Moon
  return (
    <button
      type="button"
      className="press grid size-11 shrink-0 place-items-center rounded-full text-ink hover:bg-accent hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={event => {
        try { localStorage.setItem(key, dark ? 'light' : 'dark') } catch { /* Keep the choice in memory. */ }
        if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
          setDark(!dark)
          return
        }
        const rect = event.currentTarget.getBoundingClientRect()
        const x = rect.left + rect.width / 2
        const y = rect.top + rect.height / 2
        const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)))
        const root = document.documentElement
        root.style.setProperty('--theme-origin', `${x}px ${y}px`)
        root.style.setProperty('--theme-radius', `${radius}px`)
        root.classList.add('changing-theme')
        const transition = document.startViewTransition(() => flushSync(() => setDark(!dark)))
        void transition.finished.finally(() => {
          root.classList.remove('changing-theme')
          root.style.removeProperty('--theme-origin')
          root.style.removeProperty('--theme-radius')
        })
      }}
    >
      <Icon className="theme-icon" size={19} strokeWidth={1.75} aria-hidden="true" />
    </button>
  )
}
