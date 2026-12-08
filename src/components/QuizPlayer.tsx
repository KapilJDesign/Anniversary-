import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Check, X } from 'lucide-react'
import { resetGame, updateGame, useProgress } from '@/hooks/useProgress'
import { useGameScroll } from '@/hooks/useGameScroll'
import type { ResultTier } from '@/content/types'
import { cn } from '@/lib/cn'
import { haptic, hapticSuccess } from '@/lib/haptics'
import { Burst } from './Burst'
import { Button } from './Button'
import { ResultScreen } from './ResultScreen'
import { StarRow, type StarState } from './StarRow'

export interface QuizItem<T = undefined> {
  id: string
  prompt: string
  options: string[]
  /** Must equal one of `options`. */
  answer: string
  /** Shown after a wrong guess. */
  hint?: string
  data: T
}

export interface QuizView {
  solved: boolean
  revealed: boolean
  wrongCount: number
  firstTry: boolean
}

interface QuizPlayerProps<T> {
  gameId: string
  items: QuizItem<T>[]
  tiers: ResultTier[]
  /** "duo" shows two big side-by-side choices (Me / You). */
  layout?: 'stack' | 'duo'
  /** Wrong guesses allowed before the answer is revealed. Defaults to 2 (1 for two-choice questions). */
  maxWrong?: number
  /** Edge-to-edge media above the question (a photo, a zoomed crop…). */
  renderMedia?: (item: QuizItem<T>, view: QuizView) => ReactNode
  /** The story shown once the answer is known. */
  renderReveal: (item: QuizItem<T>, view: QuizView) => ReactNode
  /** Extra content on the result screen. */
  renderResultExtra?: () => ReactNode
  onExit: () => void
  exitLabel?: string
}

const WEIGHT_AFTER_HINT = 0.6

/**
 * One engine behind every multiple-choice game. It saves progress as she goes, never punishes a
 * wrong answer (she can retry, then the answer is revealed), and ends on a kind message.
 */
export function QuizPlayer<T>({
  gameId,
  items,
  tiers,
  layout = 'stack',
  maxWrong,
  renderMedia,
  renderReveal,
  renderResultExtra,
  onExit,
  exitLabel = 'Back to games',
}: QuizPlayerProps<T>) {
  const record = useProgress((p) => p.games[gameId])
  const { scrollToTop } = useGameScroll()
  const [burst, setBurst] = useState(0)
  const [shaking, setShaking] = useState<string | null>(null)
  const revealRef = useRef<HTMLDivElement>(null)

  const limitFor = (item: QuizItem<T>) => maxWrong ?? (item.options.length > 2 ? 2 : 1)
  const answers = record?.answers ?? {}
  const index = Math.min(record?.index ?? 0, items.length - 1)
  const item = items[index]
  const entry = answers[item.id]
  const wrong = entry?.wrong ?? []
  const solved = entry?.solved ?? false
  const revealed = solved || wrong.length >= limitFor(item)
  const view: QuizView = { solved, revealed, wrongCount: wrong.length, firstTry: entry?.firstTry ?? false }

  const states: StarState[] = items.map((it, i) => {
    const a = answers[it.id]
    const finished = !!a && (a.solved || a.wrong.length >= limitFor(it))
    if (i === index && !record?.done && !finished) return 'current'
    if (!a || !finished) return 'todo'
    if (a.solved) return a.firstTry ? 'gold' : 'rose'
    return 'dim'
  })

  useEffect(() => {
    if (!revealed) return
    const timer = window.setTimeout(
      () => revealRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
      350,
    )
    return () => window.clearTimeout(timer)
  }, [revealed, item.id])

  const choose = (option: string) => {
    if (revealed || wrong.includes(option)) return
    if (option === item.answer) {
      hapticSuccess()
      setBurst((n) => n + 1)
      updateGame(gameId, (g) => ({
        ...g,
        answers: { ...g.answers, [item.id]: { wrong, solved: true, firstTry: wrong.length === 0 } },
      }))
    } else {
      haptic()
      setShaking(option)
      updateGame(gameId, (g) => ({
        ...g,
        answers: { ...g.answers, [item.id]: { wrong: [...wrong, option], solved: false, firstTry: false } },
      }))
    }
  }

  const next = () => {
    updateGame(gameId, (g) =>
      index + 1 >= items.length ? { ...g, done: true } : { ...g, index: index + 1 },
    )
    scrollToTop()
  }

  if (record?.done) {
    const score =
      items.reduce((sum, it) => {
        const a = answers[it.id]
        return sum + (a?.solved ? (a.firstTry ? 1 : WEIGHT_AFTER_HINT) : 0)
      }, 0) / items.length
    const tier = tiers.find((t) => score >= t.min) ?? tiers[tiers.length - 1]
    return (
      <ResultScreen
        gameId={gameId}
        title={tier.title}
        body={tier.body}
        states={states}
        onBack={onExit}
        backLabel={exitLabel}
        onReplay={() => {
          resetGame(gameId)
          scrollToTop()
        }}
      >
        {renderResultExtra?.()}
      </ResultScreen>
    )
  }

  const feedback = !revealed
    ? wrong.length > 0
      ? `Not quite. ${item.hint ?? 'Try another.'}`
      : ''
    : solved
      ? view.firstTry
        ? 'You remembered.'
        : 'There it is.'
      : 'That one got away. Here’s how it went.'

  const isDuo = layout === 'duo'

  return (
    <motion.div
      key={item.id}
      className="flex flex-1 flex-col"
      initial={{ opacity: 0, x: 28 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="px-5 pb-4 pt-1">
        <StarRow states={states} />
      </div>

      {renderMedia?.(item, view)}

      <div className="flex flex-1 flex-col px-5 pt-6">
        <h2 className="text-balance font-serif text-[1.8rem] font-normal leading-[1.12] text-fg">{item.prompt}</h2>

        <div role="group" aria-label="Answers" className={cn('mt-6 grid gap-3', isDuo ? 'grid-cols-2' : 'grid-cols-1')}>
          {item.options.map((option) => {
            const isCorrect = revealed && option === item.answer
            const isWrong = wrong.includes(option)
            const dimmed = revealed && !isCorrect
            return (
              <motion.button
                key={option}
                type="button"
                disabled={revealed || isWrong}
                onClick={() => choose(option)}
                animate={shaking === option ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
                transition={{ duration: 0.4 }}
                onAnimationComplete={() => shaking === option && setShaking(null)}
                className={cn(
                  'relative flex items-center gap-3 rounded-2xl border px-4 text-start leading-snug transition-[background-color,border-color,opacity,color] duration-300',
                  isDuo
                    ? 'min-h-32 justify-center text-center font-serif text-[2.1rem]'
                    : 'min-h-14 py-3 font-sans text-[1.0625rem]',
                  isCorrect
                    ? 'border-transparent bg-accent text-on-accent'
                    : isWrong
                      ? 'border-line bg-transparent text-fg-soft line-through opacity-60'
                      : 'border-line bg-sheet text-ink enabled:hover:border-fg/40 enabled:active:scale-[0.99]',
                  dimmed && 'opacity-50',
                )}
              >
                <span className="flex-1">{option}</span>
                {isCorrect && <Check className="size-5 shrink-0" aria-hidden="true" />}
                {isWrong && <X className="size-5 shrink-0" aria-hidden="true" />}
                {isCorrect && <span className="sr-only">(correct answer)</span>}
                {isWrong && <span className="sr-only">(not this one)</span>}
              </motion.button>
            )
          })}
        </div>

        <p role="status" aria-live="polite" className="mt-4 min-h-6 text-[0.9375rem] leading-snug text-fg-soft">
          {feedback}
        </p>

        <AnimatePresence>
          {revealed && (
            <motion.div
              ref={revealRef}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative mt-4 rounded-3xl bg-paper-2 p-5"
            >
              {solved && <Burst key={burst} seed={burst + 2} />}
              {renderReveal(item, view)}
              <Button
                full
                className="mt-6"
                iconEnd={<ArrowRight className="size-5" aria-hidden="true" />}
                onClick={next}
              >
                {index + 1 >= items.length ? 'See how it went' : 'Next'}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
