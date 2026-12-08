import { useMemo, useState } from 'react'
import { ChapterLayout } from '@/components/ChapterLayout'
import { MemoryReveal } from '@/components/MemoryReveal'
import { Polaroid } from '@/components/Polaroid'
import { Sparkle } from '@/components/Sparkle'
import { memories } from '@/content/memories'
import { goBack, navigate, useRoute } from '@/hooks/useRoute'
import { useProgress } from '@/hooks/useProgress'
import { cn } from '@/lib/cn'

const filters = [
  { id: 'all', label: 'All' },
  { id: 'us', label: 'Us' },
  { id: 'her', label: 'You' },
  { id: 'him', label: 'Me' },
  { id: 'travel', label: 'Places' },
] as const

type FilterId = (typeof filters)[number]['id']

const tilts = [-2.2, 1.6, -1, 2.3, -1.7, 1.1, -2.6, 1.9]

const matches = (memory: (typeof memories)[number], filter: FilterId): boolean => {
  if (filter === 'all') return true
  if (filter === 'travel') return memory.kind === 'travel'
  return memory.who === filter
}

/** Only offer filters that actually narrow the wall (a filter that matches everything is just "All"). */
const availableFilters = filters.filter((f) => {
  if (f.id === 'all') return true
  const count = memories.filter((m) => matches(m, f.id)).length
  return count > 0 && count < memories.length
})

/** Chapter 3 — the photo wall. Tap a print to open it. */
export default function Memories() {
  const { segments } = useRoute()
  const [filter, setFilter] = useState<FilterId>('all')
  const seen = useProgress((p) => p.seenMemories)

  const filtered = useMemo(() => memories.filter((m) => matches(m, filter)), [filter])

  const openId = segments[1]
  const viewerList = filtered.some((m) => m.id === openId) ? filtered : memories

  const columns = [
    filtered.filter((_, i) => i % 2 === 0),
    filtered.filter((_, i) => i % 2 === 1),
  ]

  const seenCount = memories.filter((m) => seen.includes(m.id)).length

  return (
    <ChapterLayout
      chapterId="memories"
      title="Remember this?"
      deck="Tap a photo. See if you remember before I tell you."
    >
      <p className="mb-4 text-[0.9375rem] text-fg-soft" aria-live="polite">
        {seenCount === 0 ? `${memories.length} memories to open` : `${seenCount} of ${memories.length} opened`}
      </p>

      {availableFilters.length > 1 && (
        <div role="group" aria-label="Filter photos" className="scrollbar-none -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 py-1">
          {availableFilters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                'min-h-11 shrink-0 rounded-full border px-5 text-[0.9375rem] font-medium transition-colors',
                filter === f.id ? 'border-burgundy bg-burgundy text-paper' : 'border-line text-fg hover:bg-fg/5',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="py-10 text-center font-serif text-[1.2rem] italic text-fg-soft">Nothing here yet.</p>
      ) : (
        <div className="grid grid-cols-2 items-start gap-x-4">
          {columns.map((column, c) => (
            <ul key={c} className={cn('flex flex-col gap-7', c === 1 && 'mt-10')}>
              {column.map((memory, r) => {
                const tilt = tilts[(r * 2 + c) % tilts.length]
                const isSeen = seen.includes(memory.id)
                return (
                  <li key={memory.id}>
                    <Polaroid
                      src={memory.photo}
                      alt={isSeen ? memory.title : `Photo: ${memory.caption}`}
                      caption={memory.caption}
                      shape={memory.shape}
                      focus={memory.focus}
                      tilt={tilt}
                      onClick={() => navigate(`memories/${memory.id}`)}
                      captionClassName="min-h-[3.2rem] text-[1.45rem]"
                      overlay={
                        isSeen ? (
                          <span className="absolute end-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-sheet/90 text-burgundy">
                            <Sparkle className="size-3.5" />
                          </span>
                        ) : undefined
                      }
                    />
                  </li>
                )
              })}
            </ul>
          ))}
        </div>
      )}

      <MemoryReveal
        memories={viewerList}
        openId={openId}
        onClose={() => goBack('memories')}
        onNavigate={(id) => navigate(`memories/${id}`, { replace: true })}
      />
    </ChapterLayout>
  )
}
