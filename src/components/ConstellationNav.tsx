import { Menu } from 'lucide-react'
import { chapters } from '@/config/chapters'
import { navigate, useRoute } from '@/hooks/useRoute'
import { useProgress } from '@/hooks/useProgress'
import { MusicToggle } from './MusicToggle'

/**
 * Constellation positions for the chapters she can see. A slight zig-zag makes the progress line read
 * as a constellation rather than a plain progress bar.
 */
const nodes = chapters.map((_, i) => ({
  x: 8 + (i * 144) / (chapters.length - 1),
  y: [11, 7, 12, 8, 13, 7, 11, 8][i % 8],
}))

const starPath = 'M0-1 .26-.26 1 0 .26.26 0 1-.26.26-1 0-.26-.26Z'

function Constellation({ current, reached }: { current: number; reached: number }) {
  return (
    <svg viewBox="0 0 160 20" className="h-5 w-full" aria-hidden="true">
      <polyline
        points={nodes.map((n) => `${n.x},${n.y}`).join(' ')}
        fill="none"
        stroke="var(--hairline)"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
      <polyline
        points={nodes
          .slice(0, Math.max(reached, current) + 1)
          .map((n) => `${n.x},${n.y}`)
          .join(' ')}
        fill="none"
        stroke="var(--lit)"
        strokeOpacity="0.75"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
      {nodes.map((n, i) => {
        const isCurrent = i === current
        const isReached = i <= reached
        if (isCurrent) {
          return (
            <g key={i} transform={`translate(${n.x} ${n.y})`}>
              <circle r="8" fill="var(--lit)" opacity="0.2" className="animate-breathe" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
              <path d={starPath} transform="scale(5.2)" fill="var(--lit)" />
            </g>
          )
        }
        return isReached ? (
          <path key={i} d={starPath} transform={`translate(${n.x} ${n.y}) scale(3.4)`} fill="var(--lit)" opacity="0.85" />
        ) : (
          <circle key={i} cx={n.x} cy={n.y} r="1.6" fill="none" stroke="var(--hairline)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        )
      })}
    </svg>
  )
}

/** The fixed top bar: chapter menu, constellation progress and the music toggle. */
export function ConstellationNav({ chapterId }: { chapterId: string }) {
  const { segments } = useRoute()
  const reached = useProgress((p) => p.maxChapter)
  const current = Math.max(0, chapters.findIndex((c) => c.id === chapterId))
  const chapter = chapters[current]

  const openMenu = () => navigate(`${chapterId}/menu`)

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-surface/80 pt-[env(safe-area-inset-top)] backdrop-blur-md transition-colors duration-700">
      <div className="mx-auto flex h-14 max-w-[34rem] items-center gap-1 px-2.5">
        <button
          type="button"
          onClick={openMenu}
          aria-label="Open chapters"
          aria-expanded={segments[1] === 'menu'}
          className="grid size-11 shrink-0 place-items-center rounded-full text-fg transition-colors hover:bg-fg/10"
        >
          <Menu className="size-[1.4rem]" aria-hidden="true" />
        </button>
        <div
          role="progressbar"
          aria-label="Chapters"
          aria-valuemin={1}
          aria-valuemax={chapters.length}
          aria-valuenow={current + 1}
          aria-valuetext={`Chapter ${current + 1} of ${chapters.length}: ${chapter.title}`}
          className="min-w-0 flex-1 px-2"
        >
          <Constellation current={current} reached={reached} />
        </div>
        <MusicToggle />
      </div>
    </header>
  )
}
