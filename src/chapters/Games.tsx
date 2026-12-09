import { ArrowRight, Lock } from 'lucide-react'
import { Button } from '@/components/Button'
import { ChapterLayout } from '@/components/ChapterLayout'
import { GameTicket } from '@/components/GameTicket'
import { Sparkle } from '@/components/Sparkle'
import { site } from '@/config/site'
import { games } from '@/games/registry'
import { isFinaleUnlocked, requiredDoneCount, useProgress } from '@/hooks/useProgress'
import { navigate } from '@/hooks/useRoute'

/** Chapter 4 — the game hub. Ticket stubs for each game, and a gentle count towards the finale. */
export default function Games() {
  const hub = games.filter((g) => g.chapter === 'games')
  const done = useProgress(requiredDoneCount)
  const finaleOpen = useProgress(isFinaleUnlocked)
  const total = site.finaleRequires.length
  const more = games.some((g) => g.chapter !== 'games')

  return (
    <ChapterLayout
      chapterId="games"
      title="How well do you remember us?"
      deck="A few little games, built from real days. No pressure."
    >
      <div className="mb-8 flex items-center gap-3 rounded-2xl border border-line px-4 py-3">
        {finaleOpen ? (
          <Sparkle className="size-6 shrink-0 text-burgundy" />
        ) : (
          <Lock className="size-5 shrink-0 text-fg-soft" aria-hidden="true" />
        )}
        <p className="text-[0.9375rem] leading-snug text-fg" aria-live="polite">
          {finaleOpen
            ? 'Every game is done. The last chapter is open.'
            : `Finish ${total} games to open the last chapter. ${done} done so far.`}
        </p>
      </div>

      <ul className="space-y-5">
        {hub.map((game, i) => (
          <li key={game.id}>
            <GameTicket game={game} index={i} />
          </li>
        ))}
      </ul>

      {more && (
        <p className="mt-8 font-serif text-[1.15rem] italic leading-snug text-fg-soft">
          There are more games waiting in the next chapter, too.
        </p>
      )}

      {finaleOpen && (
        <Button
          className="mt-6"
          full
          variant="secondary"
          iconEnd={<ArrowRight className="size-5" aria-hidden="true" />}
          onClick={() => navigate('finale')}
        >
          Go to the last chapter
        </Button>
      )}
    </ChapterLayout>
  )
}
