import { useRef, useState } from 'react'
import { Music2, Pause } from 'lucide-react'
import { Button } from './ui/button'

export default function PortfolioMusic() {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  function toggleMelody() {
    const track = audio.current
    if (!track) return
    if (!track.paused) {
      track.pause()
      return
    }

    setFailed(false)
    if (track.error) track.load()
    track.volume = 0.4
    void track.play().catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true)
    })
  }

  const Icon = playing ? Pause : Music2
  const action = failed ? 'Retry melody' : playing ? 'Pause melody' : 'Play melody'

  return (
    <>
      <audio
        ref={audio}
        src="/assets/between-sections.wav"
        preload="none"
        loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => { setPlaying(false); setFailed(true) }}
      />
      <Button
        type="button"
        variant="outline"
        aria-label={action}
        title={action}
        onClick={toggleMelody}
        className="size-11 rounded-full bg-white p-0 text-ink shadow-sm hover:text-brand motion-reduce:transition-none"
      >
        <Icon aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
      </Button>
      <span className="sr-only" role="status">{failed ? 'The melody could not play. Try again.' : ''}</span>
    </>
  )
}
