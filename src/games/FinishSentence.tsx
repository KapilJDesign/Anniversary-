import { QuizPlayer, type QuizItem } from '@/components/QuizPlayer'
import { results, sentenceQuestions } from '@/content/questions'
import type { SentenceQuestion } from '@/content/types'
import { seededShuffle } from '@/lib/random'
import type { GameProps } from './registry'

const GAME_ID = 'finish-sentence'

function buildItems(): QuizItem<SentenceQuestion>[] {
  return sentenceQuestions.map((q) => ({
    id: q.id,
    prompt: q.start,
    options: seededShuffle(q.options, q.id),
    answer: q.answer,
    hint: 'You’ve heard me say this a hundred times.',
    data: q,
  }))
}

const items = buildItems()

export default function FinishSentence({ onExit }: GameProps) {
  return (
    <QuizPlayer<SentenceQuestion>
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
