import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { ChapterLayout } from '@/components/ChapterLayout'
import { Photo } from '@/components/Photo'
import { Sparkle } from '@/components/Sparkle'
import { timeline } from '@/content/timeline'
import type { TimelineEvent } from '@/content/types'
import { cn } from '@/lib/cn'
import { formatDate, sortByDate, yearOf } from '@/lib/format'

interface ItemProps {
  event: TimelineEvent
  firstOfYear: boolean
  onActive: (year: number) => void
}

function TimelineItem({ event, firstOfYear, onActive }: ItemProps) {
  const ref = useRef<HTMLElement>(null)
  const year = yearOf(event.date)
  const current = useInView(ref, { margin: '-42% 0px -42% 0px' })
  const seen = useInView(ref, { once: true, margin: '0px 0px -12% 0px' })

  useEffect(() => {
    if (current) onActive(year)
  }, [current, year, onActive])

  return (
    <article
      ref={ref}
      data-year-start={firstOfYear ? year : undefined}
      className="relative scroll-mt-36 ps-11 pb-16 last:pb-2"
    >
      <Sparkle
        className={cn(
          'absolute start-0 top-1 size-6 transition-[color,transform] duration-700',
          seen ? 'scale-100 text-burgundy' : 'scale-75 text-fg/25',
        )}
      />
      <time dateTime={event.date} className="block font-serif text-[2rem] italic leading-none text-burgundy">
        {formatDate(event.date)}
      </time>
      <h2 className="mt-3 text-[1.1875rem] font-semibold leading-snug text-fg">{event.title}</h2>
      {event.location && <p className="mt-1 text-[0.9375rem] text-fg-soft">{event.location}</p>}

      {event.photo && (
        <div className="relative -me-5 mt-5">
          <Photo src={event.photo} alt={event.caption ?? event.title} className="aspect-[4/5] w-full rounded-s-[1.75rem]" />
          {event.caption && (
            <span className="absolute -bottom-5 start-4 max-w-[calc(100%-2.5rem)] -rotate-2 bg-sheet px-3 py-1.5 font-hand text-[1.6rem] leading-none text-ink shadow-polaroid">
              {event.caption}
            </span>
          )}
        </div>
      )}

      <p className={cn('font-serif text-[1.175rem] leading-[1.65] text-fg', event.photo ? 'mt-10' : 'mt-4')}>
        {event.story}
      </p>
    </article>
  )
}

/** Chapter 2 — the relationship, oldest first, with a thread that draws itself as she scrolls. */
export default function Timeline() {
  const events = useMemo(() => sortByDate(timeline), [])
  const years = useMemo(() => [...new Set(events.map((e) => yearOf(e.date)))], [events])
  const [activeYear, setActiveYear] = useState(years[0])
  const list = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  const { scrollYProgress } = useScroll({ target: list, offset: ['start 65%', 'end 65%'] })
  const thread = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })

  const jumpTo = (year: number) => {
    document
      .querySelector(`[data-year-start="${year}"]`)
      ?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <ChapterLayout
      chapterId="story"
      title="Once upon a time"
      deck="Where it started, and the small moments that kept it going."
    >
      {years.length > 1 && (
        <nav
          aria-label="Jump to a year"
          className="scrollbar-none sticky top-[calc(env(safe-area-inset-top)+3.5rem)] z-30 -mx-5 mb-8 flex gap-2 overflow-x-auto bg-surface/90 px-5 py-2.5 backdrop-blur-md"
        >
          {years.map((year) => (
            <button
              key={year}
              type="button"
              onClick={() => jumpTo(year)}
              aria-current={year === activeYear ? 'true' : undefined}
              className={cn(
                'min-h-11 shrink-0 rounded-full px-4 font-serif text-[1.05rem] italic transition-colors',
                year === activeYear ? 'bg-burgundy text-paper' : 'text-fg-soft hover:bg-fg/5',
              )}
            >
              {year}
            </button>
          ))}
        </nav>
      )}

      <div ref={list} className="relative">
        <span aria-hidden="true" className="absolute start-[0.6875rem] top-3 bottom-3 w-px bg-line" />
        <motion.span
          aria-hidden="true"
          className="absolute start-[0.6875rem] top-3 bottom-3 w-px origin-top bg-burgundy"
          style={{ scaleY: reduced ? 1 : thread }}
        />
        {events.map((event, i) => (
          <TimelineItem
            key={event.id}
            event={event}
            firstOfYear={i === 0 || yearOf(events[i - 1].date) !== yearOf(event.date)}
            onActive={setActiveYear}
          />
        ))}
      </div>
    </ChapterLayout>
  )
}
