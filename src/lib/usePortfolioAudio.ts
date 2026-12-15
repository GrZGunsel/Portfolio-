import { useCallback, useEffect, useRef, useState } from 'react'

type Phase = 'intro' | 'docking' | 'done'

/** Play the opening cue, then fade and stop it as the hero arrives. */
export function usePortfolioAudio(phase: Phase) {
  const audio = useRef<HTMLAudioElement>(null)
  const mode = useRef<'automatic' | 'manual' | 'off'>(phase === 'intro' ? 'automatic' : 'off')
  const level = useRef(0.32)
  const envelope = useRef(0)
  const fadeStartedAt = useRef<number | null>(null)
  const fadeFrom = useRef(0)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [volume, setVolume] = useState(level.current)
  const [muted, setMuted] = useState(false)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)

  const play = useCallback(async () => {
    const track = audio.current
    if (!track) return
    setFailed(false)
    if (track.error) track.load()
    try {
      await track.play()
      if (mode.current === 'off') track.pause()
    } catch (error) {
      // A blocked autoplay attempt is expected; the first gesture retries it.
      if (error instanceof DOMException && ['NotAllowedError', 'AbortError'].includes(error.name)) return
      setFailed(true)
    }
  }, [])

  const stop = useCallback(() => {
    mode.current = 'off'
    const track = audio.current
    if (!track) return
    track.pause()
    track.currentTime = 0
    setPosition(0)
  }, [])

  useEffect(() => {
    const track = audio.current
    if (!track) return
    let frame = 0
    let startedAt: number | null = null
    // Replaying the introduction also replays its soundtrack.
    if (phase === 'intro') {
      mode.current = 'automatic'
      fadeStartedAt.current = null
      envelope.current = 0
      track.currentTime = 0
      track.loop = false
    }
    const arrivalLevel = envelope.current
    if (mode.current === 'automatic') {
      if (phase === 'intro') {
        track.volume = level.current * envelope.current
        void play()
      } else if (track.paused) {
        // Never start delayed autoplay after the intro is already gone.
        mode.current = 'off'
      } else if (fadeStartedAt.current === null) {
        fadeStartedAt.current = performance.now()
        fadeFrom.current = envelope.current
      }
    }

    const update = (now: number) => {
      if (mode.current !== 'automatic') return
      if (!track.paused && startedAt === null) startedAt = now
      if (phase === 'intro') {
        envelope.current = startedAt === null ? arrivalLevel : Math.min(1, arrivalLevel + (now - startedAt) / 1200)
      } else {
        // The hero becomes visible during docking. Preserve this clock through
        // the curtain unmount so the fade never restarts at the phase boundary.
        const progress = Math.min(1, (now - (fadeStartedAt.current ?? now)) / 1800)
        envelope.current = fadeFrom.current * Math.cos(progress * Math.PI / 2)
        if (progress >= 1) {
          mode.current = 'off'
          track.volume = 0
          track.pause()
          track.currentTime = 0
          setPosition(0)
          return
        }
      }
      track.volume = level.current * envelope.current
      frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)

    const retry = (event: Event) => {
      if (phase !== 'intro' || mode.current !== 'automatic' || !track.paused) return
      if (event.target instanceof Element && event.target.closest('[data-music-control]')) return
      if (event instanceof KeyboardEvent && (event.repeat || !['Enter', ' '].includes(event.key))) return
      void play()
    }
    document.addEventListener('pointerup', retry, true)
    document.addEventListener('keydown', retry, true)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('pointerup', retry, true)
      document.removeEventListener('keydown', retry, true)
    }
  }, [phase, play])

  useEffect(() => {
    const track = audio.current
    return () => { track?.pause() }
  }, [])

  function toggle(automatic = false) {
    const track = audio.current
    if (!track) return
    if (!track.paused) {
      mode.current = 'off'
      track.pause()
      return
    }
    mode.current = automatic ? 'automatic' : 'manual'
    track.loop = !automatic
    track.volume = level.current
    // The automatic animation may have stopped while paused; a manual play
    // during the intro is still picked up by the hero's fade effect.
    void play()
  }

  function seek(next: number) {
    if (audio.current?.readyState) {
      audio.current.currentTime = next
      setPosition(next)
    }
  }

  function changeVolume(next: number) {
    level.current = next
    setVolume(next)
    setMuted(false)
    if (audio.current) {
      audio.current.volume = next * (mode.current === 'automatic' ? envelope.current : 1)
      audio.current.muted = false
    }
  }

  function toggleMute() {
    const next = !muted
    setMuted(next)
    if (audio.current) audio.current.muted = next
  }

  return {
    audio, playing, failed, volume, muted, position, duration,
    toggle, stop, seek, changeVolume, toggleMute,
    audioEvents: {
      onPlay: () => { setPlaying(true); setFailed(false) },
      onPause: () => setPlaying(false),
      onEnded: () => { mode.current = 'off'; setPlaying(false) },
      onTimeUpdate: () => { if (audio.current) setPosition(audio.current.currentTime) },
      onLoadedMetadata: () => { if (audio.current && Number.isFinite(audio.current.duration)) setDuration(audio.current.duration) },
      onError: () => { setPlaying(false); setFailed(true) },
    },
  }
}

export type PortfolioAudio = ReturnType<typeof usePortfolioAudio>
