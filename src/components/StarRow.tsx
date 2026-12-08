import { cn } from '@/lib/cn'
import { Sparkle } from './Sparkle'

/** gold = got it first try · rose = got it with a hint · dim = we revealed it · todo/current = still to come */
export type StarState = 'todo' | 'current' | 'gold' | 'rose' | 'dim'

const tone: Record<StarState, string> = {
  todo: 'text-fg/50',
  current: 'text-lit animate-breathe',
  gold: 'text-lit',
  rose: 'text-rose',
  dim: 'text-fg/35',
}

const words: Record<StarState, string> = {
  todo: 'not played yet',
  current: 'current question',
  gold: 'right first time',
  rose: 'right with a hint',
  dim: 'revealed',
}

/** Game progress as a little constellation: one star per question. */
export function StarRow({ states, size = 'md', className }: { states: StarState[]; size?: 'md' | 'lg'; className?: string }) {
  return (
    <ul
      className={cn('flex items-center justify-center', size === 'lg' ? 'gap-3' : 'gap-2', className)}
      aria-label={`Question ${states.findIndex((s) => s === 'current') + 1 || states.length} of ${states.length}`}
    >
      {states.map((state, i) => (
        <li key={i} className="grid place-items-center">
          <Sparkle className={cn(size === 'lg' ? 'size-8' : 'size-5', 'transition-colors duration-500', tone[state])} />
          <span className="sr-only">{words[state]}</span>
        </li>
      ))}
    </ul>
  )
}
