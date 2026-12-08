import { Suspense, lazy, useEffect, useLayoutEffect, useState, type ComponentType } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { ConstellationNav } from '@/components/ConstellationNav'
import { GameShell } from '@/components/GameShell'
import { MenuSheet } from '@/components/MenuSheet'
import { MusicProvider } from '@/components/MusicProvider'
import { SampleBadge } from '@/components/SampleBadge'
import { SaveNotice } from '@/components/SaveNotice'
import { Sparkle } from '@/components/Sparkle'
import { StarField } from '@/components/StarField'
import { chapters, type Mood } from '@/config/chapters'
import { findGame } from '@/games/registry'
import { goBack, useRoute } from '@/hooks/useRoute'

const loaders: Record<string, () => Promise<{ default: ComponentType }>> = {
  welcome: () => import('@/chapters/Welcome'),
  story: () => import('@/chapters/Timeline'),
  memories: () => import('@/chapters/Memories'),
  games: () => import('@/chapters/Games'),
  world: () => import('@/chapters/ComfortZone'),
  adventures: () => import('@/chapters/Adventures'),
  notes: () => import('@/chapters/LoveNotes'),
  finale: () => import('@/chapters/Finale'),
}

const views = Object.fromEntries(
  Object.entries(loaders).map(([id, load]) => [id, { load, Component: lazy(load) }]),
)

function Loading() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status" aria-label="Loading">
      <Sparkle className="size-8 animate-breathe text-lit" />
    </div>
  )
}

function whenIdle(task: () => void) {
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(task, { timeout: 2500 })
  else setTimeout(task, 1200)
}

export default function App() {
  const { segments } = useRoute()
  const chapter = chapters.find((c) => c.id === segments[0]) ?? chapters[0]
  const game = findGame(segments[0], segments[1])
  const index = chapters.indexOf(chapter)
  const view = views[chapter.id]

  // The page colour changes only once the old chapter has faded out, so text never flashes in the wrong colour.
  const [mood, setMood] = useState<Mood>(chapter.mood)

  // Match the page and the phone's address bar to the mood. Layout effect: no wrong-colour first frame.
  useLayoutEffect(() => {
    document.documentElement.dataset.mood = mood
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mood === 'night' ? '#1e0b15' : '#fbf4ee')
  }, [mood])

  // Quietly fetch the next chapter so tapping Continue never shows a spinner.
  useEffect(() => {
    const next = chapters[index + 1]
    if (next) whenIdle(() => void loaders[next.id]())
  }, [index])

  return (
    <MotionConfig reducedMotion="user">
      <MusicProvider>
        <div className="relative min-h-dvh">
          <StarField visible={mood === 'night'} />
          {/* While a game is open, the page behind it can't be reached by keyboard or screen reader. */}
          <div inert={!!game}>
            <ConstellationNav chapterId={chapter.id} />

            <AnimatePresence
              mode="wait"
              onExitComplete={() => {
                setMood(chapter.mood)
                window.scrollTo({ top: 0, behavior: 'instant' })
              }}
            >
              <motion.div
                key={chapter.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <Suspense fallback={<Loading />}>
                  <view.Component />
                </Suspense>
              </motion.div>
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {game && (
              <GameShell key={game.id} title={game.title} onClose={() => goBack(game.chapter)}>
                <Suspense fallback={<Loading />}>
                  <game.Component onExit={() => goBack(game.chapter)} />
                </Suspense>
              </GameShell>
            )}
          </AnimatePresence>

          <MenuSheet chapterId={chapter.id} />
          <SaveNotice />
          <SampleBadge />
        </div>
      </MusicProvider>
    </MotionConfig>
  )
}
