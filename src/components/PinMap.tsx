import { useEffect, useMemo, useRef, useState } from 'react'
import { animate, motion } from 'motion/react'
import { fitView, loadLandPath, project, type ViewBox } from '@/lib/map'
import { cn } from '@/lib/cn'

export interface MapPin {
  id: string
  lat: number
  lng: number
  label: string
}

interface PinMapProps {
  /** Every place that could appear. The overview frames all of them, so nothing is given away. */
  pins: MapPin[]
  /** Which pins are shown right now. Defaults to all. */
  visibleIds?: string[]
  /** The highlighted pin. When `follow` is on, the camera glides to it. */
  activeId?: string | null
  follow?: boolean
  onSelect?: (id: string) => void
  aspect?: number
  className?: string
}

const starPath = 'M0-1 .26-.26 1 0 .26.26 0 1-.26.26-1 0-.26-.26Z'
const FOLLOW_SPAN = 34

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** A paper-cut map with star pins. Drawn from the world outline; no map service, no tracking. */
export function PinMap({ pins, visibleIds, activeId, follow, onSelect, aspect = 4 / 3, className }: PinMapProps) {
  const [land, setLand] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    loadLandPath().then((d) => {
      if (alive) setLand(d)
    })
    return () => {
      alive = false
    }
  }, [])

  const projected = useMemo(() => pins.map((p) => ({ ...p, ...project(p.lat, p.lng) })), [pins])
  const overview = useMemo(() => fitView(projected, aspect), [projected, aspect])

  const target = useMemo<ViewBox>(() => {
    const focus = follow && activeId ? projected.find((p) => p.id === activeId) : undefined
    return focus ? fitView([focus], aspect, FOLLOW_SPAN) : overview
  }, [follow, activeId, projected, overview, aspect])

  const [camera, setCamera] = useState<ViewBox>(target)
  const cameraRef = useRef(camera)

  useEffect(() => {
    cameraRef.current = camera
  })

  useEffect(() => {
    const from = cameraRef.current
    const controls = animate(0, 1, {
      duration: 1.15,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (t) =>
        setCamera({
          x: lerp(from.x, target.x, t),
          y: lerp(from.y, target.y, t),
          w: lerp(from.w, target.w, t),
          h: lerp(from.h, target.h, t),
        }),
    })
    return () => controls.stop()
  }, [target])

  const k = camera.w / 100

  const graticule = useMemo(() => {
    const step = camera.w > 120 ? 20 : camera.w > 50 ? 10 : 5
    const lines: { key: string; x1: number; y1: number; x2: number; y2: number }[] = []
    for (let lng = Math.ceil(camera.x / step) * step; lng <= camera.x + camera.w; lng += step) {
      lines.push({ key: `m${lng}`, x1: lng, y1: camera.y, x2: lng, y2: camera.y + camera.h })
    }
    for (let lat = -80; lat <= 80; lat += step) {
      const y = project(lat, 0).y
      if (y >= camera.y && y <= camera.y + camera.h) {
        lines.push({ key: `p${lat}`, x1: camera.x, y1: y, x2: camera.x + camera.w, y2: y })
      }
    }
    return lines
  }, [camera])

  const shown = useMemo(() => {
    const list = visibleIds ? projected.filter((p) => visibleIds.includes(p.id)) : projected
    // The active pin is labelled first so it always wins when labels would collide.
    return list.slice().sort((a, b) => Number(b.id === activeId) - Number(a.id === activeId))
  }, [projected, visibleIds, activeId])

  const labelled = useMemo(() => {
    const placed: { x: number; y: number }[] = []
    const ids = new Set<string>()
    for (const pin of shown) {
      if (placed.every((q) => Math.hypot(q.x - pin.x, q.y - pin.y) > 13 * k)) {
        placed.push(pin)
        ids.add(pin.id)
      }
    }
    return ids
  }, [shown, k])

  return (
    <svg
      viewBox={`${camera.x} ${camera.y} ${camera.w} ${camera.h}`}
      className={cn('w-full select-none overflow-hidden', className)}
      style={{ aspectRatio: aspect }}
      role="group"
      aria-label={`Map with ${shown.length} of ${pins.length} places marked`}
    >
      <rect x={camera.x} y={camera.y} width={camera.w} height={camera.h} fill="var(--color-sheet)" />
      {graticule.map((line) => (
        <line
          key={line.key}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
          stroke="var(--hairline)"
          strokeWidth="1"
          strokeDasharray="2 5"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {land && (
        <path
          d={land}
          fillRule="evenodd"
          fill="var(--color-blush)"
          stroke="var(--color-rose)"
          strokeWidth="1"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
      {shown.map((pin) => {
        const active = pin.id === activeId
        return (
          <g
            key={pin.id}
            transform={`translate(${pin.x} ${pin.y})`}
            role={onSelect ? 'button' : 'img'}
            aria-label={pin.label}
            tabIndex={onSelect ? 0 : undefined}
            onClick={onSelect ? () => onSelect(pin.id) : undefined}
            onKeyDown={
              onSelect
                ? (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      onSelect(pin.id)
                    }
                  }
                : undefined
            }
            className={onSelect ? 'cursor-pointer outline-none' : undefined}
          >
            <motion.g
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 12, stiffness: 220 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            >
              {active && <circle r={5.4 * k} fill="var(--color-burgundy)" opacity="0.16" />}
              <circle r={2.7 * k} fill="var(--color-burgundy)" opacity={active ? 0.3 : 0.18} />
              <path d={starPath} transform={`scale(${(active ? 3.6 : 2.8) * k})`} fill="var(--color-burgundy)" />
              {labelled.has(pin.id) && (
                <text
                  y={6 * k}
                  textAnchor="middle"
                  fontSize={3.5 * k}
                  fill="var(--color-ink)"
                  fontFamily="var(--font-serif)"
                  fontStyle="italic"
                  paintOrder="stroke"
                  stroke="var(--color-sheet)"
                  strokeWidth={1 * k}
                  strokeLinejoin="round"
                >
                  {pin.label}
                </text>
              )}
              {onSelect && <circle r={7 * k} fill="transparent" />}
            </motion.g>
          </g>
        )
      })}
    </svg>
  )
}
