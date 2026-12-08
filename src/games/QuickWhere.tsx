import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, Check, X } from 'lucide-react'
import { Burst } from '@/components/Burst'
import { Button } from '@/components/Button'
import { EmptyGame } from '@/components/EmptyGame'
import { Photo } from '@/components/Photo'
import { PinMap, type MapPin } from '@/components/PinMap'
import { ResultScreen } from '@/components/ResultScreen'
import { Sparkle } from '@/components/Sparkle'
import { StarRow, type StarState } from '@/components/StarRow'
import { quickPlaces, quickRounds } from '@/content/quickPlaces'
import { results } from '@/content/questions'
import type { Place, QuickRound } from '@/content/types'
import { useGameScroll } from '@/hooks/useGameScroll'
import { resetGame, updateGame, useProgress, type AnswerRecord } from '@/hooks/useProgress'
import { cn } from '@/lib/cn'
import { formatMonthYear } from '@/lib/format'
import { haptic, hapticSuccess } from '@/lib/haptics'
import { seededShuffle } from '@/lib/random'
import type { GameProps } from './registry'

const GAME_ID = 'quick-where'
/** Time to name each place. */
const TIME_MS = 8000
/** How long the answer stays up before the next photo, when the timer is on. */
const ADVANCE_MS = 3200
/** Saved in place of a wrong option when the time ran out. */
const TIME_UP = 'time'

interface Prepared {
  round: QuickRound
  place: Place
  options: string[]
}

/** The right place plus three others from the list, in a fixed order for each photo. */
const prepared: Prepared[] = quickRounds.flatMap((round) => {
  const place = quickPlaces.find((p) => p.id === round.placeId)
  if (!place) return []
  const others = quickPlaces.filter((p) => p.id !== place.id).map((p) => p.name)
  const wrong = seededShuffle(others, `${round.id}:wrong`).slice(0, 3)
  return [{ round, place, options: seededShuffle([place.name, ...wrong], `${round.id}:options`) }]
})

const pins: MapPin[] = quickPlaces.map((p) => ({ id: p.id, lat: p.lat, lng: p.lng, label: p.name }))

/** Drives the shrinking bar directly (no re-render per frame). Frames more than 100 ms apart count as a pause. */
function useCountdown(running: boolean, onExpire: () => void) {
  const bar = useRef<HTMLDivElement>(null)
  const expire = useRef(onExpire)

  useEffect(() => {
    expire.current = onExpire
  })

  useEffect(() => {
    const element = bar.current
    if (element) element.style.transform = 'scaleX(1)'
    if (!running) return
    let remaining = TIME_MS
    let last = performance.now()
    let frame = 0
    const tick = (now: number) => {
      remaining -= Math.max(0, Math.min(now - last, 100))
      last = now
      if (element) element.style.transform = `scaleX(${Math.max(0, remaining / TIME_MS)})`
      if (remaining <= 0) {
        expire.current()
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running])

  return bar
}

interface RoundProps {
  item: Prepared
  index: number
  states: StarState[]
  entry: AnswerRecord | undefined
  streak: number
  calm: boolean
  last: boolean
  onAnswer: (picked: string | null) => void
  onNext: () => void
}

function Round({ item, index, states, entry, streak, calm, last, onAnswer, onNext }: RoundProps) {
  const { place, round, options } = item
  const revealed = !!entry
  const picked = entry && !entry.solved ? (entry.wrong[0] ?? null) : null
  const timedOut = picked === TIME_UP
  const advancing = revealed && !calm
  // The clock starts once the photo is on screen, so a slow connection never costs her the round.
  const [loaded, setLoaded] = useState(false)
  const bar = useCountdown(!revealed && !calm && loaded, () => onAnswer(null))
  const nextRef = useRef(onNext)

  useEffect(() => {
    nextRef.current = onNext
  })

  // After an answer the next photo follows by itself, but never while the phone is locked or the app is in the background.
  useEffect(() => {
    if (!advancing) return
    let timer = 0
    const arm = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => nextRef.current(), ADVANCE_MS)
    }
    const onVisibility = () => {
      if (document.hidden) window.clearTimeout(timer)
      else arm()
    }
    if (!document.hidden) arm()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [advancing])

  const verdict = !revealed ? '' : entry.solved ? 'Right.' : timedOut ? 'Time’s up.' : 'Not this one.'

  return (
    <motion.div
      className="flex flex-1 flex-col"
      initial={{ opacity: 0, x: 28 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="px-5 pb-3 pt-1">
        <StarRow states={states} />
      </div>

      <div className="relative mx-5 h-[clamp(16rem,45dvh,28rem)] overflow-hidden rounded-3xl bg-night shadow-lift">
        <Photo
          src={round.photo}
          alt={revealed ? `${place.name}${round.when ? `, ${formatMonthYear(round.when)}` : ''}` : 'A photo from one of our trips'}
          fit="contain"
          backdrop
          eager
          focus={round.focus}
          onLoadRatio={() => setLoaded(true)}
          className="absolute inset-0"
        />

        {!revealed && !calm && (
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-2 bg-night/45">
            <div ref={bar} className="h-full origin-left bg-cream" />
          </div>
        )}

        <p
          role="status"
          aria-live="polite"
          className={cn(
            'absolute start-3 top-4 rounded-full bg-night/70 px-3 py-1 text-[0.8125rem] font-medium text-cream backdrop-blur-sm transition-opacity duration-300',
            verdict ? 'opacity-100' : 'opacity-0',
          )}
        >
          {verdict}
        </p>

        {revealed && entry.solved && streak >= 2 && (
          <p className="absolute end-3 top-4 flex items-center gap-1.5 rounded-full bg-night/70 px-3 py-1 text-[0.8125rem] font-medium text-cream backdrop-blur-sm">
            <Sparkle className="size-3.5 text-star-gold" />
            {streak} in a row
          </p>
        )}

        {revealed && entry.solved && <Burst key={index} seed={index + 3} />}

        {revealed && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 bottom-0 bg-linear-to-t from-night/90 via-night/70 to-transparent px-4 pb-4 pt-12 text-cream"
          >
            <p className="font-display text-[2.3rem]">{place.name}</p>
            <p className="mt-1 text-[0.875rem] text-cream/80">
              {round.when ? `${formatMonthYear(round.when)}, ` : ''}
              {place.region}
            </p>
            <p className="mt-2 font-serif text-[1.05rem] italic leading-snug">{round.line}</p>
          </motion.div>
        )}
      </div>

      <div role="group" aria-label="Where was this?" className="mx-5 mt-4 grid grid-cols-2 gap-3">
        {options.map((option) => {
          const isAnswer = option === place.name
          const wasPicked = picked === option
          return (
            <button
              key={option}
              type="button"
              disabled={revealed}
              onClick={() => {
                if (isAnswer) hapticSuccess()
                else haptic()
                onAnswer(option)
              }}
              className={cn(
                'relative flex min-h-16 items-center justify-center gap-2 rounded-2xl border px-3 text-center font-sans text-[1.0625rem] font-semibold leading-snug transition-[background-color,border-color,opacity,color,transform] duration-300',
                !revealed && 'border-line bg-sheet text-ink active:scale-[0.97]',
                revealed && isAnswer && 'border-transparent bg-accent text-on-accent',
                revealed && wasPicked && 'border-line bg-transparent text-fg-soft line-through opacity-70',
                revealed && !isAnswer && !wasPicked && 'border-line bg-sheet text-ink opacity-45',
              )}
            >
              {option}
              {revealed && isAnswer && <Check className="size-5 shrink-0" aria-hidden="true" />}
              {wasPicked && <X className="size-5 shrink-0" aria-hidden="true" />}
              {revealed && isAnswer && <span className="sr-only">(the right place)</span>}
              {wasPicked && <span className="sr-only">(your answer)</span>}
            </button>
          )
        })}
      </div>

      <div className="mx-5 mt-4 min-h-12">
        {revealed && (
          <Button full className="relative overflow-hidden" iconEnd={<ArrowRight className="size-5" aria-hidden="true" />} onClick={onNext}>
            {advancing && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 origin-left bg-on-accent/15"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: ADVANCE_MS / 1000, ease: 'linear' }}
              />
            )}
            <span className="relative">{last ? 'See how it went' : 'Next'}</span>
          </Button>
        )}
      </div>
    </motion.div>
  )
}

/** With no usable rounds (for example every placeId is wrong) there is nothing to play. */
export default function QuickWhere(props: GameProps) {
  return prepared.length === 0 ? <EmptyGame file="quickPlaces.ts" onExit={props.onExit} /> : <Game {...props} />
}

function Game({ onExit }: GameProps) {
  const record = useProgress((p) => p.games[GAME_ID])
  const { scrollToTop } = useGameScroll()
  const [calm, setCalm] = useState(false)
  const answers = record?.answers ?? {}
  const index = Math.min(record?.index ?? 0, prepared.length - 1)
  const item = prepared[index]
  const entry = answers[item.round.id]

  // Get the next photo ready before it is needed, so the rounds follow each other without a gap.
  useEffect(() => {
    const upcoming = prepared[index + 1]
    if (upcoming) new Image().src = upcoming.round.photo
  }, [index])

  const states: StarState[] = prepared.map((it, i) => {
    const a = answers[it.round.id]
    if (a) return a.solved ? 'gold' : 'dim'
    return i === index && !record?.done ? 'current' : 'todo'
  })

  let streak = 0
  for (let i = index; i >= 0 && answers[prepared[i].round.id]?.solved; i -= 1) streak += 1

  const answer = (picked: string | null) => {
    const right = picked === item.place.name
    updateGame(GAME_ID, (g) =>
      g.answers[item.round.id]
        ? g
        : {
            ...g,
            answers: {
              ...g.answers,
              [item.round.id]: { wrong: right ? [] : [picked ?? TIME_UP], solved: right, firstTry: right },
            },
          },
    )
  }

  const next = () => {
    updateGame(GAME_ID, (g) => (index + 1 >= prepared.length ? { ...g, done: true } : { ...g, index: index + 1 }))
    scrollToTop()
  }

  if (record?.done) {
    const right = prepared.filter((it) => answers[it.round.id]?.solved).length
    const score = right / prepared.length
    const tiers = results[GAME_ID]
    const tier = tiers.find((t) => score >= t.min) ?? tiers[tiers.length - 1]

    return (
      <ResultScreen
        gameId={GAME_ID}
        title={tier.title}
        body={tier.body}
        states={states}
        onBack={onExit}
        backLabel="Back to games"
        onReplay={() => {
          resetGame(GAME_ID)
          scrollToTop()
        }}
      >
        <div className="mt-8">
          <p className="mb-3 text-center font-serif text-[1.15rem] italic text-fg-soft">
            {right} of {prepared.length} named, and every pin is a place we’ve been
          </p>
          <PinMap pins={pins} className="rounded-2xl" />
        </div>
      </ResultScreen>
    )
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-end px-5 pb-1">
        <button
          type="button"
          role="switch"
          aria-checked={!calm}
          onClick={() => setCalm((on) => !on)}
          className="inline-flex min-h-11 items-center gap-3 text-[0.9375rem] font-medium text-fg"
        >
          Timer
          <span aria-hidden="true" className={cn('relative h-7 w-12 rounded-full border transition-colors duration-200', calm ? 'border-line' : 'border-transparent bg-accent')}>
            <span
              className={cn(
                'absolute top-0.5 size-6 rounded-full shadow transition-[inset-inline-start] duration-200',
                calm ? 'start-0.5 bg-fg/45' : 'start-[1.375rem] bg-on-accent',
              )}
            />
          </span>
        </button>
      </div>
      <Round
        key={item.round.id}
        item={item}
        index={index}
        states={states}
        entry={entry}
        streak={streak}
        calm={calm}
        last={index + 1 >= prepared.length}
        onAnswer={answer}
        onNext={next}
      />
    </div>
  )
}
