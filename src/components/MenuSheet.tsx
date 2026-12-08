import { useState } from 'react'
import { Check, Lock, X } from 'lucide-react'
import { chapters } from '@/config/chapters'
import { site } from '@/config/site'
import { goBack, navigate, useRoute } from '@/hooks/useRoute'
import { isFinaleUnlocked, requiredDoneCount, resetProgress, useProgress } from '@/hooks/useProgress'
import { cn } from '@/lib/cn'
import { Sheet } from './Sheet'
import { Sparkle } from './Sparkle'

/** The chapter list, drawn as a vertical constellation. Opens at "#/<chapter>/menu". */
export function MenuSheet({ chapterId }: { chapterId: string }) {
  const { segments } = useRoute()
  const open = segments[1] === 'menu'
  const reached = useProgress((p) => p.maxChapter)
  const unlockAll = useProgress((p) => p.unlockAll)
  const finaleOpen = useProgress(isFinaleUnlocked)
  const doneCount = useProgress(requiredDoneCount)
  const [confirming, setConfirming] = useState(false)
  const current = chapters.findIndex((c) => c.id === chapterId)

  const close = () => {
    setConfirming(false)
    goBack(chapterId)
  }

  const startOver = () => {
    if (!confirming) {
      setConfirming(true)
      return
    }
    resetProgress()
    setConfirming(false)
    navigate('welcome', { replace: true })
  }

  return (
    <Sheet open={open} onClose={close} label="Chapters" variant="full" mood="night">
      <div className="relative min-h-dvh">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="stars-far absolute inset-0" />
          <div className="stars-near absolute inset-0" />
        </div>

        <div className="relative mx-auto max-w-[34rem] px-6 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-[calc(env(safe-area-inset-top)+0.75rem)]">
          <div className="flex h-14 items-center justify-between">
            <p className="font-serif text-lg italic text-fg-soft">{site.title}</p>
            <button
              type="button"
              onClick={close}
              aria-label="Close chapters"
              className="grid size-11 place-items-center rounded-full text-fg transition-colors hover:bg-fg/10"
            >
              <X className="size-6" aria-hidden="true" />
            </button>
          </div>

          <ol className="mt-4">
            {chapters.map((chapter, i) => {
              const isFinale = chapter.id === 'finale'
              const locked = isFinale ? !finaleOpen : !unlockAll && i > reached + 1
              const isCurrent = i === current
              const visited = i <= reached
              const subtitle = locked
                ? isFinale
                  ? `Finish the games to open it · ${doneCount} of ${site.finaleRequires.length}`
                  : 'Not yet. Keep going.'
                : chapter.blurb

              return (
                <li key={chapter.id} className="relative">
                  {i < chapters.length - 1 && (
                    <span aria-hidden="true" className="absolute start-[0.6875rem] top-9 bottom-[-0.5rem] w-px bg-line" />
                  )}
                  <button
                    type="button"
                    disabled={locked}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={() => navigate(chapter.id, { replace: true })}
                    className={cn(
                      'relative flex w-full items-start gap-5 rounded-2xl py-2.5 text-start transition-opacity',
                      locked ? 'opacity-55' : 'hover:bg-fg/5',
                    )}
                  >
                    <span className="mt-1.5 grid size-6 shrink-0 place-items-center">
                      {locked ? (
                        <Lock className="size-4 text-fg-soft" aria-hidden="true" />
                      ) : isCurrent ? (
                        <span className="relative grid place-items-center">
                          <span className="absolute size-7 animate-breathe rounded-full bg-lit/25" />
                          <Sparkle className="relative size-5 text-lit" />
                        </span>
                      ) : visited ? (
                        <Sparkle className="size-4 text-lit/85" />
                      ) : (
                        <span className="size-2 rounded-full border border-fg-soft" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-serif text-[1.5rem] font-normal leading-[1.1] text-fg">
                        {chapter.title}
                      </span>
                      <span className="mt-1 block text-[0.9375rem] leading-snug text-fg-soft">{subtitle}</span>
                    </span>
                    {isCurrent && <span className="sr-only">(you are here)</span>}
                  </button>
                </li>
              )
            })}
          </ol>

          <div className="mt-8 border-t border-line pt-5">
            <p className="max-w-[28ch] text-sm leading-snug text-fg-soft">
              Your progress is saved on this phone, so you can come back whenever you like.
            </p>
            <button
              type="button"
              onClick={startOver}
              className="-ms-3 mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-fg-soft underline-offset-4 transition-colors hover:text-fg hover:underline"
            >
              {confirming && <Check className="size-4" aria-hidden="true" />}
              {confirming ? 'Tap again to erase everything' : 'Start over'}
            </button>
          </div>
        </div>
      </div>
    </Sheet>
  )
}
