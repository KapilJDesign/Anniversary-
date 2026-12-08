import type { ReactNode } from 'react'
import { ArrowRight, Lock, RotateCcw } from 'lucide-react'
import { site } from '@/config/site'
import { isFinaleUnlocked, useProgress } from '@/hooks/useProgress'
import { navigate } from '@/hooks/useRoute'
import { Burst } from './Burst'
import { Button } from './Button'
import { StarRow, type StarState } from './StarRow'

interface ResultScreenProps {
  gameId: string
  title: string
  body: string
  states: StarState[]
  onBack: () => void
  onReplay: () => void
  backLabel?: string
  /** Extra content between the message and the buttons, e.g. a map. */
  children?: ReactNode
}

/** The end of a game: a lit constellation and a kind word. Never a score out of ten. */
export function ResultScreen({ gameId, title, body, states, onBack, onReplay, backLabel = 'Back', children }: ResultScreenProps) {
  const finaleOpen = useProgress(isFinaleUnlocked)
  const showFinale = finaleOpen && site.finaleRequires.some((id) => id === gameId)

  return (
    <section className="flex flex-1 flex-col px-5 pt-6">
      <div className="flex flex-1 flex-col justify-center pb-6">
        <div className="relative py-8">
          <Burst count={18} seed={11} />
          <StarRow states={states} size="lg" />
        </div>
        <h2 className="font-display text-balance text-center text-[clamp(2.2rem,9.5vw,2.9rem)]">{title}</h2>
        <p className="mx-auto mt-4 max-w-[30ch] text-balance text-center font-serif text-[1.3rem] leading-snug text-fg-soft">
          {body}
        </p>

        {children}
      </div>

      <div className="flex flex-col gap-3 pt-4">
        {showFinale && (
          <div className="mb-2 rounded-3xl bg-night p-5 text-cream" data-mood="night">
            <p className="font-serif text-[1.35rem] italic leading-snug">That’s every game. The last chapter is open.</p>
            <Button full className="mt-4" iconEnd={<ArrowRight className="size-5" aria-hidden="true" />} onClick={() => navigate('finale')}>
              Open the last chapter
            </Button>
          </div>
        )}
        {!showFinale && site.finaleRequires.some((id) => id === gameId) && (
          <p className="flex items-center justify-center gap-2 text-center text-sm text-fg-soft">
            <Lock className="size-4" aria-hidden="true" />
            Finish the rest of the games to open the last chapter.
          </p>
        )}
        <Button variant={showFinale ? 'secondary' : 'primary'} full onClick={onBack}>
          {backLabel}
        </Button>
        <Button variant="ghost" full icon={<RotateCcw className="size-4" aria-hidden="true" />} onClick={onReplay}>
          Play again
        </Button>
      </div>
    </section>
  )
}
