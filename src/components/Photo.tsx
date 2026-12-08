import { useId, useState } from 'react'
import { Camera } from 'lucide-react'
import { site } from '@/config/site'
import type { Focus } from '@/content/types'
import { cn, isPositioned } from '@/lib/cn'
import { hashString } from '@/lib/random'

const palettes = [
  { sky: ['#f6dcd5', '#f1c5c0'], sun: '#fdf1e6', far: '#d9a0a6', mid: '#b8707f', near: '#8f4560' },
  { sky: ['#3a1226', '#7d2d49'], sun: '#f3e3c8', far: '#5e1a33', mid: '#44112a', near: '#2c1021' },
  { sky: ['#f3e3c8', '#e8c3b0'], sun: '#fff7ec', far: '#c58490', mid: '#9c5a6c', near: '#6e3049' },
  { sky: ['#ead6dc', '#c9a6b4'], sun: '#fffaf5', far: '#a97589', mid: '#7a4560', near: '#4f2640' },
]

/** A soft landscape shown while a photo loads, or when a photo hasn't been added yet. */
function PlaceholderArt({ seed, label }: { seed: string; label?: string }) {
  const id = useId()
  const h = hashString(seed)
  const palette = palettes[h % palettes.length]
  const sunX = 18 + ((h >> 3) % 64)
  const sunY = 20 + ((h >> 8) % 24)
  const lift = (h >> 5) % 9

  return (
    <>
      <svg
        viewBox="0 0 100 125"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={palette.sky[0]} />
            <stop offset="1" stopColor={palette.sky[1]} />
          </linearGradient>
        </defs>
        <rect width="100" height="125" fill={`url(#${id}-sky)`} />
        <circle cx={sunX} cy={sunY} r="9" fill={palette.sun} opacity="0.92" />
        <path d={`M0 ${78 - lift} C18 ${64 - lift} 34 ${72 - lift} 52 ${64 - lift} S86 ${60 - lift} 100 ${70 - lift} V125 H0Z`} fill={palette.far} opacity="0.8" />
        <path d={`M0 ${94 - lift / 2} C22 ${82 - lift / 2} 40 ${92 - lift / 2} 60 ${84 - lift / 2} S88 ${82 - lift / 2} 100 ${90 - lift / 2} V125 H0Z`} fill={palette.mid} />
        <path d="M0 110 C24 102 46 112 70 104 S92 102 100 108 V125 H0Z" fill={palette.near} />
      </svg>
      {label && (
        <span className="absolute inset-x-2 bottom-2 flex items-center gap-1.5 rounded-full bg-night/55 px-2.5 py-1 font-sans text-[0.6875rem] leading-tight text-cream backdrop-blur-sm">
          <Camera className="size-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{label}</span>
        </span>
      )}
    </>
  )
}

type Status = 'loading' | 'loaded' | 'error'

interface PhotoProps {
  src: string
  alt: string
  className?: string
  /** "cover" fills the frame; "contain" shows the whole photo. */
  fit?: 'cover' | 'contain'
  /** With fit="contain": fill the empty space with a soft blurred copy of the photo. */
  backdrop?: boolean
  focus?: Focus
  eager?: boolean
  /** Hide the file-name tag on the sample placeholder (for small thumbnails). */
  quiet?: boolean
  /** How wide the photo is shown, so phones can fetch the small version for small tiles. */
  sizes?: string
  /** Called once the photo has loaded, with its width divided by its height. */
  onLoadRatio?: (ratio: number) => void
}

/** `…/photos/trip/a.jpg` has a 640 px sibling `…/photos/trip/a-640.jpg` (made by `npm run photos`). */
const smallVersion = (src: string): string | null =>
  /(^|\/)photos\//.test(src) && src.endsWith('.jpg') && !src.endsWith('-640.jpg') ? src.replace(/\.jpg$/, '-640.jpg') : null

/**
 * Every photo on the site goes through here: lazy loading, a calm fade-in, the right file size for
 * the screen, and a tasteful placeholder if the file isn't there yet (so the site always looks finished).
 */
export function Photo({ src, alt, className, fit = 'cover', backdrop, focus, eager, quiet, sizes = '100vw', onLoadRatio }: PhotoProps) {
  const [tracked, setTracked] = useState(src)
  const [status, setStatus] = useState<Status>('loading')
  const [useSmall, setUseSmall] = useState(true)
  if (tracked !== src) {
    setTracked(src)
    setStatus('loading')
    setUseSmall(true)
  }

  const small = smallVersion(src)
  const srcSet = small && useSmall ? `${small} 640w, ${src} 1600w` : undefined
  const position = focus ? `${focus.x}% ${focus.y}%` : undefined
  const label = site.sampleMode && !quiet ? src.replace(/^.*?\bphotos\//, '') : undefined
  // Callers that position the photo themselves (absolute inset-0) must not also get `relative`.
  const positioned = isPositioned(className)

  return (
    <div
      className={cn(!positioned && 'relative', 'overflow-hidden bg-blush', className)}
      {...(status === 'error' && alt ? { role: 'img', 'aria-label': alt } : {})}
    >
      {status !== 'loaded' && <PlaceholderArt seed={src} label={label} />}
      {status !== 'error' && (
        <>
          {fit === 'contain' && backdrop && status === 'loaded' && (
            <img
              src={small && useSmall ? small : src}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="absolute inset-0 h-full w-full scale-110 object-cover opacity-70 blur-2xl"
            />
          )}
          <img
            src={src}
            srcSet={srcSet}
            sizes={srcSet ? sizes : undefined}
            alt={alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            onLoad={(event) => {
              const { naturalWidth, naturalHeight } = event.currentTarget
              if (naturalWidth && naturalHeight) onLoadRatio?.(naturalWidth / naturalHeight)
              setStatus('loaded')
            }}
            onError={() => {
              // No small version on disk? Fall back to the full-size file before giving up.
              if (srcSet) setUseSmall(false)
              else setStatus('error')
            }}
            style={{ objectPosition: position }}
            className={cn(
              'absolute inset-0 h-full w-full transition-opacity duration-700',
              fit === 'cover' ? 'object-cover' : 'object-contain',
              status === 'loaded' ? 'opacity-100' : 'opacity-0',
            )}
          />
        </>
      )}
    </div>
  )
}
