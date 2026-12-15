import { useEffect, useId, useMemo, useRef, type FormEvent } from 'react'
import { ArrowLeft, ArrowUpRight, LoaderCircle, Music2, Play, Search, X } from 'lucide-react'
import { useContainWheel } from '@/lib/useContainWheel'
import { parseSpotifyContent } from '@/lib/spotify'
import { useMusicStore } from '@/stores/musicStore'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import type { PortfolioAudio } from '@/lib/usePortfolioAudio'

function VinylRecord() {
  return (
    <div aria-hidden="true" className="relative mx-auto grid h-[178px] w-[240px] place-items-center">
      <span className="absolute size-[170px] rounded-full bg-[#e2e8d8]" />
      <div className="relative grid size-[150px] -rotate-12 place-items-center rounded-full shadow-[0_14px_24px_-8px_#28312260,inset_0_0_0_1px_#ffffff20]" style={{ background: 'repeating-radial-gradient(circle at center,#282c29 0px,#282c29 1px,#181c19 2px,#252a26 3px)' }}>
        <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_30deg,transparent,#ffffff16,transparent_35%,#ffffff08,transparent_70%)]" />
        <div className="relative grid size-[64px] place-items-center rounded-full bg-[#c7d2b4] ring-[4px] ring-[#181c19]">
          <span className="absolute top-3 text-[6px] font-semibold tracking-[0.18em] text-[#526145]">SLOW DOWN</span>
          <span className="size-2 rounded-full bg-[#242c20] ring-2 ring-white/40" />
          <span className="absolute bottom-3 text-[6px] tracking-[0.15em] text-[#526145]">SIDE A / 01</span>
        </div>
      </div>
      <div className="absolute top-1 right-7 h-[109px] w-[5px] origin-top rotate-[22deg] rounded-full bg-[#929b86] shadow-sm"><span className="absolute -top-1 -left-1.5 size-[17px] rounded-full border-[5px] border-[#aeb79e] bg-[#748166]" /><span className="absolute -bottom-1 -left-1 h-6 w-3 rounded-[3px] bg-[#56634b]" /></div>
    </div>
  )
}

export default function PortfolioMusic({ music }: { music: PortfolioAudio }) {
  const id = useId()
  const contentRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const searchInput = useRef<HTMLInputElement>(null)
  const { open, hasOpened, view, query, selectionUrl, selectedTrack, results, status, error, frameReady, setOpen, setView, setQuery, select, search, frameLoaded } = useMusicStore()
  const selected = useMemo(() => parseSpotifyContent(selectionUrl ?? ''), [selectionUrl])
  useContainWheel(contentRef, open)

  useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => (view === 'search' ? searchInput.current : contentRef.current)?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
  }, [open, view])

  function changeOpen(next: boolean) {
    if (next && music.playing) music.stop()
    setOpen(next)
  }
  function close() {
    setOpen(false)
    triggerRef.current?.focus()
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void search()
  }

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverTrigger asChild>
        <button ref={triggerRef} data-music-control type="button" aria-label="Open music player" title="Music player" className="portfolio-launcher">
          <img src="/assets/music-clay-icon.png" width={32} height={32} alt="" draggable={false} />
        </button>
      </PopoverTrigger>
      {/* The portal AND content stay mounted after the first opening. Hiding the
          panel never destroys or reloads the Spotify iframe. */}
      <PopoverContent forceMount={hasOpened ? true : undefined} ref={contentRef} side="top" align="end" sideOffset={14} collisionPadding={8} aria-label="Music player" aria-hidden={!open} inert={!open} data-music-control
        tabIndex={-1} onOpenAutoFocus={event => { event.preventDefault(); (view === 'search' ? searchInput.current : contentRef.current)?.focus({ preventScroll: true }) }} onEscapeKeyDown={() => triggerRef.current?.focus()}
        className="persistent-music-panel max-h-[var(--radix-popover-content-available-height)] w-[min(360px,calc(100vw-16px))] gap-0 overflow-y-auto overscroll-contain rounded-[28px] border border-[#e2e5db] bg-[#faf9f5] p-3 text-[#292f27] shadow-[0_20px_70px_-16px_#192a2350] ring-0 [scrollbar-width:thin] data-[state=closed]:pointer-events-none  sm:p-5">
        <div className="flex items-center justify-between gap-3 px-1">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            {view === 'search' && <button type="button" onClick={() => setView('player')} aria-label="Back to player" className="grid size-11 place-items-center rounded-full hover:bg-black/5"><ArrowLeft size={15} aria-hidden="true" /></button>}
            <h2 className="type-title text-ink">{view === 'search' ? 'Find your soundtrack' : 'The listening room'}</h2>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {view === 'player' && <button type="button" onClick={() => setView('search')} aria-label="Search Spotify songs" className="grid size-11 place-items-center rounded-full text-[#697160] hover:bg-black/5"><Search size={16} aria-hidden="true" /></button>}
            <button type="button" onClick={close} aria-label="Close player panel, keep music playing" className="grid size-11 place-items-center rounded-full text-[#697160] hover:bg-black/5"><X size={17} aria-hidden="true" /></button>
          </div>
        </div>

        <div className={view === 'player' ? 'block' : 'hidden'}>
          <VinylRecord />
          <div className="px-2 text-center"><h3 className="text-[22px] leading-tight font-semibold tracking-[-0.04em]">{selectedTrack?.name ?? (selected ? 'Your Spotify pick.' : 'A little background calm.')}</h3><p className="mt-2 text-[13px] leading-relaxed text-[#697160]">{selectedTrack?.artists ?? 'Good music. A little room to explore.'}</p></div>
          <button type="button" onClick={() => setView('search')} className="mx-auto mt-5 mb-2 flex min-h-11 items-center gap-2 rounded-full bg-[#394632] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#293523] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus"><Search size={14} aria-hidden="true" />{selected ? 'Find another song' : 'Find a song'}</button>
        </div>

        <div className={view === 'search' ? 'mt-4 block' : 'hidden'}>
          <form onSubmit={submit} role="search" aria-label="Search Spotify">
            <label htmlFor={`${id}-search`} className="sr-only">Song, artist, or Spotify link</label>
            <div className="flex items-center gap-2 rounded-xl border border-[#dfe3d7] bg-white py-1 pr-1 pl-3 focus-within:border-[#7f9472] focus-within:ring-2 focus-within:ring-[#7f9472]/10"><Search size={14} className="shrink-0 text-[#697160]" aria-hidden="true" /><input ref={searchInput} id={`${id}-search`} value={query} onChange={event => setQuery(event.target.value)} type="search" maxLength={2048} placeholder="Song, artist, or Spotify link" autoComplete="off" className="h-11 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-ink-3" /><button type="submit" aria-label="Search or load Spotify link" disabled={status === 'searching'} className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#394632] text-white disabled:opacity-50">{status === 'searching' ? <LoaderCircle size={15} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <ArrowUpRight size={16} aria-hidden="true" />}</button></div>
          </form>
          <p role="status" aria-live="polite" className="mt-3 px-1 text-[13px] leading-relaxed text-[#697160]">{status === 'searching' ? 'Searching Spotify…' : status === 'error' ? error : status === 'results' && !results.length ? 'No songs found. Try another title or artist.' : 'Search by song or artist. Spotify links work here, too.'}</p>
          {results.length > 0 && <ul aria-label="Spotify song results" className="mt-3 max-h-60 space-y-1 overflow-y-auto overscroll-contain">
            {results.map(track => <li key={track.id}><button type="button" aria-label={`Load ${track.name} by ${track.artists} in Spotify`} onClick={() => select(track.url, track)} className={`flex min-h-14 w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-focus ${selected?.id === track.id ? 'bg-[#e8edde]' : 'hover:bg-[#eeefe8]'}`}>
              {track.image ? <img src={track.image} alt="" width={38} height={38} className="size-[38px] shrink-0 rounded object-contain" loading="lazy" /> : <span className="grid size-[38px] shrink-0 place-items-center rounded bg-[#e5e9df]"><Music2 size={15} aria-hidden="true" /></span>}
              <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{track.name}</span><span className="mt-0.5 block truncate text-[13px] text-[#697160]">{track.artists}</span></span><Play size={13} className="shrink-0 text-[#697160]" aria-hidden="true" />
            </button></li>)}
          </ul>}
        </div>

        {/* Only changing the song changes this key. Open/close and search-view
            transitions never remount the playback element. */}
        {selected && <div className="relative mt-5 min-h-[152px] overflow-hidden rounded-xl bg-[#121212]">
          {!frameReady && <div role="status" className="absolute inset-0 flex items-center justify-center gap-2 text-[13px] text-white/70"><LoaderCircle size={15} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />Loading Spotify…</div>}
          <iframe key={selected.embedUrl} src={selected.embedUrl} title="Spotify playback controls" width="100%" height="152" style={{ border: 0, position: 'relative', display: 'block' }} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowFullScreen onLoad={frameLoaded} />
        </div>}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#e3e6dc] px-1 pt-3 text-[13px] text-ink-3">
          <span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-1.5 rounded-full bg-[#1db954]" />Spotify</span>
          {selected ? <a href={selected.url} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-1 hover:text-[#394632]">Open in Spotify <ArrowUpRight size={10} aria-hidden="true" /></a> : <span>Your music, your pace.</span>}
        </div>
      </PopoverContent>
    </Popover>
  )
}
