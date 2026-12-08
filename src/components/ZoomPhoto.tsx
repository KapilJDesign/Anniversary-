import { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import type { Focus } from '@/content/types'
import { cn, isPositioned } from '@/lib/cn'
import { Photo } from './Photo'

interface ZoomPhotoProps {
  src: string
  /** Read out once the answer is revealed. Until then the photo is described neutrally. */
  alt: string
  /** The spot to zoom into, as a percentage of the photo itself (0–100 from the top-left). */
  focus?: Focus
  zoom?: number
  revealed: boolean
  /** Soften the detail further (used for "clue only" rounds). */
  blur?: boolean
  className?: string
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * Shows a small part of a photo, then pulls back to the whole picture once the answer is in.
 * The photo sits in a box with its own proportions, so `focus` always means "this spot in the
 * photo", whatever shape the frame is. The zoom never slides past the edge of the photo.
 */
export function ZoomPhoto({ src, alt, focus = { x: 50, y: 50 }, zoom = 4, revealed, blur, className }: ZoomPhotoProps) {
  const frame = useRef<HTMLDivElement>(null)
  const [frameAspect, setFrameAspect] = useState(1)
  const [ratio, setRatio] = useState(4 / 5)
  const [settled, setSettled] = useState(revealed)
  const [wasRevealed, setWasRevealed] = useState(revealed)
  if (wasRevealed !== revealed) {
    setWasRevealed(revealed)
    if (!revealed) setSettled(false)
  }

  // Measure before the first paint so the photo never flashes at the wrong size.
  useLayoutEffect(() => {
    const element = frame.current
    if (!element) return
    const measure = () => setFrameAspect(element.clientWidth / Math.max(1, element.clientHeight))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // How much of the photo the frame shows at this zoom (half-width and half-height, as 0–1 fractions).
  const widthLimited = ratio >= frameAspect
  const halfX = (0.5 / zoom) * (widthLimited ? 1 : frameAspect / ratio)
  const halfY = (0.5 / zoom) * (widthLimited ? ratio / frameAspect : 1)
  const fx = halfX >= 0.5 ? 0.5 : clamp(focus.x / 100, halfX, 1 - halfX)
  const fy = halfY >= 0.5 ? 0.5 : clamp(focus.y / 100, halfY, 1 - halfY)

  // Scale about the focus point, then slide that point to the middle of the frame.
  const zoomed = { scale: zoom, x: `${(0.5 - fx) * 100}%`, y: `${(0.5 - fy) * 100}%` }
  const whole = { scale: 1, x: '0%', y: '0%' }

  return (
    <div
      ref={frame}
      className={cn(!isPositioned(className) && 'relative', 'overflow-hidden bg-blush', className)}
    >
      <div aria-hidden="true" className={cn('absolute inset-0 transition-opacity duration-700', settled ? 'opacity-100' : 'opacity-0')}>
        <Photo src={src} alt="" className="absolute inset-0 scale-110 opacity-70 blur-2xl" />
      </div>

      <div className="absolute inset-0 grid place-items-center">
        <motion.div
          className="relative shrink-0"
          style={{
            aspectRatio: ratio,
            // The largest box with the photo's own proportions that fits inside the frame.
            width: `${Math.min(1, ratio / frameAspect) * 100}%`,
            transformOrigin: `${fx * 100}% ${fy * 100}%`,
          }}
          initial={false}
          animate={revealed ? whole : zoomed}
          transition={{ duration: revealed ? 1.2 : 0, ease: [0.22, 1, 0.36, 1] }}
          onAnimationComplete={() => {
            if (revealed) setSettled(true)
          }}
        >
          <Photo
            src={src}
            alt={revealed ? alt : ''}
            onLoadRatio={setRatio}
            className={cn('absolute inset-0 transition-[filter] duration-700', blur && !revealed && 'blur-[7px]')}
          />
        </motion.div>
      </div>
    </div>
  )
}
