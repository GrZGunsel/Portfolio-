import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { parseSpotifyContent, type SpotifySearchTrack } from '@/lib/spotify'

type MusicState = {
  open: boolean
  hasOpened: boolean
  view: 'player' | 'search'
  query: string
  selectionUrl: string | null
  selectedTrack: SpotifySearchTrack | null
  results: SpotifySearchTrack[]
  status: 'idle' | 'searching' | 'results' | 'error'
  error: string
  frameReady: boolean
  setOpen: (open: boolean) => void
  setView: (view: 'player' | 'search') => void
  setQuery: (query: string) => void
  select: (url: string, track?: SpotifySearchTrack) => void
  frameLoaded: () => void
  search: () => Promise<void>
}

let pending: AbortController | null = null
const storage = createJSONStorage<{ selectionUrl: string | null }>(() => ({
  getItem: key => { try { return localStorage.getItem(key) } catch { return null } },
  setItem: (key, value) => { try { localStorage.setItem(key, value) } catch { /* Memory state still works. */ } },
  removeItem: key => { try { localStorage.removeItem(key) } catch { /* Storage is optional. */ } },
}))

export const useMusicStore = create<MusicState>()(persist((set, get) => ({
  open: false, hasOpened: false, view: 'player', query: '', selectionUrl: null,
  selectedTrack: null, results: [], status: 'idle', error: '', frameReady: false,
  setOpen: open => set(state => ({ open, hasOpened: state.hasOpened || open })),
  setView: view => set({ view }),
  setQuery: query => set({ query }),
  select: (url, track) => {
    const content = parseSpotifyContent(url)
    if (!content) return
    pending?.abort()
    pending = null
    set(state => ({ selectionUrl: content.url, selectedTrack: track ?? null, view: 'player', status: 'idle', error: '', frameReady: state.selectionUrl === content.url ? state.frameReady : false }))
  },
  frameLoaded: () => set({ frameReady: true }),
  search: async () => {
    const value = get().query.trim()
    pending?.abort()
    pending = null
    const linked = parseSpotifyContent(value)
    if (linked) { get().select(linked.url); return }
    if (value.length < 2 || value.length > 120) { set({ status: 'error', error: 'Enter a song or artist name, or paste a Spotify link.' }); return }
    if (/^(https?:|spotify:|open\.spotify\.com)/i.test(value)) { set({ status: 'error', error: 'Use a Spotify song, album, or playlist link from open.spotify.com.' }); return }
    const controller = new AbortController()
    pending = controller
    set({ status: 'searching', error: '', results: [] })
    const timeout = setTimeout(() => controller.abort(), 20000)
    try {
      const response = await fetch(`/api/spotify/search?q=${encodeURIComponent(value)}`, { signal: controller.signal, headers: { Accept: 'application/json' } })
      const data = await response.json() as { tracks?: SpotifySearchTrack[]; error?: string }
      if (pending !== controller) return
      if (!response.ok) throw new Error(data.error || 'Couldn’t search Spotify. Please try again.')
      if (!Array.isArray(data.tracks)) throw new Error('Couldn’t read Spotify’s results. Please try again.')
      set({ results: data.tracks, status: 'results' })
    } catch (failure) {
      if (pending !== controller) return
      set({ error: controller.signal.aborted ? 'Search took too long. Please try again.' : failure instanceof Error ? failure.message : 'Couldn’t search Spotify. Please try again.', status: 'error' })
    } finally {
      clearTimeout(timeout)
      if (pending === controller) pending = null
    }
  },
}), {
  name: 'portfolio-music-v2',
  storage,
  partialize: state => ({ selectionUrl: state.selectionUrl }),
  merge: (saved, current) => {
    const url = (saved as { selectionUrl?: unknown } | undefined)?.selectionUrl
    return { ...current, selectionUrl: typeof url === 'string' ? parseSpotifyContent(url)?.url ?? null : null }
  },
}))
