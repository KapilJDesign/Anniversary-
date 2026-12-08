import { useEffect, useState } from 'react'

/**
 * True once the fonts have loaded (or after a short timeout), so the opening animation never
 * plays against fallback fonts.
 */
export function useFontsReady(timeoutMs = 1800): boolean {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let finished = false
    const finish = () => {
      if (finished) return
      finished = true
      setReady(true)
    }
    const timer = window.setTimeout(finish, timeoutMs)
    if ('fonts' in document) {
      Promise.all([
        document.fonts.load('300 56px "Newsreader Variable"'),
        document.fonts.load('italic 400 20px "Newsreader Variable"'),
        document.fonts.load('400 16px "Figtree Variable"'),
        document.fonts.load('400 26px "Reenie Beanie"'),
      ]).then(finish, finish)
    } else {
      finish()
    }
    return () => window.clearTimeout(timer)
  }, [timeoutMs])

  return ready
}
