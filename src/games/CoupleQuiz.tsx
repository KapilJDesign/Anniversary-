import { QuizPlayer, type QuizItem } from '@/components/QuizPlayer'
import { results, whoQuestions } from '@/content/questions'
import type { WhoQuestion } from '@/content/types'
import type { GameProps } from './registry'

const GAME_ID = 'know-me'

function buildItems(): QuizItem<WhoQuestion>[] {
  return whoQuestions.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    options: ['Me', 'You'],
    answer: q.answer === 'me' ? 'Me' : 'You',
    data: q,
  }))
}

const items = buildItems()

export default function CoupleQuiz({ onExit }: GameProps) {
  return (
    <QuizPlayer<WhoQuestion>
      gameId={GAME_ID}
      items={items}
      tiers={results[GAME_ID]}
      layout="duo"
      onExit={onExit}
      exitLabel="Back to our little world"
      renderMedia={() => <div className="h-4" />}
      renderReveal={(item, view) => (
        <div>
          <p className="font-display text-[2.2rem]">{item.answer === 'Me' ? 'Me.' : 'You.'}</p>
          <p className="mt-3 font-serif text-[1.25rem] leading-relaxed text-fg">{item.data.reveal}</p>
          {!view.solved && <p className="mt-3 text-sm text-fg-soft">You’ll get the next one.</p>}
        </div>
      )}
    />
  )
}
