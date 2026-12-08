import { QuizPlayer, type QuizItem } from '@/components/QuizPlayer'
import { comfortQuestions, results } from '@/content/questions'
import type { ChoiceQuestion } from '@/content/types'
import { seededShuffle } from '@/lib/random'
import type { GameProps } from './registry'

const GAME_ID = 'comfort-of-us'

function buildItems(): QuizItem<ChoiceQuestion>[] {
  return comfortQuestions.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    options: seededShuffle(q.options, q.id),
    answer: q.answer,
    hint: 'Think of a Sunday evening.',
    data: q,
  }))
}

const items = buildItems()

export default function ComfortQuiz({ onExit }: GameProps) {
  return (
    <QuizPlayer<ChoiceQuestion>
      gameId={GAME_ID}
      items={items}
      tiers={results[GAME_ID]}
      onExit={onExit}
      exitLabel="Back to our little world"
      renderMedia={() => <div className="h-4" />}
      renderReveal={(item) => <p className="font-serif text-[1.25rem] leading-relaxed text-fg">{item.data.reveal}</p>}
    />
  )
}
