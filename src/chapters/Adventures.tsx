import { useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Clapperboard, Heart, MapPin, Repeat, Sparkles, UtensilsCrossed, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/Button'
import { ChapterLayout } from '@/components/ChapterLayout'
import { Photo } from '@/components/Photo'
import { PinMap, type MapPin as Pin } from '@/components/PinMap'
import { Postmark } from '@/components/Postmark'
import { bucketList } from '@/content/world'
import { trips } from '@/content/trips'
import type { BucketKind, Trip } from '@/content/types'
import { toggleInList, updateProgress, useProgress } from '@/hooks/useProgress'
import { cn } from '@/lib/cn'
import { formatMonthYear } from '@/lib/format'
import { haptic } from '@/lib/haptics'
import { shareText, type ShareResult } from '@/lib/share'

const kindIcon: Record<BucketKind, LucideIcon> = {
  place: MapPin,
  food: UtensilsCrossed,
  film: Clapperboard,
  experience: Sparkles,
  habit: Repeat,
}

const pins: Pin[] = trips.map((t) => ({ id: t.id, lat: t.place.lat, lng: t.place.lng, label: t.place.name }))

function Postcard({ trip }: { trip: Trip }) {
  return (
    <article className="w-[84%] shrink-0 snap-center bg-sheet p-3 text-ink shadow-polaroid">
      <Photo src={trip.photo} alt={`${trip.place.name}, ${formatMonthYear(trip.when)}`} className="aspect-[3/2] w-full" />
      <div className="relative px-1.5 pb-3 pt-5">
        <Postmark
          place={trip.place.name}
          date={formatMonthYear(trip.when)}
          className="absolute -top-[3.9rem] end-0 -rotate-12 opacity-80"
        />
        <h3 className="max-w-[12ch] font-display text-[1.9rem] leading-[1] text-burgundy">{trip.title}</h3>
        <p className="mt-2 text-[0.875rem] text-ink-soft">{trip.place.region}</p>
        <p className="mt-3 font-serif text-[1.075rem] leading-[1.6]">{trip.story}</p>
        {trip.highlights && trip.highlights.length > 0 && (
          <dl className="mt-4 space-y-2 border-t border-dashed border-ink/25 pt-3">
            {trip.highlights.map((h) => (
              <div key={h.label}>
                <dt className="text-[0.8125rem] font-semibold text-rose-deep">{h.label}</dt>
                <dd className="font-hand text-[1.5rem] leading-[1] text-ink">{h.text}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </article>
  )
}

function Bucket() {
  const picks = useProgress((p) => p.bucketPicks)
  const [shared, setShared] = useState<ShareResult | null>(null)
  const picked = bucketList.filter((b) => picks.includes(b.id))

  const send = async () => {
    const text = `Our list. I want to do these first:\n${picked.map((p) => `• ${p.title}`).join('\n')}`
    setShared(await shareText('Our list', text))
  }

  return (
    <section aria-labelledby="bucket-title" className="mt-16">
      <h2 id="bucket-title" className="font-display text-[2.2rem] text-fg">
        Still on our list
      </h2>
      <p className="mt-3 max-w-[30ch] font-serif text-[1.2rem] italic leading-snug text-fg-soft">
        Tap the heart on the ones you want to do first.
      </p>

      <ul className="mt-6 divide-y divide-line border-y border-line">
        {bucketList.map((item) => {
          const on = picks.includes(item.id)
          const Icon = kindIcon[item.kind]
          return (
            <li key={item.id} className="flex items-center gap-3 py-3">
              <Icon className="size-5 shrink-0 text-fg-soft" strokeWidth={1.6} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-[1.0625rem] font-medium leading-snug text-fg">{item.title}</p>
                {item.note && <p className="text-[0.875rem] leading-snug text-fg-soft">{item.note}</p>}
              </div>
              <button
                type="button"
                aria-pressed={on}
                aria-label={`Do “${item.title}” first`}
                onClick={() => {
                  haptic()
                  setShared(null)
                  updateProgress((p) => ({ ...p, bucketPicks: toggleInList(p.bucketPicks, item.id) }))
                }}
                className="grid size-12 shrink-0 place-items-center rounded-full transition-colors hover:bg-fg/5"
              >
                <motion.span key={String(on)} initial={{ scale: on ? 0.6 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 8, stiffness: 300 }}>
                  <Heart
                    className={cn('size-6 transition-colors', on ? 'fill-burgundy text-burgundy' : 'text-fg-soft')}
                    aria-hidden="true"
                  />
                </motion.span>
              </button>
            </li>
          )
        })}
      </ul>

      <div className="mt-6" aria-live="polite">
        {picked.length > 0 && (
          <>
            <p className="mb-3 text-[0.9375rem] text-fg-soft">
              {picked.length === 1 ? '1 pick so far.' : `${picked.length} picks so far.`}
            </p>
            <Button full variant="secondary" onClick={send}>
              Send me my picks
            </Button>
          </>
        )}
        {shared === 'copied' && <p className="mt-3 text-[0.9375rem] text-fg">Copied. Paste it into a message to me.</p>}
        {shared === 'failed' && <p className="mt-3 text-[0.9375rem] text-fg-soft">Couldn’t share. Screenshot the list instead.</p>}
      </div>
    </section>
  )
}

/** Chapter 6 — the places you have been, on a map, as postcards. Then the places still to go. */
export default function Adventures() {
  const [activeId, setActiveId] = useState<string | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const programmatic = useRef(false)
  const ids = useMemo(() => trips.map((t) => t.id), [])

  const onScroll = () => {
    const el = scroller.current
    if (programmatic.current || !el) return
    const center = el.scrollLeft + el.clientWidth / 2
    let nearest = 0
    let distance = Infinity
    Array.from(el.children).forEach((child, i) => {
      const card = child as HTMLElement
      const gap = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center)
      if (gap < distance) {
        distance = gap
        nearest = i
      }
    })
    setActiveId((current) => (current === ids[nearest] ? current : ids[nearest]))
  }

  const select = (id: string) => {
    const el = scroller.current
    const card = el?.children[ids.indexOf(id)] as HTMLElement | undefined
    setActiveId(id)
    if (!el || !card) return
    programmatic.current = true
    el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior: 'smooth' })
    window.setTimeout(() => {
      programmatic.current = false
    }, 900)
  }

  return (
    <ChapterLayout
      chapterId="adventures"
      title="The adventures we’ve had"
      deck="Every place we’ve been, and a few we still owe ourselves."
    >
      <div className="relative -mx-5 overflow-hidden">
        <PinMap pins={pins} activeId={activeId} follow onSelect={select} aspect={5 / 4} />
        {activeId && (
          <button
            type="button"
            onClick={() => setActiveId(null)}
            className="absolute end-3 top-3 min-h-11 rounded-full bg-sheet/90 px-4 text-[0.875rem] font-medium text-ink shadow-polaroid backdrop-blur"
          >
            See all
          </button>
        )}
      </div>

      <div
        ref={scroller}
        onScroll={onScroll}
        className="scrollbar-none relative -mx-5 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 pt-12"
        aria-label="Trips, swipe sideways"
        role="region"
        tabIndex={0}
      >
        {trips.map((trip) => (
          <Postcard key={trip.id} trip={trip} />
        ))}
      </div>
      <p className="mt-1 text-center text-[0.875rem] text-fg-soft">Swipe for the next place</p>

      <Bucket />
    </ChapterLayout>
  )
}
