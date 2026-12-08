import { Photo } from '@/components/Photo'
import { QuizPlayer, type QuizItem } from '@/components/QuizPlayer'
import { results } from '@/content/questions'
import { memoryQuestions } from '@/content/photoQuestions'
import type { PhotoQuestion } from '@/content/types'
import { seededShuffle } from '@/lib/random'
import type { GameProps } from './registry'

const GAME_ID = 'who-remembers'

function buildItems(): QuizItem<PhotoQuestion>[] {
  return memoryQuestions.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    options: seededShuffle(q.options, q.id),
    answer: q.answer,
    hint: q.hint,
    data: q,
  }))
}

const items = buildItems()

export default function MemoryQuiz({ onExit }: GameProps) {
  return (
    <QuizPlayer<PhotoQuestion>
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
          className="aspect-square w-full"
        />
      )}
      renderReveal={(item) => <p className="font-serif text-[1.25rem] leading-relaxed text-fg">{item.data.reveal}</p>}
    />
  )
}
