import { QuizPlayer, type QuizItem } from '@/components/QuizPlayer'
import { ZoomPhoto } from '@/components/ZoomPhoto'
import { results } from '@/content/questions'
import { zoomQuestions } from '@/content/photoQuestions'
import type { PhotoQuestion } from '@/content/types'
import { seededShuffle } from '@/lib/random'
import type { GameProps } from './registry'

const GAME_ID = 'zoom'

function buildItems(): QuizItem<PhotoQuestion>[] {
  return zoomQuestions.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    options: seededShuffle(q.options, q.id),
    answer: q.answer,
    hint: q.hint ?? 'Look at the colours and the light.',
    data: q,
  }))
}

const items = buildItems()

export default function ZoomChallenge({ onExit }: GameProps) {
  return (
    <QuizPlayer<PhotoQuestion>
      gameId={GAME_ID}
      items={items}
      tiers={results[GAME_ID]}
      onExit={onExit}
      renderMedia={(item, view) => (
        <ZoomPhoto
          src={item.data.photo}
          alt={view.revealed ? item.data.answer : 'A tiny part of one of our photos'}
          focus={item.data.focus}
          zoom={item.data.zoom ?? 4}
          revealed={view.revealed}
          className="aspect-square w-full"
        />
      )}
      renderReveal={(item) => <p className="font-serif text-[1.25rem] leading-relaxed text-fg">{item.data.reveal}</p>}
    />
  )
}
