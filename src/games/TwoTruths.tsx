import { QuizPlayer, type QuizItem } from '@/components/QuizPlayer'
import { results, truthsQuestions } from '@/content/questions'
import type { TruthsQuestion } from '@/content/types'
import { seededShuffle } from '@/lib/random'
import type { GameProps } from './registry'

const GAME_ID = 'two-truths'

function buildItems(): QuizItem<TruthsQuestion>[] {
  return truthsQuestions.map((q) => ({
    id: q.id,
    prompt: 'Two of these happened. One never did. Which is the lie?',
    options: seededShuffle(q.statements, q.id),
    answer: q.statements[q.lie],
    hint: 'One of them is a little too good to be true.',
    data: q,
  }))
}

const items = buildItems()

export default function TwoTruths({ onExit }: GameProps) {
  return (
    <QuizPlayer<TruthsQuestion>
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
