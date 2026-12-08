import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Button } from './Button'
import { Photo } from './Photo'
import { Sheet } from './Sheet'
import type { Memory } from '@/content/types'
import { addToList, updateProgress, useProgress } from '@/hooks/useProgress'
import { formatDate } from '@/lib/format'

interface MemoryRevealProps {
  memories: Memory[]
  openId: string | undefined
  onClose: () => void
  onNavigate: (id: string) => void
}

/**
 * Full-screen viewer for one memory. She sees the photo and the handwritten line first,
 * and only taps to see my story once she's had a go at remembering.
 */
export function MemoryReveal({ memories, openId, onClose, onNavigate }: MemoryRevealProps) {
  const index = memories.findIndex((m) => m.id === openId)
  const memory = index >= 0 ? memories[index] : undefined
  // Keep showing the last memory while the viewer slides closed.
  const [last, setLast] = useState<{ memory: Memory; index: number } | null>(null)
  if (memory && last?.memory !== memory) setLast({ memory, index })
  const shown = memory ?? last?.memory
  const shownIndex = memory ? index : (last?.index ?? 0)

  const seen = useProgress((p) => p.seenMemories)
  const alreadySeen = !!shown && seen.includes(shown.id)
  const [revealedId, setRevealedId] = useState<string | null>(null)
  const revealed = !!shown && (alreadySeen || revealedId === shown.id)

  const go = (delta: -1 | 1) => {
    const next = memories[shownIndex + delta]
    if (next) onNavigate(next.id)
  }

  const reveal = () => {
    if (!shown) return
    setRevealedId(shown.id)
    updateProgress((p) => ({ ...p, seenMemories: addToList(p.seenMemories, shown.id) }))
  }

  return (
    <Sheet open={!!memory} onClose={onClose} label={shown ? `Memory: ${shown.caption}` : 'Memory'} variant="full" mood="night">
      {shown && (
        <div className="relative mx-auto flex min-h-dvh max-w-[34rem] flex-col pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
          <div className="flex h-14 items-center justify-between px-3 pt-[env(safe-area-inset-top)]">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close photo"
              className="grid size-11 place-items-center rounded-full text-fg transition-colors hover:bg-fg/10"
            >
              <X className="size-6" aria-hidden="true" />
            </button>
            <p className="text-[0.9375rem] text-fg-soft" aria-live="polite">
              {shownIndex + 1} of {memories.length}
            </p>
            <div className="flex">
              <button
                type="button"
                onClick={() => go(-1)}
                disabled={shownIndex === 0}
                aria-label="Previous photo"
                className="grid size-11 place-items-center rounded-full text-fg transition-opacity hover:bg-fg/10 disabled:opacity-30"
              >
                <ChevronLeft className="size-6" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                disabled={shownIndex >= memories.length - 1}
                aria-label="Next photo"
                className="grid size-11 place-items-center rounded-full text-fg transition-opacity hover:bg-fg/10 disabled:opacity-30"
              >
                <ChevronRight className="size-6" aria-hidden="true" />
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={shown.id}
              className="flex flex-1 flex-col"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.35}
              onDragEnd={(_, info) => {
                if (info.offset.x < -70 || info.velocity.x < -500) go(1)
                else if (info.offset.x > 70 || info.velocity.x > 500) go(-1)
              }}
            >
              <Photo
                src={shown.photo}
                alt={revealed ? shown.title : shown.caption}
                fit="contain"
                backdrop
                focus={shown.focus}
                eager
                className="h-[54dvh] w-full"
              />

              <div className="px-6 pt-6">
                <p className="-rotate-1 font-hand text-[2.1rem] leading-[0.95] text-fg">{shown.caption}</p>

                {revealed ? (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                    <h2 className="mt-4 font-display text-[2.3rem]">{shown.title}</h2>
                    <p className="mt-2 text-[0.9375rem] text-fg-soft">
                      {[shown.date ? formatDate(shown.date) : null, shown.location].filter(Boolean).join(', ')}
                    </p>
                    <p className="mt-4 font-serif text-[1.2rem] leading-[1.65] text-fg">{shown.story}</p>
                  </motion.div>
                ) : (
                  <div className="mt-5">
                    <p className="font-serif text-[1.45rem] italic leading-snug text-fg">Do you remember this one?</p>
                    <Button className="mt-5" full onClick={reveal}>
                      Here’s what I remember
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </Sheet>
  )
}
