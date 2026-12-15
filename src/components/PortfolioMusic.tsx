import { useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Square, Volume2, VolumeX, X } from 'lucide-react'
import { useContainWheel } from '@/lib/useContainWheel'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'

const time = (value: number) => `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`

export default function PortfolioMusic() {
  const audio = useRef<HTMLAudioElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  useContainWheel(contentRef, open)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [volume, setVolume] = useState(0.25)
  const [muted, setMuted] = useState(false)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(64)

  async function toggleMusic() {
    const track = audio.current
    if (!track) return
    if (!track.paused) { track.pause(); return }
    setFailed(false)
    if (track.error) track.load()
    track.volume = volume
    track.muted = muted
    try { await track.play() } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true)
    }
  }

  function stopMusic() {
    const track = audio.current
    if (!track) return
    track.pause()
    track.currentTime = 0
    setPosition(0)
  }

  return (
    <>
      <audio ref={audio} src="/assets/still-hours.m4a" preload="none" loop
        onPlay={() => { setPlaying(true); setFailed(false) }}
        onPause={() => setPlaying(false)}
        onTimeUpdate={event => setPosition(event.currentTarget.currentTime)}
        onLoadedMetadata={event => {
          const length = event.currentTarget.duration
          if (Number.isFinite(length)) setDuration(length)
        }}
        onError={() => { setPlaying(false); setFailed(true) }} />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button type="button" aria-label="Open music player" title="Music player" className="portfolio-launcher">
            <img src="/assets/music-clay-icon.png" width={32} height={32} alt="" draggable={false} />
            {playing && <span aria-hidden="true" className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-[#66917b] ring-1 ring-white" />}
          </button>
        </PopoverTrigger>
        <PopoverContent ref={contentRef} side="top" align="end" sideOffset={14} collisionPadding={16} aria-label="Music player"
          className="max-h-[var(--radix-popover-content-available-height)] w-[min(320px,calc(100vw-32px))] gap-0 overflow-y-auto overscroll-contain rounded-[28px] bg-[#faf9f5] p-0 text-[#292b28] shadow-[0_24px_80px_-20px_#20251d35] ring-1 ring-black/[0.06] [scrollbar-width:thin] motion-reduce:animate-none">
          <div className="music-player-enter relative overflow-hidden rounded-[28px] p-6">
            <div className="relative z-10 flex items-center justify-between">
              <span className="text-[13px] font-semibold tracking-[0.04em] text-[#5a6054] uppercase">Background calm</span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close music player" className="-mr-2 grid size-11 place-items-center rounded-full text-[#5a6054] hover:bg-black/5"><X size={18} aria-hidden="true" /></button>
            </div>

            <div aria-hidden="true" className="relative mx-auto mt-5 mb-6 grid h-[186px] place-items-center">
              {[0, 1, 2, 3, 4].map(i => <span key={i} className={`music-bubble pointer-events-none absolute rounded-full border border-[#b6c8b1]/40 bg-[#dce7d6]/35 ${playing ? 'music-bubble-loop' : ''}`}
                style={{ width: [34, 18, 46, 24, 13][i], height: [34, 18, 46, 24, 13][i], left: `${[4, 88, 76, 10, 52][i]}%`, bottom: `${[10, 18, 68, 80, 90][i]}%`, animationDelay: `${i * 0.3}s` }} />)}
              <div className="absolute size-[186px] rounded-full bg-[#e6eadd]/70" />
              <div className="music-record relative grid size-[164px] place-items-center rounded-full shadow-[0_12px_25px_-8px_#171d1a60,inset_0_0_0_1px_#ffffff15]"
                style={{ animationPlayState: playing ? 'running' : 'paused', background: 'repeating-radial-gradient(circle at center,#272b29 0px,#272b29 1px,#191d1b 2px,#242826 3px)' }}>
                <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_30deg,transparent,#ffffff12,transparent_35%,#ffffff0a,transparent_70%)]" />
                <div className="relative grid size-[62px] place-items-center rounded-full bg-[#c5d0ae] ring-[5px] ring-[#111512]">
                  <span className="absolute top-2.5 text-[6px] font-semibold tracking-[0.2em] text-[#4e5b40]">STILL HOURS</span>
                  <span className="size-2 rounded-full bg-[#161d16] ring-2 ring-white/50" />
                  <span className="absolute bottom-2 text-[6px] tracking-[0.15em] text-[#4e5b40]">SIDE A · 01</span>
                </div>
              </div>
              <div className="absolute top-1 right-7 h-[105px] w-1.5 origin-top rounded-full bg-[#929b85] shadow-sm transition-transform duration-700 motion-reduce:transition-none"
                style={{ transform: `rotate(${playing ? 24 : -12}deg)` }}>
                <span className="absolute -top-1 -left-1.5 size-[18px] rounded-full border-[5px] border-[#aeb79e] bg-[#748166]" />
                <span className="absolute -bottom-1 -left-1 h-6 w-3.5 rounded-[3px] bg-[#56634b]" />
              </div>
            </div>

            <div className="relative text-center">
              <h2 className="text-[21px] font-semibold tracking-[-0.035em]">Still Hours</h2>
              <p className="mt-1 text-[13px] text-[#5a6054]">Warm ambient · an original studio loop</p>
            </div>
            <div className="relative mt-5">
              <input type="range" min={0} max={duration} step={0.1} value={position} aria-label="Track position"
                onChange={event => {
                  const next = Number(event.target.value)
                  if (audio.current?.readyState) { audio.current.currentTime = next; setPosition(next) }
                }} className="h-10 w-full cursor-pointer accent-[#667653]" />
              <div className="flex justify-between text-[13px] text-[#5a6054] tabular-nums"><span>{time(position)}</span><span>{time(duration)} · loop</span></div>
            </div>
            <div className="relative mt-4 flex items-center justify-center gap-5">
              <button type="button" aria-label="Restart track" onClick={() => { if (audio.current) audio.current.currentTime = 0; setPosition(0) }} className="grid size-11 place-items-center rounded-full text-[#5a6054] hover:bg-black/5"><RotateCcw size={17} aria-hidden="true" /></button>
              <button type="button" onClick={() => void toggleMusic()} aria-label={failed ? 'Retry music' : playing ? 'Pause music' : 'Play music'}
                className="grid size-14 place-items-center rounded-full bg-[#394632] text-white shadow-[0_5px_14px_-5px_#39463270] transition-transform hover:scale-105 active:scale-95 motion-reduce:transform-none">
                {playing ? <Pause size={21} fill="currentColor" aria-hidden="true" /> : <Play size={21} fill="currentColor" className="ml-0.5" aria-hidden="true" />}
              </button>
              <button type="button" aria-label="Stop music" onClick={stopMusic} className="grid size-11 place-items-center rounded-full text-[#5a6054] hover:bg-black/5"><Square size={15} fill="currentColor" aria-hidden="true" /></button>
            </div>
            <div className="relative mt-5 flex items-center gap-2 border-t border-black/[0.06] pt-3">
              <button type="button" aria-label={muted ? 'Unmute music' : 'Mute music'} aria-pressed={muted}
                onClick={() => { const next = !muted; setMuted(next); if (audio.current) audio.current.muted = next }} className="grid size-11 shrink-0 place-items-center rounded-full text-[#5a6054] hover:bg-black/5">
                {muted || volume === 0 ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
              </button>
              <input type="range" min={0} max={1} step={0.01} value={volume} aria-label="Music volume" onChange={event => {
                const next = Number(event.target.value); setVolume(next); setMuted(false)
                if (audio.current) { audio.current.volume = next; audio.current.muted = false }
              }} className="h-10 min-w-0 flex-1 cursor-pointer accent-[#667653]" />
              <span className="w-10 text-right text-[13px] text-[#5a6054] tabular-nums">{muted ? 0 : Math.round(volume * 100)}%</span>
            </div>
            <p role="status" aria-live="polite" className="relative mt-2 min-h-5 text-center text-[13px] text-[#5a6054]">
              {failed ? 'Couldn’t play the track. Tap play to retry.' : playing ? 'Take your time. Stay a while.' : 'Press play, settle in.'}
            </p>
          </div>
        </PopoverContent>
      </Popover>
    </>
  )
}
