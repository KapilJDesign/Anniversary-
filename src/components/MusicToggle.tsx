import { useEffect, useState } from 'react'
import { Music, VolumeX } from 'lucide-react'
import { site } from '@/config/site'
import { useMusic } from '@/hooks/useMusic'

/** Optional music. Hidden when no song file has been added (shown in sample mode to explain how). */
export function MusicToggle() {
  const { available, playing, toggle } = useMusic()
  const [hint, setHint] = useState(false)

  useEffect(() => {
    if (!hint) return
    const timer = window.setTimeout(() => setHint(false), 3600)
    return () => window.clearTimeout(timer)
  }, [hint])

  if (available === false && !site.sampleMode) return null
  if (available === null) return <span className="size-11" aria-hidden="true" />

  const missing = available === false

  return (
    <div className="relative">
      <button
        type="button"
        aria-pressed={playing}
        aria-label={playing ? 'Pause music' : 'Play music'}
        onClick={() => (missing ? setHint(true) : toggle())}
        className="grid size-11 place-items-center rounded-full text-fg transition-colors hover:bg-fg/10"
      >
        {playing ? (
          <Music className="size-[1.35rem] animate-breathe" aria-hidden="true" />
        ) : (
          <VolumeX className="size-[1.35rem] opacity-75" aria-hidden="true" />
        )}
      </button>
      {hint && (
        <p
          role="status"
          className="absolute end-0 top-12 z-50 w-56 rounded-xl bg-night px-3 py-2 text-[0.8125rem] leading-snug text-cream shadow-lift"
        >
          Add your song at <span className="font-semibold">public{site.music.src}</span> and it will show up here.
        </p>
      )}
    </div>
  )
}
