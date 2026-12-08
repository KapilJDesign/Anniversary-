import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { site } from '@/config/site'
import { useAssetAvailable } from '@/hooks/useAssetAvailable'
import { MusicContext, type MusicApi } from '@/hooks/useMusic'

const TARGET_VOLUME = 0.55

/** Fades the volume. Resolves true only if it ran to the end, false if something newer took over. */
function fade(element: HTMLAudioElement, to: number, ms: number, isCurrent: () => boolean): Promise<boolean> {
  const from = element.volume
  if (from === to || ms <= 0) {
    element.volume = to
    return Promise.resolve(isCurrent())
  }
  const start = performance.now()
  return new Promise((resolve) => {
    const step = (now: number) => {
      if (!isCurrent()) {
        resolve(false)
        return
      }
      // Frame times can be a hair earlier than the moment the fade began, so keep both values in range.
      const t = Math.min(1, Math.max(0, (now - start) / ms))
      element.volume = Math.min(1, Math.max(0, from + (to - from) * t))
      if (t < 1) requestAnimationFrame(step)
      else resolve(true)
    }
    requestAnimationFrame(step)
  })
}

/**
 * Optional background music. It never starts by itself: it only plays after she taps the toggle.
 * The audio element is created on first tap, so nothing is downloaded until she opts in.
 * iPhones ignore volume changes from a web page, so there a "fade" is simply a short wait before the pause.
 */
export function MusicProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement | null>(null)
  const resumeLater = useRef(false)
  const holders = useRef(new Set<string>())
  const generation = useRef(0)
  const available = useAssetAvailable(site.music.src, 'audio')
  const [playing, setPlaying] = useState(false)

  /** Starts a fade and cancels any fade still running, so an old fade can never pause the song later. */
  const startFade = useCallback((element: HTMLAudioElement, to: number, ms: number) => {
    generation.current += 1
    const mine = generation.current
    return fade(element, to, ms, () => generation.current === mine)
  }, [])

  const getAudio = useCallback((): HTMLAudioElement => {
    if (!audio.current) {
      const element = new Audio(site.music.src)
      element.loop = true
      element.preload = 'auto'
      element.addEventListener('play', () => setPlaying(true))
      element.addEventListener('pause', () => setPlaying(false))
      audio.current = element
    }
    return audio.current
  }, [])

  const toggle = useCallback(() => {
    const element = getAudio()
    resumeLater.current = false
    if (element.paused) {
      generation.current += 1
      element.volume = 0
      element
        .play()
        .then(() => startFade(element, TARGET_VOLUME, 1400))
        .catch(() => setPlaying(false))
    } else {
      void startFade(element, 0, 500).then((finished) => {
        if (finished) element.pause()
      })
    }
  }, [getAudio, startFade])

  const suspend = useCallback(
    (player = 'default') => {
      const alone = holders.current.size === 0
      holders.current.add(player)
      const element = audio.current
      if (!alone || !element || element.paused) return
      resumeLater.current = true
      void startFade(element, 0, 400).then((finished) => {
        if (finished) element.pause()
      })
    },
    [startFade],
  )

  const resume = useCallback(
    (player = 'default') => {
      if (!holders.current.delete(player) || holders.current.size > 0) return
      const element = audio.current
      if (!element || !resumeLater.current) return
      resumeLater.current = false
      generation.current += 1
      element.volume = 0
      element
        .play()
        .then(() => startFade(element, TARGET_VOLUME, 900))
        .catch(() => setPlaying(false))
    },
    [startFade],
  )

  const value = useMemo<MusicApi>(
    () => ({ available, playing, toggle, suspend, resume }),
    [available, playing, toggle, suspend, resume],
  )

  return <MusicContext value={value}>{children}</MusicContext>
}
