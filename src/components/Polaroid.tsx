import type { ReactNode } from 'react'
import type { Focus } from '@/content/types'
import { cn } from '@/lib/cn'
import { Photo } from './Photo'

type Shape = 'portrait' | 'square' | 'landscape'

const aspect: Record<Shape, string> = {
  portrait: 'aspect-[4/5]',
  square: 'aspect-square',
  landscape: 'aspect-[5/4]',
}

interface PolaroidProps {
  src: string
  alt: string
  caption?: string
  shape?: Shape
  /** Degrees. A little tilt makes the wall feel hand-placed. */
  tilt?: number
  focus?: Focus
  eager?: boolean
  onClick?: () => void
  /** Something drawn over the photo, e.g. a "new" mark. */
  overlay?: ReactNode
  className?: string
  /** Extra classes for the caption strip. */
  captionClassName?: string
  /** How wide the print is shown (see Photo). The default suits the two-column wall. */
  sizes?: string
}

/** A print with a white border and a handwritten line underneath. */
export function Polaroid({
  src,
  alt,
  caption,
  shape = 'portrait',
  tilt = 0,
  focus,
  eager,
  onClick,
  overlay,
  className,
  captionClassName,
  sizes = '(min-width: 34rem) 15rem, 46vw',
}: PolaroidProps) {
  const body = (
    <>
      <div className={cn('relative w-full', aspect[shape])}>
        <Photo src={src} alt={alt} focus={focus} eager={eager} sizes={sizes} className="absolute inset-0" />
        {overlay}
      </div>
      <div
        className={cn(
          'flex min-h-[3.6rem] items-center justify-center px-1 text-center font-hand text-[1.7rem] leading-[0.95] text-ink',
          captionClassName,
        )}
      >
        <span className="line-clamp-2">{caption}</span>
      </div>
    </>
  )

  const classes = cn(
    'block w-full bg-sheet p-2.5 pb-0 text-ink shadow-polaroid transition-transform duration-300 ease-out',
    onClick && 'text-start active:scale-[0.985]',
    className,
  )

  const style = { transform: `rotate(${tilt}deg)` }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes} style={style} aria-label={alt}>
        {body}
      </button>
    )
  }
  return (
    <figure className={classes} style={style}>
      {body}
    </figure>
  )
}
