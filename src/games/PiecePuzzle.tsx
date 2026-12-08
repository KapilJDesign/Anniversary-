import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, Eye, Lightbulb } from 'lucide-react'
import { Burst } from '@/components/Burst'
import { Button } from '@/components/Button'
import { EmptyGame } from '@/components/EmptyGame'
import { Photo } from '@/components/Photo'
import { PuzzleBoard } from '@/components/PuzzleBoard'
import { ResultScreen } from '@/components/ResultScreen'
import { Sparkle } from '@/components/Sparkle'
import { StarRow, type StarState } from '@/components/StarRow'
import { puzzleRounds } from '@/content/puzzles'
import { results } from '@/content/questions'
import type { PuzzleRound } from '@/content/types'
import { useGameScroll } from '@/hooks/useGameScroll'
import { useImageInfo } from '@/hooks/useImageInfo'
import { resetGame, updateGame, useProgress } from '@/hooks/useProgress'
import { haptic, hapticSuccess } from '@/lib/haptics'
import { seededShuffle } from '@/lib/random'
import type { GameProps } from './registry'

const GAME_ID = 'piece-it-together'
/** The board never grows taller than this share of the screen, so the buttons stay in reach. */
const MAX_BOARD_DVH = 50
/** A round solved with help counts for a little less than one solved alone. */
const WEIGHT_WITH_HELP = 0.6

const identity = (count: number): number[] => Array.from({ length: count }, (_, i) => i)

/** A fixed shuffle for each round (so a reload gives the same puzzle) where few pieces start at home. */
function startingOrder(round: PuzzleRound): number[] {
  const count = round.grid[0] * round.grid[1]
  const home = identity(count)
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const order = seededShuffle(home, `${round.id}:${attempt}`)
    if (order.filter((piece, slot) => piece === slot).length <= Math.floor(count / 4)) return order
  }
  return [...home.slice(1), home[0]]
}

/** The saved board, if it is still a valid arrangement of this round's pieces (the puzzle may have been edited since). */
function savedOrder(saved: string[] | undefined, round: PuzzleRound): number[] | null {
  const count = round.grid[0] * round.grid[1]
  if (!saved || saved.length !== count) return null
  const order = saved.map(Number)
  return order.every((piece, i) => Number.isInteger(piece) && piece >= 0 && piece < count && order.indexOf(piece) === i) ? order : null
}

interface RoundProps {
  round: PuzzleRound
  states: StarState[]
  solved: boolean
  last: boolean
  /** Where she had got to in this round before she left, if she did. */
  resume: { order: number[]; hints: number } | null
  onProgress: (order: number[], hints: number) => void
  onSolved: (hints: number) => void
  onNext: () => void
}

function Round({ round, states, solved, last, resume, onProgress, onSolved, onNext }: RoundProps) {
  const [cols, rows] = round.grid
  const count = cols * rows
  const image = useImageInfo(round.photo)
  const [order, setOrder] = useState<number[]>(() => (solved ? identity(count) : (resume?.order ?? startingOrder(round))))
  const [selected, setSelected] = useState<number | null>(null)
  const [hints, setHints] = useState(resume?.hints ?? 0)
  const [peek, setPeek] = useState(false)
  const [announce, setAnnounce] = useState('')
  const peekTimer = useRef<number | undefined>(undefined)
  const revealRef = useRef<HTMLDivElement>(null)

  useEffect(() => () => window.clearTimeout(peekTimer.current), [])

  useEffect(() => {
    if (!solved) return
    const timer = window.setTimeout(() => revealRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 700)
    return () => window.clearTimeout(timer)
  }, [solved])

  const swap = (a: number, b: number, helped = false) => {
    if (solved || a === b) return
    const next = order.slice()
    const held = next[a]
    next[a] = next[b]
    next[b] = held
    const used = helped ? hints + 1 : hints
    setOrder(next)
    setSelected(null)
    if (helped) setHints(used)
    const home = next.filter((piece, slot) => piece === slot).length
    if (home === count) {
      hapticSuccess()
      setAnnounce(`All ${count} pieces are in place.`)
      onSolved(used)
    } else {
      haptic(8)
      setAnnounce(`${home} of ${count} pieces are in the right place.`)
      onProgress(next, used)
    }
  }

  const placeOne = () => {
    const slot = order.findIndex((piece, s) => piece !== s)
    if (slot >= 0) swap(slot, order.indexOf(slot), true)
  }

  const takePeek = () => {
    setPeek(true)
    window.clearTimeout(peekTimer.current)
    peekTimer.current = window.setTimeout(() => setPeek(false), 1800)
  }

  return (
    <motion.div
      className="flex flex-1 flex-col"
      initial={{ opacity: 0, x: 28 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="px-5 pb-4 pt-1">
        <StarRow states={states} />
      </div>

      <div className="px-5">
        <h2 className="text-balance font-serif text-[1.8rem] font-normal leading-[1.12] text-fg">
          {solved ? 'Back together.' : 'Put us back together.'}
        </h2>
        <p className="mt-2 min-h-[2.75rem] text-[0.9375rem] leading-snug text-fg-soft">
          {solved
            ? `All ${count} pieces, back where they belong.`
            : 'Drag a piece onto another to swap them. Or tap one, then another.'}
        </p>
      </div>

      <div className="mt-3 px-5">
        {image.status === 'ready' ? (
          <figure
            className="mx-auto bg-sheet p-2.5 pb-0 text-ink shadow-polaroid"
            style={{ width: `min(100%, calc(${MAX_BOARD_DVH}dvh * ${image.ratio} + 1.25rem))` }}
          >
            <PuzzleBoard
              src={round.photo}
              alt={round.alt}
              ratio={image.ratio}
              cols={cols}
              rows={rows}
              order={order}
              solved={solved}
              selected={selected}
              peek={peek}
              onSelect={setSelected}
              onSwap={swap}
            />
            <figcaption className="grid min-h-[3.6rem] place-items-center px-2 text-center font-hand text-[1.75rem] leading-[0.95]">
              <motion.span
                initial={false}
                animate={{ clipPath: solved ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)' }}
                transition={{ duration: 1.1, delay: 0.5, ease: 'easeInOut' }}
              >
                {round.caption}
              </motion.span>
            </figcaption>
          </figure>
        ) : image.status === 'loading' ? (
          <div role="status" aria-label="Loading the photo" className="mx-auto grid aspect-[3/4] w-full max-w-[17rem] place-items-center bg-blush">
            <Sparkle className="size-10 animate-breathe text-rose" />
          </div>
        ) : (
          <div className="mx-auto grid max-w-[22rem] place-items-center gap-4 rounded-2xl border border-dashed border-line p-8 text-center">
            <p className="text-[0.9375rem] text-fg-soft">
              This photo is missing. Check <span className="font-semibold">{round.photo}</span> in src/content/puzzles.ts.
            </p>
            <Button variant="secondary" onClick={() => onSolved(0)}>
              Skip this one
            </Button>
          </div>
        )}
      </div>

      {!solved && image.status === 'ready' && (
        <div className="mt-5 grid grid-cols-2 gap-3 px-5">
          <Button variant="secondary" full icon={<Eye className="size-5" aria-hidden="true" />} onClick={takePeek}>
            Peek
          </Button>
          <Button variant="secondary" full icon={<Lightbulb className="size-5" aria-hidden="true" />} onClick={placeOne}>
            Place one
          </Button>
        </div>
      )}

      <p role="status" aria-live="polite" className="sr-only">
        {announce}
      </p>

      {solved && (
        <motion.div
          ref={revealRef}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-5 mt-6 rounded-3xl bg-paper-2 p-5"
        >
          <Burst seed={4} />
          <p className="font-serif text-[1.2rem] leading-relaxed text-fg">{round.story}</p>
          <Button full className="mt-6" iconEnd={<ArrowRight className="size-5" aria-hidden="true" />} onClick={onNext}>
            {last ? 'See how it went' : 'Next photo'}
          </Button>
        </motion.div>
      )}
    </motion.div>
  )
}

/** Everything a round shows lives in puzzles.ts; with no rounds there is nothing to play. */
export default function PiecePuzzle(props: GameProps) {
  return puzzleRounds.length === 0 ? <EmptyGame file="puzzles.ts" onExit={props.onExit} /> : <Game {...props} />
}

function Game({ onExit }: GameProps) {
  const record = useProgress((p) => p.games[GAME_ID])
  const { scrollToTop } = useGameScroll()
  const answers = record?.answers ?? {}
  const index = Math.min(record?.index ?? 0, puzzleRounds.length - 1)
  const round = puzzleRounds[index]
  const resumeOrder = savedOrder(record?.order, round)

  const states: StarState[] = puzzleRounds.map((r, i) => {
    const a = answers[r.id]
    if (a?.solved) return a.firstTry ? 'gold' : 'rose'
    return i === index && !record?.done ? 'current' : 'todo'
  })

  const solve = (hints: number) =>
    updateGame(GAME_ID, (g) => ({
      ...g,
      order: undefined,
      checks: undefined,
      answers: { ...g.answers, [round.id]: { wrong: [], solved: true, firstTry: hints === 0 } },
    }))

  // The board and the help she has used are saved as she plays, so a reload picks up where she was.
  const remember = (order: number[], hints: number) =>
    updateGame(GAME_ID, (g) => ({ ...g, order: order.map(String), checks: hints }))

  const next = () => {
    updateGame(GAME_ID, (g) =>
      index + 1 >= puzzleRounds.length
        ? { ...g, done: true, order: undefined, checks: undefined }
        : { ...g, index: index + 1, order: undefined, checks: undefined },
    )
    scrollToTop()
  }

  if (record?.done) {
    const score =
      puzzleRounds.reduce((sum, r) => {
        const a = answers[r.id]
        return sum + (a?.solved ? (a.firstTry ? 1 : WEIGHT_WITH_HELP) : 0)
      }, 0) / puzzleRounds.length
    const tier = results[GAME_ID].find((t) => score >= t.min) ?? results[GAME_ID][results[GAME_ID].length - 1]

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
          <p className="mb-3 text-center font-serif text-[1.15rem] italic text-fg-soft">The pictures you put back</p>
          <ul className="grid grid-cols-4 gap-2">
            {puzzleRounds.map((r) => (
              <li key={r.id}>
                <Photo src={r.photo} alt="" quiet sizes="90px" className="aspect-[3/4] rounded-md" />
              </li>
            ))}
          </ul>
        </div>
      </ResultScreen>
    )
  }

  return (
    <Round
      key={round.id}
      round={round}
      states={states}
      solved={answers[round.id]?.solved === true}
      last={index + 1 >= puzzleRounds.length}
      resume={resumeOrder ? { order: resumeOrder, hints: record?.checks ?? 0 } : null}
      onProgress={remember}
      onSolved={solve}
      onNext={next}
    />
  )
}
