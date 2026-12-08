import { useEffect, useState } from 'react'

/** Checks whether a file (a song, a video) has been added yet, without downloading it. */
export function useAssetAvailable(src: string, kind: 'audio' | 'video'): boolean | null {
  const [available, setAvailable] = useState<boolean | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch(src, { method: 'HEAD', signal: controller.signal })
      .then((response) => {
        const type = response.headers.get('content-type') ?? ''
        setAvailable(response.ok && type.startsWith(kind))
      })
      .catch(() => {
        if (!controller.signal.aborted) setAvailable(false)
      })
    return () => controller.abort()
  }, [src, kind])

  return available
}
