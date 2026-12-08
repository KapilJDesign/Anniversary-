import { useMemo } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { mulberry32 } from '@/lib/random'
import { Sparkle } from './Sparkle'

/** A small burst of stars from the centre of its parent. Remount (change `key`) to fire again. */
export function Burst({ count = 14, seed = 3 }: { count?: number; seed?: number }) {
  const reduced = useReducedMotion()
  const particles = useMemo(() => {
    const rand = mulberry32(seed)
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + rand() * 0.5
      const distance = 70 + rand() * 70
      return {
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        size: 8 + Math.round(rand() * 10),
        delay: rand() * 0.08,
      }
    })
  }, [count, seed])

  if (reduced) return null

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center overflow-visible">
      {particles.map((p, i) => (
        <motion.span
          key={i}
          className="absolute text-lit"
          initial={{ x: 0, y: 0, scale: 0.2, opacity: 1 }}
          animate={{ x: p.x, y: p.y, scale: 1, opacity: 0 }}
          transition={{ duration: 0.9, delay: p.delay, ease: [0.16, 1, 0.3, 1] }}
        >
          <Sparkle style={{ width: p.size, height: p.size }} />
        </motion.span>
      ))}
    </div>
  )
}
