import { useEffect, useState } from 'react'

export type ImageInfo = { status: 'loading' } | { status: 'ready'; ratio: number } | { status: 'error' }

const LOADING: ImageInfo = { status: 'loading' }

/** Loads a photo ahead of time, so a game can size itself to it and never show half a picture. */
export function useImageInfo(src: string): ImageInfo {
  const [result, setResult] = useState<{ src: string; info: ImageInfo } | null>(null)

  useEffect(() => {
    let current = true
    const image = new Image()
    image.onload = () => {
      if (current) setResult({ src, info: { status: 'ready', ratio: image.naturalWidth / image.naturalHeight } })
    }
    image.onerror = () => {
      if (current) setResult({ src, info: { status: 'error' } })
    }
    image.src = src
    return () => {
      current = false
    }
  }, [src])

  return result?.src === src ? result.info : LOADING
}
