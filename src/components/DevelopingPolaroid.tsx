import { motion } from 'motion/react'
import { cn } from '@/lib/cn'
import { Photo } from './Photo'

interface DevelopingPolaroidProps {
  src: string
  alt: string
  caption?: string
  tilt?: number
  /** Begin the animation when this becomes true. */
  start: boolean
  /** Skip the long development for returning visitors. */
  fast?: boolean
  className?: string
}

/**
 * A print that slides out and slowly "develops" from milky white into the photo,
 * with the handwritten note written in last. The one big moment of the opening.
 */
export function DevelopingPolaroid({ src, alt, caption, tilt = -3, start, fast, className }: DevelopingPolaroidProps) {
  const t = fast ? 0.35 : 1

  return (
    <motion.figure
      className={cn('bg-sheet p-3 pb-0 text-ink shadow-[0_2px_3px_rgb(0_0_0/0.2),0_30px_60px_-20px_rgb(0_0_0/0.7)]', className)}
      initial={{ opacity: 0, y: 80, rotate: tilt - 9 }}
      animate={start ? { opacity: 1, y: 0, rotate: tilt } : undefined}
      transition={{ type: 'spring', damping: 17, stiffness: 60, mass: 1.1, delay: 0.1 }}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#e9e0d6]">
        <motion.div
          className="absolute inset-0"
          initial={{ filter: 'grayscale(1) brightness(1.9) contrast(0.4) blur(10px)', opacity: 0.3 }}
          animate={
            start ? { filter: 'grayscale(0) brightness(1) contrast(1) blur(0px)', opacity: 1 } : undefined
          }
          transition={{ duration: 3.8 * t, delay: 1 * t, ease: [0.35, 0.1, 0.3, 1] }}
        >
          <Photo src={src} alt={alt} eager sizes="16rem" className="absolute inset-0" />
        </motion.div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_26px_rgb(45_22_32/0.18)]" />
      </div>
      <figcaption className="flex min-h-[4.2rem] items-center justify-center px-2 text-center font-hand text-[1.75rem] leading-[0.95]">
        <motion.span
          initial={{ clipPath: 'inset(0 100% 0 0)' }}
          animate={start ? { clipPath: 'inset(0 0% 0 0)' } : undefined}
          transition={{ duration: 1.5 * t, delay: 3.2 * t, ease: 'easeInOut' }}
        >
          {caption}
        </motion.span>
      </figcaption>
    </motion.figure>
  )
}
