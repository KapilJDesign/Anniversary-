import { useMemo, useSyncExternalStore } from 'react'

/**
 * A tiny hash router: "#/story", "#/games/zoom", "#/memories/goa-rain", "#/story/menu".
 * Hash routes keep the browser (and phone) back gesture working without any server setup.
 */

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((listener) => listener())

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  window.addEventListener('popstate', listener)
  window.addEventListener('hashchange', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('popstate', listener)
    window.removeEventListener('hashchange', listener)
  }
}

const read = () => window.location.hash.replace(/^#\/?/, '')

if (typeof history !== 'undefined') history.scrollRestoration = 'manual'

/** A hand-typed or damaged address (like "#/memories/%") must never break the page. */
const safeDecode = (segment: string): string => {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

export function useRoute(): { segments: string[]; raw: string } {
  const raw = useSyncExternalStore(subscribe, read, () => '')
  const segments = useMemo(() => raw.split('/').filter(Boolean).map(safeDecode), [raw])
  return { segments, raw }
}

export function navigate(path: string, options: { replace?: boolean } = {}): void {
  const target = `#/${path.split('/').filter(Boolean).map(encodeURIComponent).join('/')}`
  if (window.location.hash === target) return
  const index = (history.state?.i as number | undefined) ?? 0
  if (options.replace) history.replaceState({ i: index }, '', target)
  else history.pushState({ i: index + 1 }, '', target)
  emit()
}

/** Goes back one step if the previous entry belongs to this site, otherwise jumps to `fallback`. */
export function goBack(fallback: string): void {
  const index = (history.state?.i as number | undefined) ?? 0
  if (index > 0) history.back()
  else navigate(fallback, { replace: true })
}
