import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { useMusic } from '@/hooks/useMusic'
import { cn } from '@/lib/cn'
import { mulberry32 } from '@/lib/random'

const BARS = 44
/** The name this player uses when it asks the background music to be quiet. */
const PLAYER = 'voice'

const finite = (value: number): number => (Number.isFinite(value) ? value : 0)

const clock = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const whole = Math.floor(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

interface VoiceMessageProps {
  src: string
  title: string
}

/**
 * Looks like the voice notes she gets all day: a round play button and a waveform she can tap to
 * jump around. Any background music fades out while it plays and comes back afterwards.
 */
export function VoiceMessage({ src, title }: VoiceMessageProps) {
  const audio = useRef<HTMLAudioElement>(null)
  const { suspend, resume } = useMusic()
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)

  // A calm swell, quieter at both ends, the same every visit.
  const heights = useMemo(() => {
    const rand = mulberry32(2017)
    return Array.from({ length: BARS }, (_, i) => Math.round(16 + rand() * 84 * (0.45 + 0.55 * Math.sin((i / (BARS - 1)) * Math.PI))))
  }, [])

  useEffect(() => {
    const element = audio.current
    return () => {
      element?.pause()
      resume(PLAYER)
    }
  }, [resume])

  const known = duration > 0
  const progress = known ? Math.min(1, time / duration) : 0

  const toggle = () => {
    const element = audio.current
    if (!element) return
    if (element.paused) {
      element.play().catch(() => {
        setPlaying(false)
        resume(PLAYER)
      })
    } else {
      element.pause()
    }
  }

  const seek = (to: number) => {
    const element = audio.current
    if (!element) return
    element.currentTime = to
    setTime(to)
  }

  return (
    <figure className="mt-6 rounded-3xl border border-line bg-surface-2 p-4 shadow-lift">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? `Pause: ${title}` : `Play: ${title}`}
          className="grid size-14 shrink-0 place-items-center rounded-full bg-accent text-on-accent shadow-[0_10px_28px_-12px_color-mix(in_srgb,var(--accent)_70%,transparent)] transition-transform duration-200 active:scale-95"
        >
          {playing ? <Pause className="size-6" aria-hidden="true" /> : <Play className="ms-0.5 size-6" aria-hidden="true" />}
        </button>

        <div className="relative h-12 min-w-0 flex-1">
          <div aria-hidden="true" className="flex h-full items-center">
            {heights.map((height, i) => (
              <span
                key={i}
                style={{ height: `${height}%` }}
                className={cn(
                  'mx-px min-w-0 flex-1 rounded-full transition-colors duration-200',
                  (i + 0.5) / BARS <= progress ? 'bg-lit' : 'bg-fg/30',
                )}
              />
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={known ? duration : 1}
            step={0.1}
            value={known ? Math.min(time, duration) : 0}
            disabled={!known}
            onChange={(event) => seek(Number(event.currentTarget.value))}
            aria-label="Jump to a moment in the message"
            aria-valuetext={`${clock(time)} of ${known ? clock(duration) : 'unknown length'}`}
            className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
          />
        </div>
      </div>

      <figcaption className="mt-3 flex items-baseline justify-between ps-[4.5rem] text-fg-soft">
        <span className="font-serif text-[1.05rem] italic">{title}</span>
        <span className="font-sans text-[0.875rem] tabular-nums">
          {clock(time)}
          {known && ` / ${clock(duration)}`}
        </span>
      </figcaption>

      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onLoadedMetadata={(event) => setDuration(finite(event.currentTarget.duration))}
        onDurationChange={(event) => setDuration(finite(event.currentTarget.duration))}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onPlay={() => {
          setPlaying(true)
          suspend(PLAYER)
        }}
        onPause={() => {
          setPlaying(false)
          resume(PLAYER)
        }}
        onEnded={() => {
          setPlaying(false)
          setTime(0)
          resume(PLAYER)
        }}
        onError={() => {
          setPlaying(false)
          resume(PLAYER)
        }}
      />
    </figure>
  )
}
