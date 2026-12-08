import { useEffect } from 'react'

let locks = 0

/** Stops the page behind an overlay from scrolling. Safe to use from several overlays at once. */
export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return
    locks += 1
    if (locks === 1) {
      document.documentElement.style.overflow = 'hidden'
      document.body.style.overflow = 'hidden'
    }
    return () => {
      locks -= 1
      if (locks === 0) {
        document.documentElement.style.overflow = ''
        document.body.style.overflow = ''
      }
    }
  }, [active])
}
