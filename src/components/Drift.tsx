import { useMemo, type CSSProperties } from 'react'
import { useReducedMotion } from 'motion/react'
import { mulberry32 } from '@/lib/random'
import { Sparkle } from './Sparkle'

/** Tiny stars drifting slowly upward, like embers. Used sparingly, on the night chapters. */
export function Drift({ count = 12, seed = 7 }: { count?: number; seed?: number }) {
  const reduced = useReducedMotion()
  const items = useMemo(() => {
    const rand = mulberry32(seed)
    return Array.from({ length: count }, () => ({
      left: Math.round(rand() * 100),
      size: 6 + Math.round(rand() * 8),
      delay: -Math.round(rand() * 16 * 10) / 10,
      duration: 12 + Math.round(rand() * 10),
      dx: Math.round((rand() - 0.5) * 80),
    }))
  }, [count, seed])

  if (reduced) return null

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((item, i) => (
        <Sparkle
          key={i}
          className="absolute bottom-[-24px] animate-rise text-starlight/80"
          style={
            {
              left: `${item.left}%`,
              width: item.size,
              height: item.size,
              animationDelay: `${item.delay}s`,
              animationDuration: `${item.duration}s`,
              '--dx': `${item.dx}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
