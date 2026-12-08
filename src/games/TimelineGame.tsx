import { useMemo, useState } from 'react'
import { Reorder, useDragControls } from 'motion/react'
import { Check, GripVertical } from 'lucide-react'
import { Button } from '@/components/Button'
import { Photo } from '@/components/Photo'
import { ResultScreen } from '@/components/ResultScreen'
import { Sparkle } from '@/components/Sparkle'
import { results } from '@/content/questions'
import { orderUpEventIds, timeline } from '@/content/timeline'
import type { TimelineEvent } from '@/content/types'
import { useGameScroll } from '@/hooks/useGameScroll'
import { resetGame, updateGame, useProgress } from '@/hooks/useProgress'
import { cn } from '@/lib/cn'
import { formatDate, sortByDate } from '@/lib/format'
import { hapticSuccess } from '@/lib/haptics'
import { seededShuffle } from '@/lib/random'
import type { GameProps } from './registry'

const GAME_ID = 'order-up'

const events = orderUpEventIds
  .map((id) => timeline.find((e) => e.id === id))
  .filter((e): e is TimelineEvent => !!e)
const byId = new Map(events.map((e) => [e.id, e]))
const truth = sortByDate(events).map((e) => e.id)

function startingOrder(): string[] {
  const shuffled = seededShuffle(truth, 'order-up')
  return shuffled.every((id, i) => id === truth[i]) ? [...shuffled.slice(1), shuffled[0]] : shuffled
}

const initialOrder = startingOrder()

/** If you edit the timeline after she started, drop events that are gone and add any new ones at the end. */
function reconcile(saved: string[] | undefined): string[] {
  if (!saved) return initialOrder
  const kept = saved.filter((id, i) => byId.has(id) && saved.indexOf(id) === i)
  return [...kept, ...truth.filter((id) => !kept.includes(id))]
}

interface CardProps {
  event: TimelineEvent
  correct: boolean
  onMove: (delta: -1 | 1) => void
}

function OrderCard({ event, correct, onMove }: CardProps) {
  const controls = useDragControls()
  return (
    <Reorder.Item
      value={event.id}
      dragListener={false}
      dragControls={controls}
      whileDrag={{ scale: 1.03, boxShadow: '0 20px 38px -14px rgb(45 22 32 / 0.5)' }}
      className={cn(
        'relative flex list-none items-center gap-3 rounded-2xl border bg-sheet p-2.5 text-ink',
        correct ? 'border-burgundy' : 'border-line',
      )}
    >
      <div className="size-14 shrink-0 overflow-hidden rounded-xl">
        {event.photo ? (
          <Photo src={event.photo} alt="" quiet sizes="56px" className="size-14" />
        ) : (
          <div className="grid size-14 place-items-center bg-blush text-rose">
            <Sparkle className="size-6" />
          </div>
        )}
      </div>
      <span className="min-w-0 flex-1 text-[1.0625rem] font-semibold leading-snug">{event.title}</span>
      {correct && <Check className="size-5 shrink-0 text-burgundy" aria-label="In the right place" />}
      <button
        type="button"
        aria-label={`Move “${event.title}”. Drag, or use the up and down arrow keys.`}
        onPointerDown={(e) => {
          e.preventDefault()
          controls.start(e)
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') {
            e.preventDefault()
            onMove(-1)
          } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            onMove(1)
          }
        }}
        className="grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-xl text-fg-soft active:cursor-grabbing"
      >
        <GripVertical className="size-6" aria-hidden="true" />
      </button>
    </Reorder.Item>
  )
}

export default function TimelineGame({ onExit }: GameProps) {
  const record = useProgress((p) => p.games[GAME_ID])
  const { scrollToTop } = useGameScroll()
  const savedOrder = record?.order
  const order = useMemo(() => reconcile(savedOrder), [savedOrder])
  const checks = record?.checks ?? 0
  const [feedback, setFeedback] = useState<{ correct: string[]; text: string } | null>(null)
  const [announce, setAnnounce] = useState('')

  const setOrder = (next: string[]) => {
    updateGame(GAME_ID, (g) => ({ ...g, order: next }))
    setFeedback(null)
  }

  const move = (id: string, delta: -1 | 1) => {
    const from = order.indexOf(id)
    const to = from + delta
    if (to < 0 || to >= order.length) return
    const next = order.slice()
    next[from] = order[to]
    next[to] = id
    setOrder(next)
    setAnnounce(`“${byId.get(id)?.title}” is now number ${to + 1} of ${order.length}.`)
  }

  const check = () => {
    const correct = order.filter((id, i) => truth[i] === id)
    if (correct.length === truth.length) {
      hapticSuccess()
      updateGame(GAME_ID, (g) => ({ ...g, order, checks: checks + 1, done: true }))
      scrollToTop()
      return
    }
    updateGame(GAME_ID, (g) => ({ ...g, order, checks: checks + 1 }))
    setFeedback({ correct, text: `${correct.length} of ${truth.length} are in the right place.` })
  }

  const showAnswer = () => {
    updateGame(GAME_ID, (g) => ({ ...g, order: truth, done: true }))
    scrollToTop()
  }

  if (record?.done) {
    return (
      <ResultScreen
        gameId={GAME_ID}
        title={results[GAME_ID][0].title}
        body={results[GAME_ID][0].body}
        states={truth.map(() => 'gold')}
        onBack={onExit}
        backLabel="Back to games"
        onReplay={() => {
          resetGame(GAME_ID)
          scrollToTop()
        }}
      >
        <ol className="mt-8 space-y-3">
          {sortByDate(events).map((event) => (
            <li key={event.id} className="flex items-baseline gap-4 border-t border-line pt-3">
              <time className="w-32 shrink-0 font-serif text-[1.05rem] italic text-fg-soft">{formatDate(event.date)}</time>
              <span className="font-sans text-[1rem] font-medium">{event.title}</span>
            </li>
          ))}
        </ol>
      </ResultScreen>
    )
  }

  return (
    <div className="flex flex-1 flex-col px-5 pt-2">
      <h2 className="text-balance font-serif text-[1.8rem] font-normal leading-[1.12]">
        Put the moments in the order they happened.
      </h2>
      <p className="mt-3 text-[0.9375rem] leading-snug text-fg-soft">
        Hold the grip on the right and drag. Oldest goes at the top.
      </p>

      <p className="mt-6 -rotate-2 self-start font-hand text-[1.6rem] leading-none text-burgundy">oldest</p>
      <Reorder.Group axis="y" values={order} onReorder={setOrder} className="mt-2 space-y-3 p-0">
        {order.map((id) => {
          const event = byId.get(id)
          if (!event) return null
          return (
            <OrderCard
              key={id}
              event={event}
              correct={!!feedback?.correct.includes(id)}
              onMove={(delta) => move(id, delta)}
            />
          )
        })}
      </Reorder.Group>
      <p className="mt-2 -rotate-1 self-end font-hand text-[1.6rem] leading-none text-burgundy">newest</p>

      <p role="status" aria-live="polite" className="mt-4 min-h-6 text-[0.9375rem] text-fg-soft">
        {feedback ? `${feedback.text} Keep going.` : ''}
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>

      <div className="mt-4 flex flex-col gap-2">
        <Button full onClick={check}>
          Check my order
        </Button>
        {checks >= 3 && (
          <Button variant="ghost" full onClick={showAnswer}>
            Show me the answer
          </Button>
        )}
      </div>
    </div>
  )
}
