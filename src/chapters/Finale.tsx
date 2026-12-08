import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import { ArrowRight, Mic } from 'lucide-react'
import { Button } from '@/components/Button'
import { DevelopingPolaroid } from '@/components/DevelopingPolaroid'
import { Drift } from '@/components/Drift'
import { Envelope } from '@/components/Envelope'
import { Sheet } from '@/components/Sheet'
import { Sparkle } from '@/components/Sparkle'
import { StarRow, type StarState } from '@/components/StarRow'
import { VoiceMessage } from '@/components/VoiceMessage'
import { chapters } from '@/config/chapters'
import { site } from '@/config/site'
import { finalLetter, futureLetter } from '@/content/letters'
import { games } from '@/games/registry'
import { useAssetAvailable } from '@/hooks/useAssetAvailable'
import { useMusic } from '@/hooks/useMusic'
import { isFinaleUnlocked, markChapterReached, requiredDoneCount, useProgress } from '@/hooks/useProgress'
import { goBack, navigate, useRoute } from '@/hooks/useRoute'
import { anniversaryNumber, ordinal } from '@/lib/format'
import { shareText, type ShareResult } from '@/lib/share'

const finaleIndex = chapters.findIndex((c) => c.id === 'finale')

function Locked() {
  const doneCount = useProgress(requiredDoneCount)
  const completed = useProgress((p) => p.completed)
  const total = site.finaleRequires.length
  const remaining = site.finaleRequires
    .map((id) => games.find((g) => g.id === id))
    .filter((g): g is NonNullable<typeof g> => !!g && !completed.includes(g.id))
  const states: StarState[] = site.finaleRequires.map((id) => (completed.includes(id) ? 'gold' : 'todo'))

  return (
    <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[34rem] flex-col items-center justify-center px-6 pb-16 pt-24 text-center">
      <Sparkle className="size-14 animate-breathe text-fg/25" />
      <h1 className="font-display mt-6 text-[clamp(3rem,15vw,4.2rem)]">Not quite yet.</h1>
      <p className="mt-5 max-w-[26ch] text-balance font-serif text-[1.35rem] italic leading-snug text-fg-soft">
        The last page opens once the games are done. {doneCount} of {total} so far.
      </p>
      <StarRow states={states} className="mt-8" />

      <ul className="mt-10 flex w-full flex-col gap-2">
        {remaining.map((game) => (
          <li key={game.id}>
            <Button
              full
              variant="secondary"
              onClick={() => navigate(`${game.chapter}/${game.id}`)}
              iconEnd={<ArrowRight className="size-5" aria-hidden="true" />}
            >
              {game.title}
            </Button>
          </li>
        ))}
      </ul>
    </main>
  )
}

function Para({ children }: { children: string }) {
  return (
    <motion.p
      className="mt-5 font-serif text-[1.3rem] leading-[1.7]"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.p>
  )
}

function Messages() {
  const video = useAssetAvailable(site.video.src, 'video')
  const voice = useAssetAvailable(site.voice.src, 'audio')
  const { suspend, resume } = useMusic()

  // Leaving the page while the video plays must not leave the song silenced.
  useEffect(() => () => resume('video'), [resume])

  if (video === null || voice === null) return null
  const any = video || voice
  if (!any && !site.sampleMode) return null

  return (
    <section aria-labelledby="message-title" className="mt-20">
      <h2 id="message-title" className="text-center font-display text-[2.2rem]">
        One more thing
      </h2>
      {voice && <VoiceMessage src={site.voice.src} title={site.voice.title} />}
      {video && (
        <video
          controls
          playsInline
          preload="metadata"
          poster={site.video.poster}
          onPlay={() => suspend('video')}
          onPause={() => resume('video')}
          onEnded={() => resume('video')}
          onError={() => resume('video')}
          className="mt-6 aspect-video w-full rounded-2xl bg-night object-cover shadow-lift"
        >
          <source src={site.video.src} type="video/mp4" />
        </video>
      )}
      {!any && (
        <div className="mt-6 grid w-full place-items-center rounded-2xl border border-dashed border-line px-6 py-10 text-center">
          <div>
            <Mic className="mx-auto size-8 text-fg-soft" aria-hidden="true" />
            <p className="mt-3 text-[0.9375rem] text-fg-soft">
              Your recorded message goes here. Add a voice note at{' '}
              <span className="font-semibold">public{site.voice.src}</span> or a video at{' '}
              <span className="font-semibold">public{site.video.src}</span>.
            </p>
          </div>
        </div>
      )}
    </section>
  )
}

const starPath = 'M0-1 .26-.26 1 0 .26.26 0 1-.26.26-1 0-.26-.26Z'
const nodeY = [26, 14, 28, 16, 30, 14, 26, 16]

function ClosingConstellation() {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -20% 0px' })
  const points = chapters.map((_, i) => ({ x: 14 + (i * 212) / (chapters.length - 1), y: nodeY[i % nodeY.length] }))

  return (
    <svg ref={ref} viewBox="0 0 240 44" className="mx-auto w-full max-w-[20rem]" aria-hidden="true">
      <motion.polyline
        points={points.map((p) => `${p.x},${p.y}`).join(' ')}
        fill="none"
        stroke="var(--lit)"
        strokeOpacity="0.7"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        animate={inView ? { pathLength: 1 } : undefined}
        transition={{ duration: 2.2, ease: 'easeInOut' }}
      />
      {points.map((p, i) => {
        const last = i === points.length - 1
        return (
          <motion.g
            key={i}
            transform={`translate(${p.x} ${p.y})`}
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : undefined}
            transition={{ delay: 0.25 * i + 0.2, duration: 0.6 }}
          >
            {last && <circle r="11" fill="var(--lit)" opacity="0.22" className="animate-breathe" />}
            <path d={starPath} transform={`scale(${last ? 7.5 : 4.6})`} fill="var(--lit)" />
          </motion.g>
        )
      })}
    </svg>
  )
}

function Opened() {
  const { segments } = useRoute()
  const [shared, setShared] = useState<ShareResult | null>(null)
  const photoRef = useRef<HTMLDivElement>(null)
  const photoInView = useInView(photoRef, { once: true, margin: '0px 0px -25% 0px' })
  const anniversary = anniversaryNumber(site.anniversaryDate)
  const future = segments[1] === 'future'

  const tell = async () => {
    setShared(await shareText(site.title, 'I went through our whole little universe. Thank you for all of it.'))
  }

  return (
    <main className="relative z-10 mx-auto w-full max-w-[34rem] px-6 pb-[calc(env(safe-area-inset-bottom)+4rem)] pt-[calc(env(safe-area-inset-top)+5.5rem)]">
      <Drift count={16} seed={5} />

      <header className="text-center">
        <h1 className="font-display text-[clamp(2.9rem,14vw,4rem)]">You made it.</h1>
        <p className="mx-auto mt-4 max-w-[24ch] text-balance font-serif text-[1.35rem] italic leading-snug text-fg-soft">
          One last thing. The one I’d keep above all the rest.
        </p>
      </header>

      <div ref={photoRef} className="mx-auto mt-14 w-[min(68vw,16rem)]">
        <DevelopingPolaroid
          src={site.finalPhoto.src}
          alt={site.finalPhoto.alt}
          caption={site.finalPhoto.caption}
          tilt={2}
          start={photoInView}
        />
      </div>

      <section aria-label="A letter for you" className="mt-20 rounded-sm bg-sheet px-6 py-9 text-ink shadow-polaroid">
        <p className="font-hand text-[2.5rem] leading-none text-burgundy">{finalLetter.greeting}</p>
        {finalLetter.paragraphs.map((paragraph) => (
          <Para key={paragraph}>{paragraph}</Para>
        ))}
        <p className="mt-8 font-hand text-[2.1rem] leading-none text-ink-soft">{finalLetter.signOff}</p>
        <p className="mt-1 font-hand text-[3rem] leading-none text-burgundy">{site.from}</p>
      </section>

      <Messages />

      <section aria-labelledby="future-title" className="mt-20">
        <h2 id="future-title" className="text-center font-display text-[2.2rem]">
          For later
        </h2>
        <p className="mx-auto mt-3 max-w-[26ch] text-center font-serif text-[1.2rem] italic leading-snug text-fg-soft">
          A letter to us, for the day we open it together.
        </p>
        <div className="mx-auto mt-8 max-w-[20rem]">
          <Envelope label="open in five years" opened={false} tilt={-1.5} onOpen={() => navigate('finale/future')} />
        </div>
      </section>

      <section className="mt-28 text-center" aria-labelledby="closing-title">
        <ClosingConstellation />
        <h2 id="closing-title" className="mt-8 font-display text-[clamp(2.7rem,13vw,3.8rem)]">
          To be continued…
        </h2>
        <p className="mt-4 font-serif text-[1.45rem] italic text-fg">Happy {ordinal(anniversary)} anniversary.</p>

        <div className="mt-10 flex flex-col gap-3" aria-live="polite">
          <Button full onClick={tell}>
            Tell me what you thought
          </Button>
          {shared === 'copied' && <p className="text-[0.9375rem] text-fg-soft">Copied. Paste it into a message to me.</p>}
          <Button variant="ghost" full onClick={() => navigate('welcome')}>
            Start from the beginning
          </Button>
        </div>
      </section>

      <Sheet open={future} onClose={() => goBack('finale')} label="A letter for five years from now" mood="paper">
        <div className="px-7 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-3">
          <p className="font-hand text-[2.3rem] leading-none text-burgundy">{futureLetter.greeting}</p>
          {futureLetter.paragraphs.map((p) => (
            <p key={p} className="mt-5 font-serif text-[1.3rem] leading-[1.7] text-fg">
              {p}
            </p>
          ))}
          <p className="mt-6 font-hand text-[2.2rem] leading-none text-burgundy">{site.from}</p>
          <Button full className="mt-8" onClick={() => goBack('finale')}>
            Fold it back up
          </Button>
        </div>
      </Sheet>
    </main>
  )
}

/** Chapter 8 — locked until the games are done, then the photograph, the letter and the goodbye that isn't one. */
export default function Finale() {
  const unlocked = useProgress(isFinaleUnlocked)

  useEffect(() => {
    if (unlocked) markChapterReached(finaleIndex)
  }, [unlocked])

  return unlocked ? <Opened /> : <Locked />
}
