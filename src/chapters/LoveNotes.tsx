import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/Button'
import { Envelope } from '@/components/Envelope'
import { Sheet } from '@/components/Sheet'
import { ChapterLayout } from '@/components/ChapterLayout'
import { Sparkle } from '@/components/Sparkle'
import { site } from '@/config/site'
import { notesIntro, openWhen, reasons } from '@/content/letters'
import { addToList, updateProgress, useProgress } from '@/hooks/useProgress'
import { goBack, navigate, useRoute } from '@/hooks/useRoute'
import { haptic } from '@/lib/haptics'

function ReasonDeck() {
  const seenCount = useProgress((p) => p.reasonsSeen)
  const [index, setIndex] = useState(() => Math.min(seenCount, reasons.length))
  const [flipped, setFlipped] = useState(false)
  const finished = index >= reasons.length

  const turn = () => {
    haptic()
    setFlipped(true)
    updateProgress((p) => ({ ...p, reasonsSeen: Math.max(p.reasonsSeen, index + 1) }))
  }

  const next = () => {
    setFlipped(false)
    setIndex((i) => i + 1)
  }

  return (
    <section aria-labelledby="reasons-title" className="mt-14">
      <h2 id="reasons-title" className="font-display text-[2.2rem]">
        Reasons I love you
      </h2>
      <p className="mt-3 max-w-[28ch] font-serif text-[1.2rem] italic leading-snug text-fg-soft">
        {reasons.length} of them, so far. Turn each card over.
      </p>

      <div className="relative mx-auto mt-8 h-[20rem] w-full max-w-[22rem] [perspective:1400px]">
        <AnimatePresence mode="wait" initial={false}>
          {finished ? (
            <motion.div
              key="end"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute inset-0 grid place-items-center rounded-sm bg-blush px-8 text-center text-ink shadow-polaroid"
            >
              <p className="font-serif text-[1.6rem] italic leading-snug">
                That’s {reasons.length}. There are more than I could ever write down.
              </p>
            </motion.div>
          ) : (
            <motion.button
              key={index}
              type="button"
              onClick={flipped ? next : turn}
              aria-label={flipped ? 'Next reason' : `Turn over reason ${index + 1} of ${reasons.length}`}
              className="absolute inset-0 block text-center"
              initial={{ opacity: 0, x: 60, rotate: 3 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              exit={{ opacity: 0, x: -60, rotate: -3 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.span
                className="absolute inset-0 block [transform-style:preserve-3d]"
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                <span
                  className="absolute inset-0 flex flex-col items-center justify-center rounded-sm bg-sheet text-ink shadow-polaroid [backface-visibility:hidden]"
                  style={{ WebkitBackfaceVisibility: 'hidden' }}
                >
                  <Sparkle className="size-6 text-rose" />
                  <span className="mt-3 font-display text-[5.5rem] italic leading-none text-burgundy">{index + 1}</span>
                  <span className="mt-4 text-[0.9375rem] text-ink-soft">Tap to turn over</span>
                </span>
                <span
                  className="absolute inset-0 flex items-center justify-center rounded-sm bg-blush px-7 text-ink shadow-polaroid [backface-visibility:hidden] [transform:rotateY(180deg)]"
                  style={{ WebkitBackfaceVisibility: 'hidden' }}
                >
                  <span className="font-serif text-[1.65rem] font-normal italic leading-[1.3]">{reasons[index]}</span>
                </span>
              </motion.span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4" aria-live="polite">
        <p className="text-[0.9375rem] text-fg-soft">
          {finished ? 'All turned over' : `${index + 1} of ${reasons.length}`}
        </p>
        {flipped && !finished && (
          <Button variant="secondary" iconEnd={<ArrowRight className="size-5" aria-hidden="true" />} onClick={next}>
            {index + 1 >= reasons.length ? 'Last one done' : 'Next reason'}
          </Button>
        )}
      </div>
    </section>
  )
}

function OpenWhen() {
  const { segments } = useRoute()
  const opened = useProgress((p) => p.openedLetters)
  const tilts = [-1.4, 1.1, -0.8, 1.5, -1.1]
  const openId = segments[1]
  const current = openWhen.find((l) => l.id === openId)
  // Keep showing the letter while the sheet slides closed.
  const [last, setLast] = useState(current)
  if (current && last !== current) setLast(current)
  const letter = current ?? last

  return (
    <section aria-labelledby="open-when-title" className="mt-20">
      <h2 id="open-when-title" className="font-display text-[2.2rem]">
        Open when…
      </h2>
      <p className="mt-3 max-w-[28ch] font-serif text-[1.2rem] italic leading-snug text-fg-soft">
        Little letters for the days you might need one.
      </p>

      <ul className="mt-8 space-y-8">
        {openWhen.map((l, i) => (
          <li key={l.id}>
            <Envelope
              label={`open when ${l.short ?? l.when}`}
              opened={opened.includes(l.id)}
              tilt={tilts[i % tilts.length]}
              onOpen={() => {
                updateProgress((p) => ({ ...p, openedLetters: addToList(p.openedLetters, l.id) }))
                navigate(`notes/${l.id}`)
              }}
            />
          </li>
        ))}
      </ul>

      <Sheet open={!!current} onClose={() => goBack('notes')} label={letter ? `Open when ${letter.when}` : 'Letter'} mood="paper">
        {letter && (
          <div className="px-7 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-3">
            <p className="font-hand text-[2.3rem] leading-none text-burgundy">open when {letter.when}</p>
            <div className="mt-6 space-y-5 font-serif text-[1.3rem] leading-[1.7] text-fg">
              {letter.body
                .split(/\n\s*\n/)
                .map((paragraph) => paragraph.trim())
                .filter(Boolean)
                .map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
            </div>
            <p className="mt-6 font-hand text-[2.2rem] leading-none text-burgundy">{site.from}</p>
            <Button full className="mt-8" onClick={() => goBack('notes')}>
              Close the letter
            </Button>
          </div>
        )}
      </Sheet>
    </section>
  )
}

/** Chapter 7 — the quiet one: reasons, and letters to open when she needs them. */
export default function LoveNotes() {
  return (
    <ChapterLayout chapterId="notes" title="Things I don’t say enough" deck="A slower chapter. Read it when you’re ready.">
      <p className="font-serif text-[1.25rem] leading-[1.65] text-fg">{notesIntro}</p>
      <ReasonDeck />
      <OpenWhen />
    </ChapterLayout>
  )
}
