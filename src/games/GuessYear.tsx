import { Photo } from '@/components/Photo'
import { QuizPlayer, type QuizItem } from '@/components/QuizPlayer'
import { results } from '@/content/questions'
import { yearQuestions } from '@/content/photoQuestions'
import type { YearQuestion } from '@/content/types'
import { seededShuffle } from '@/lib/random'
import type { GameProps } from './registry'

const GAME_ID = 'guess-year'

/** The right year plus three near neighbours, in a stable order. */
function yearOptions(q: YearQuestion): string[] {
  const now = new Date().getFullYear()
  const neighbours = [q.year - 2, q.year - 1, q.year + 1, q.year + 2].filter((y) => y <= now && y >= 1950)
  const picks = seededShuffle(neighbours, q.id).slice(0, 3)
  return seededShuffle([q.year, ...picks], `${q.id}:years`)
    .sort((a, b) => a - b)
    .map(String)
}

function buildItems(): QuizItem<YearQuestion>[] {
  return yearQuestions.map((q) => ({
    id: q.id,
    prompt: q.prompt ?? 'Which year was this?',
    options: yearOptions(q),
    answer: String(q.year),
    hint: 'Think about what we were wearing, and where we lived.',
    data: q,
  }))
}

const items = buildItems()

export default function GuessYear({ onExit }: GameProps) {
  return (
    <QuizPlayer<YearQuestion>
      gameId={GAME_ID}
      items={items}
      tiers={results[GAME_ID]}
      onExit={onExit}
      renderMedia={(item) => (
        <Photo
          src={item.data.photo}
          alt="A photo from one of our days"
          fit="contain"
          backdrop
          focus={item.data.focus}
          className="aspect-square w-full"
        />
      )}
      renderReveal={(item) => <p className="font-serif text-[1.25rem] leading-relaxed text-fg">{item.data.reveal}</p>}
    />
  )
}
