import { AnimatePresence, motion } from 'motion/react'
import { ChapterLayout } from '@/components/ChapterLayout'
import { GameTicket } from '@/components/GameTicket'
import { comfortQuestions } from '@/content/questions'
import { insideJokes } from '@/content/world'
import { games } from '@/games/registry'
import { addToList, updateProgress, isGameCompleted, useProgress } from '@/hooks/useProgress'
import { cn } from '@/lib/cn'

function Notebook() {
  const done = useProgress((p) => isGameCompleted(p, 'comfort-of-us'))

  return (
    <section aria-labelledby="notebook-title" className="mt-14">
      <h2 id="notebook-title" className="font-display text-[2.2rem] text-fg">
        Our little list
      </h2>
      <p className="mt-3 max-w-[30ch] font-serif text-[1.2rem] italic leading-snug text-fg-soft">
        {done ? 'Everything we’d pick, every time.' : 'Finish The Comfort of Us and I’ll fill this page in.'}
      </p>

      <div
        className={cn(
          'notebook mt-6 -rotate-[0.6deg] rounded-sm px-6 py-[1.2rem] ps-[4.2rem] shadow-polaroid transition-opacity duration-700',
          !done && 'opacity-60',
        )}
      >
        <ul>
          {comfortQuestions.map((q) => (
            <li key={q.id} className="font-hand text-[1.7rem] leading-[2.4rem]">
              <span className="block text-ink-soft">{q.label ?? q.prompt}</span>
              <span className={cn('block text-burgundy', !done && 'select-none blur-[5px]')} aria-hidden={!done}>
                {done ? q.answer : 'Finish the quiz to see'}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function InsideJokes() {
  const seen = useProgress((p) => p.seenJokes)
  const tilts = [-1.2, 0.9, -0.6, 1.3, -1, 0.7]

  return (
    <section aria-labelledby="jokes-title" className="mt-14">
      <h2 id="jokes-title" className="font-display text-[2.2rem] text-fg">
        Inside jokes
      </h2>
      <p className="mt-3 max-w-[30ch] font-serif text-[1.2rem] italic leading-snug text-fg-soft">
        Nobody else would understand a word of these.
      </p>

      <ul className="mt-6 space-y-4">
        {insideJokes.map((joke, i) => {
          const open = seen.includes(joke.id)
          return (
            <li key={joke.id}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => updateProgress((p) => ({ ...p, seenJokes: addToList(p.seenJokes, joke.id) }))}
                className={cn(
                  'block w-full px-5 py-4 text-start shadow-polaroid transition-transform active:scale-[0.99]',
                  i % 2 === 0 ? 'bg-sheet' : 'bg-blush',
                )}
                style={{ transform: `rotate(${tilts[i % tilts.length]}deg)` }}
              >
                <span className="block font-hand text-[2rem] leading-[0.95] text-burgundy">{joke.phrase}</span>
                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.span
                      key="story"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="block overflow-hidden"
                    >
                      <span className="mt-3 block font-serif text-[1.1rem] leading-[1.6] text-ink">{joke.story}</span>
                    </motion.span>
                  ) : (
                    <span key="hint" className="mt-1 block text-[0.875rem] text-ink-soft">
                      Tap for the story
                    </span>
                  )}
                </AnimatePresence>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Chapter 5 — the small things only you two know. */
export default function ComfortZone() {
  const world = games.filter((g) => g.chapter === 'world')

  return (
    <ChapterLayout
      chapterId="world"
      title="Our little world"
      deck="The movies, the takeaway, and the jokes nobody else would get."
    >
      <ul className="space-y-5">
        {world.map((game, i) => (
          <li key={game.id}>
            <GameTicket game={game} index={i} />
          </li>
        ))}
      </ul>

      <Notebook />
      <InsideJokes />
    </ChapterLayout>
  )
}
