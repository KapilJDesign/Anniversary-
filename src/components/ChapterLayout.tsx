import { useEffect, type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { chapterIndex, chapters } from '@/config/chapters'
import { markChapterReached } from '@/hooks/useProgress'
import { navigate } from '@/hooks/useRoute'
import { Button } from './Button'

interface ChapterLayoutProps {
  chapterId: string
  title: string
  /** One italic line under the title. */
  deck?: string
  /** Hide the "Continue" button (used by the last chapter). */
  hideNext?: boolean
  children: ReactNode
}

/** Shared frame for the paper chapters: title block, content column, and a Continue button. */
export function ChapterLayout({ chapterId, title, deck, hideNext, children }: ChapterLayoutProps) {
  const index = chapterIndex(chapterId)
  const next = chapters[index + 1]

  useEffect(() => {
    markChapterReached(index)
  }, [index])

  return (
    <main className="relative z-10 mx-auto w-full max-w-[34rem] px-5 pb-[calc(env(safe-area-inset-bottom)+3.5rem)] pt-[calc(env(safe-area-inset-top)+5.5rem)]">
      <header className="mb-9">
        <h1 className="font-display text-balance text-[clamp(2.5rem,11.5vw,3.5rem)] text-fg">{title}</h1>
        {deck && (
          <p className="mt-4 max-w-[26ch] font-serif text-[1.3rem] italic leading-snug text-fg-soft">{deck}</p>
        )}
      </header>

      {children}

      {next && !hideNext && (
        <footer className="mt-16 border-t border-line pt-8">
          <p className="text-[0.9375rem] text-fg-soft">Up next</p>
          <p className="mb-5 mt-1 font-serif text-[1.5rem] italic leading-tight text-fg">{next.title}</p>
          <Button
            full
            iconEnd={<ArrowRight className="size-5" aria-hidden="true" />}
            onClick={() => navigate(next.id)}
          >
            Continue
          </Button>
        </footer>
      )}
    </main>
  )
}
