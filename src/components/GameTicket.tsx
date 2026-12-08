import { Check } from 'lucide-react'
import { isRequired, type GameDef } from '@/games/registry'
import { isGameCompleted, useProgress } from '@/hooks/useProgress'
import { navigate } from '@/hooks/useRoute'
import { cn } from '@/lib/cn'

const tints = ['bg-sheet', 'bg-blush', 'bg-paper-2']

/** One game, drawn as a ticket stub. The stub gets a hand-inked stamp once she has finished it. */
export function GameTicket({ game, index }: { game: GameDef; index: number }) {
  const record = useProgress((p) => p.games[game.id])
  const done = useProgress((p) => isGameCompleted(p, game.id))
  const played = record ? Object.keys(record.answers).length : 0
  const started = !done && (played > 0 || (record?.checks ?? 0) > 0)
  const Icon = game.icon
  const status = done ? 'Played' : started ? 'In progress' : 'Not played yet'

  return (
    <button
      type="button"
      onClick={() => navigate(`${game.chapter}/${game.id}`)}
      className="block w-full text-start transition-transform duration-200 [filter:drop-shadow(0_10px_10px_rgb(45_22_32/0.16))] active:scale-[0.985]"
      aria-label={`${game.title}. ${status}.${isRequired(game.id) ? '' : ' Bonus game.'}`}
    >
      <span className={cn('ticket relative flex min-h-[7.5rem] text-ink', tints[index % tints.length])}>
        <span className="flex min-w-0 flex-1 flex-col justify-center py-4 ps-5 pe-3">
          <span className="font-serif text-[1.45rem] font-normal leading-[1.1]">{game.title}</span>
          <span className="mt-1.5 text-[0.9375rem] leading-snug text-ink-soft">{game.blurb}</span>
          {!isRequired(game.id) && (
            <span className="mt-2 text-[0.8125rem] font-medium text-rose-deep">Bonus, just for fun</span>
          )}
        </span>

        <span className="relative flex w-[5.25rem] shrink-0 flex-col items-center justify-center gap-1.5 border-s-2 border-dashed border-ink/25 text-burgundy">
          {done ? (
            <span className="grid -rotate-12 place-items-center rounded-full border-2 border-burgundy px-2 py-2.5 text-center">
              <Check className="size-6" aria-hidden="true" />
              <span className="font-hand text-[1.25rem] leading-none">played</span>
            </span>
          ) : (
            <>
              <Icon className="size-8" strokeWidth={1.5} aria-hidden="true" />
              <span className="text-[0.75rem] font-medium text-ink-soft">
                {started ? (played > 0 ? `${played} of ${game.total}` : 'In progress') : `${game.total} rounds`}
              </span>
            </>
          )}
        </span>
      </span>
    </button>
  )
}
