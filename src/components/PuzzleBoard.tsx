import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from '@/lib/cn'

/** How far a finger may wander and still count as a tap, in px. */
const TAP_SLOP = 8
/** A piece let go this far outside the board (or less) still counts as dropped on its nearest edge. */
const DROP_MARGIN = 28

const GAP = 'inset 0 0 0 2px var(--color-sheet)'
const PICKED = 'inset 0 0 0 3px var(--color-burgundy), inset 0 0 0 5px var(--color-sheet)'
const LIFTED = `${GAP}, 0 18px 30px -10px rgb(45 22 32 / 0.6)`

interface PuzzleBoardProps {
  src: string
  /** What the photo shows, for people who can't see it. */
  alt: string
  /** Width divided by height of the photo. */
  ratio: number
  cols: number
  rows: number
  /** order[slot] is the piece sitting in that slot. A piece is home when it equals its slot. */
  order: number[]
  solved: boolean
  /** The piece she has tapped and is about to swap, if any. */
  selected: number | null
  /** Shows the whole photo over the board. */
  peek: boolean
  onSelect: (piece: number | null) => void
  onSwap: (slotA: number, slotB: number) => void
}

interface Gesture {
  id: number
  piece: number
  x: number
  y: number
  active: boolean
}

interface Dragging {
  piece: number
  dx: number
  dy: number
  /** The slot under her finger right now, or null when it is well outside the board. */
  over: number | null
}

/**
 * A photo cut into a grid. Pieces swap places: drag one onto another, or tap one and then another.
 * Arrow keys move the focused piece. Pointer events cover mouse, touch and pen with one code path.
 */
export function PuzzleBoard({ src, alt, ratio, cols, rows, order, solved, selected, peek, onSelect, onSwap }: PuzzleBoardProps) {
  const helpId = useId()
  const board = useRef<HTMLDivElement>(null)
  const gesture = useRef<Gesture | null>(null)
  const landingTimer = useRef<number | undefined>(undefined)
  const [dragging, setDragging] = useState<Dragging | null>(null)
  const [landing, setLanding] = useState<number | null>(null)
  const count = cols * rows

  const slotOf = useMemo(() => {
    const inverse = new Array<number>(order.length).fill(0)
    order.forEach((piece, slot) => {
      inverse[piece] = slot
    })
    return inverse
  }, [order])

  useEffect(() => () => window.clearTimeout(landingTimer.current), [])

  const slotAt = (clientX: number, clientY: number): number | null => {
    const rect = board.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return null
    const outside =
      clientX < rect.left - DROP_MARGIN ||
      clientX > rect.right + DROP_MARGIN ||
      clientY < rect.top - DROP_MARGIN ||
      clientY > rect.bottom + DROP_MARGIN
    if (outside) return null
    const col = Math.min(cols - 1, Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * cols)))
    const row = Math.min(rows - 1, Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * rows)))
    return row * cols + col
  }

  const tap = (piece: number) => {
    if (selected === null) onSelect(piece)
    else if (selected === piece) onSelect(null)
    else onSwap(slotOf[selected], slotOf[piece])
  }

  const land = (piece: number) => {
    setLanding(piece)
    window.clearTimeout(landingTimer.current)
    landingTimer.current = window.setTimeout(() => setLanding(null), 360)
  }

  const press = (event: PointerEvent<HTMLButtonElement>, piece: number) => {
    // One finger at a time: a second finger must not take over (or end) the first one's drag.
    if (solved || !event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // The pointer is already gone; the tap still works without capture.
    }
    gesture.current = { id: event.pointerId, piece, x: event.clientX, y: event.clientY, active: false }
  }

  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const g = gesture.current
    if (!g || g.id !== event.pointerId) return
    const dx = event.clientX - g.x
    const dy = event.clientY - g.y
    if (!g.active && Math.hypot(dx, dy) < TAP_SLOP) return
    g.active = true
    setDragging({ piece: g.piece, dx, dy, over: slotAt(event.clientX, event.clientY) })
  }

  const release = (event: PointerEvent<HTMLButtonElement>) => {
    const g = gesture.current
    if (!g || g.id !== event.pointerId) return
    gesture.current = null
    setDragging(null)
    if (!g.active) {
      tap(g.piece)
      return
    }
    // A drag always ends with nothing picked up, whether or not it landed on another piece.
    onSelect(null)
    const to = slotAt(event.clientX, event.clientY)
    const from = slotOf[g.piece]
    if (to !== null && to !== from) {
      onSwap(from, to)
      land(g.piece)
    }
  }

  const cancel = (event: PointerEvent<HTMLButtonElement>) => {
    if (gesture.current?.id !== event.pointerId) return
    gesture.current = null
    setDragging(null)
  }

  const arrow = (event: KeyboardEvent<HTMLButtonElement>, piece: number) => {
    const from = slotOf[piece]
    const col = from % cols
    const to =
      event.key === 'ArrowLeft' ? (col > 0 ? from - 1 : -1)
      : event.key === 'ArrowRight' ? (col < cols - 1 ? from + 1 : -1)
      : event.key === 'ArrowUp' ? from - cols
      : event.key === 'ArrowDown' ? from + cols
      : null
    if (to === null) return
    event.preventDefault()
    if (to >= 0 && to < count) onSwap(from, to)
  }

  return (
    <div
      ref={board}
      role="group"
      aria-label={`Photo puzzle: ${alt}`}
      aria-describedby={helpId}
      className="relative isolate w-full select-none bg-sheet"
      style={{ aspectRatio: ratio }}
    >
      <p id={helpId} className="sr-only">
        Press Enter on a piece to pick it up, then Enter on another piece to swap them. Arrow keys move the piece you are on.
      </p>

      {Array.from({ length: count }, (_, piece) => {
        const slot = slotOf[piece]
        const x = (slot % cols) * 100
        const y = Math.floor(slot / cols) * 100
        const drag = dragging?.piece === piece ? dragging : null
        const hovered = !!dragging && !drag && dragging.over === slot
        const picked = selected === piece && !solved
        const homeCol = piece % cols
        const homeRow = Math.floor(piece / cols)

        return (
          <button
            key={piece}
            type="button"
            disabled={solved}
            aria-label={`Piece ${piece + 1} of ${count}, now in position ${slot + 1}`}
            aria-pressed={picked}
            onPointerDown={(event) => press(event, piece)}
            onPointerMove={move}
            onPointerUp={release}
            onPointerCancel={cancel}
            onLostPointerCapture={cancel}
            onKeyDown={(event) => arrow(event, piece)}
            onClick={(event) => {
              if (event.detail === 0) tap(piece)
            }}
            className={cn(
              'absolute left-0 top-0 block touch-none appearance-none border-0 bg-transparent p-0 [-webkit-touch-callout:none] focus-visible:outline-offset-[-5px] disabled:cursor-default',
              !solved && (drag ? 'cursor-grabbing' : 'cursor-grab'),
            )}
            style={{
              width: `${100 / cols}%`,
              height: `${100 / rows}%`,
              transform: drag
                ? `translate(calc(${x}% + ${drag.dx}px), calc(${y}% + ${drag.dy}px)) scale(1.06)`
                : `translate(${x}%, ${y}%) scale(1)`,
              transition: drag ? 'none' : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
              zIndex: drag ? 30 : landing === piece ? 20 : picked ? 10 : 0,
            }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 block transition-[border-radius,box-shadow,filter] duration-500"
              style={{
                backgroundImage: `url(${src})`,
                backgroundSize: `${cols * 100}% ${rows * 100}%`,
                backgroundPosition: `${cols > 1 ? (homeCol / (cols - 1)) * 100 : 0}% ${rows > 1 ? (homeRow / (rows - 1)) * 100 : 0}%`,
                borderRadius: solved ? 0 : 8,
                boxShadow: solved ? 'none' : drag ? LIFTED : picked ? PICKED : GAP,
                filter: hovered ? 'brightness(1.12)' : undefined,
              }}
            />
          </button>
        )
      })}

      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 z-40 transition-opacity',
          peek ? 'opacity-100 duration-300' : solved ? 'opacity-100 delay-300 duration-700' : 'opacity-0 duration-300',
        )}
        style={{ backgroundImage: `url(${src})`, backgroundSize: '100% 100%' }}
      />
    </div>
  )
}
