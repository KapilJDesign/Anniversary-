import { motion } from 'motion/react'
import { ArrowRight, Heart, Music } from 'lucide-react'
import { Button } from '@/components/Button'
import { DevelopingPolaroid } from '@/components/DevelopingPolaroid'
import { Drift } from '@/components/Drift'
import { chapters } from '@/config/chapters'
import { site } from '@/config/site'
import { useFontsReady } from '@/hooks/useFontsReady'
import { useMusic } from '@/hooks/useMusic'
import { markChapterReached, resetProgress, useProgress } from '@/hooks/useProgress'
import { navigate } from '@/hooks/useRoute'

/** Chapter 1 — the invitation. A sky, a print that develops, and one button. */
export default function Welcome() {
  const ready = useFontsReady()
  const reached = useProgress((p) => p.maxChapter)
  const { available, playing, toggle } = useMusic()
  const returning = reached > 0
  const t = returning ? 0.35 : 1

  const reveal = (delay: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 1.1 * t, delay: delay * t, ease: [0.22, 1, 0.36, 1] as const },
  })

  const begin = () => {
    markChapterReached(1)
    navigate(chapters[1].id)
  }

  const resume = () => navigate(chapters[Math.min(reached, chapters.length - 1)].id)

  const startOver = () => {
    resetProgress()
    begin()
  }

  return (
    <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[34rem] flex-col items-center px-6 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] pt-[calc(env(safe-area-inset-top)+4.5rem)] text-center">
      <Drift count={14} seed={21} />

      <DevelopingPolaroid
        src={site.welcome.photo}
        alt="The two of us"
        caption={site.welcome.caption}
        start={ready}
        fast={returning}
        className="relative w-[min(56vw,14rem)]"
      />

      <div className="mt-7 flex flex-1 flex-col items-center">
        <motion.h1 {...reveal(3.3)} className="font-display text-[clamp(3.2rem,15.5vw,4.4rem)] text-fg">
          Our Little
          <br />
          Universe
        </motion.h1>
        <motion.p {...reveal(3.9)} className="mt-5 font-serif text-[1.4rem] italic leading-snug text-fg">
          {site.tagline}
        </motion.p>
        <motion.p {...reveal(4.3)} className="mt-2 max-w-[26ch] text-[0.9375rem] leading-snug text-fg-soft">
          {site.subtitle}
        </motion.p>
      </div>

      <motion.div {...reveal(4.8)} className="mt-7 flex w-full flex-col items-center gap-1">
        {returning ? (
          <Button full iconEnd={<ArrowRight className="size-5" aria-hidden="true" />} onClick={resume}>
            Pick up where we left off
          </Button>
        ) : (
          <Button full iconEnd={<Heart className="size-5 fill-current" aria-hidden="true" />} onClick={begin}>
            Let’s begin
          </Button>
        )}
        <div className="flex flex-wrap justify-center gap-x-1">
          {returning && (
            <Button variant="ghost" onClick={startOver}>
              Start from the beginning
            </Button>
          )}
          {available && (
            <Button
              variant="ghost"
              icon={<Music className="size-4" aria-hidden="true" />}
              aria-pressed={playing}
              onClick={toggle}
            >
              {playing ? 'Pause our song' : 'Play our song'}
            </Button>
          )}
        </div>
      </motion.div>

      <motion.p {...reveal(5.2)} className="mt-4 text-[0.8125rem] text-fg-soft">
        Made with love, just for you
      </motion.p>
    </main>
  )
}
