import { Photo } from '@/components/Photo'
import { PinMap, type MapPin } from '@/components/PinMap'
import { QuizPlayer, type QuizItem } from '@/components/QuizPlayer'
import { ZoomPhoto } from '@/components/ZoomPhoto'
import { results } from '@/content/questions'
import { locationQuestions } from '@/content/photoQuestions'
import { trips } from '@/content/trips'
import type { LocationQuestion, Trip } from '@/content/types'
import { useProgress } from '@/hooks/useProgress'
import { formatMonthYear } from '@/lib/format'
import { seededShuffle } from '@/lib/random'
import type { GameProps } from './registry'

const GAME_ID = 'where-were-we'

const levelLabel: Record<LocationQuestion['level'], string> = {
  1: 'The whole picture',
  2: 'A closer look',
  3: 'Zoomed right in',
  4: 'Just a clue',
}

const pins: MapPin[] = trips.map((t) => ({ id: t.id, lat: t.place.lat, lng: t.place.lng, label: t.place.name }))

interface RoundData {
  question: LocationQuestion
  trip: Trip
}

function buildItems(): QuizItem<RoundData>[] {
  return locationQuestions
    .slice()
    .sort((a, b) => a.level - b.level)
    .flatMap((question) => {
      const trip = trips.find((t) => t.id === question.tripId)
      if (!trip) return []
      const answer = trip.place.name
      const others = trips.filter((t) => t.id !== trip.id).map((t) => t.place.name)
      const options =
        question.options ?? seededShuffle([answer, ...seededShuffle(others, question.id).slice(0, 3)], `${question.id}:options`)
      return [{ id: question.id, prompt: 'Where were we?', options, answer, hint: question.clue, data: { question, trip } }]
    })
}

function Media({ data, revealed }: { data: RoundData; revealed: boolean }) {
  const { question, trip } = data
  const src = question.photo ?? trip.photo
  const alt = revealed ? `${trip.place.name}, ${formatMonthYear(trip.when)}` : 'A photo from one of our trips'

  return (
    <div className="relative aspect-square w-full overflow-hidden">
      {question.level === 1 ? (
        <Photo src={src} alt={alt} fit="contain" backdrop className="absolute inset-0" />
      ) : (
        <ZoomPhoto
          src={src}
          alt={alt}
          focus={question.focus}
          zoom={question.zoom ?? (question.level === 2 ? 2 : 3.6)}
          blur={question.level === 4}
          revealed={revealed}
          className="absolute inset-0"
        />
      )}
      {!revealed && (
        <span className="absolute start-3 top-3 rounded-full bg-night/65 px-3 py-1 text-[0.8125rem] font-medium text-cream backdrop-blur-sm">
          {levelLabel[question.level]}
        </span>
      )}
      {!revealed && question.level === 4 && question.clue && (
        <p className="absolute inset-x-3 bottom-3 rounded-2xl bg-night/70 px-4 py-3 font-serif text-[1.15rem] italic leading-snug text-cream backdrop-blur-sm">
          {question.clue}
        </p>
      )}
    </div>
  )
}

const items = buildItems()

export default function GuessLocation({ onExit }: GameProps) {
  const record = useProgress((p) => p.games[GAME_ID])

  const finishedTrips = items
    .filter((item) => {
      const entry = record?.answers[item.id]
      return !!entry && (entry.solved || entry.wrong.length >= 2)
    })
    .map((item) => item.data.trip.id)

  return (
    <QuizPlayer<RoundData>
      gameId={GAME_ID}
      items={items}
      tiers={results[GAME_ID]}
      onExit={onExit}
      renderMedia={(item, view) => <Media data={item.data} revealed={view.revealed} />}
      renderReveal={(item) => {
        const { question, trip } = item.data
        return (
          <div>
            <h3 className="font-display text-[2.4rem]">{trip.place.name}</h3>
            <p className="mt-2 text-[0.9375rem] text-fg-soft">
              {formatMonthYear(trip.when)}, {trip.place.region}
            </p>
            <p className="mt-4 font-serif text-[1.15rem] leading-relaxed text-fg">{trip.story}</p>
            <p className="mt-4 -rotate-1 font-hand text-[1.75rem] leading-[0.95] text-burgundy">{question.funny}</p>
            <PinMap
              pins={pins}
              visibleIds={finishedTrips.includes(trip.id) ? finishedTrips : [...finishedTrips, trip.id]}
              activeId={trip.id}
              follow
              className="mt-5 rounded-2xl"
            />
          </div>
        )
      }}
      renderResultExtra={() => (
        <div className="mt-8">
          <p className="mb-3 text-center font-serif text-[1.15rem] italic text-fg-soft">The places you found</p>
          <PinMap pins={pins} visibleIds={finishedTrips} className="rounded-2xl" />
        </div>
      )}
    />
  )
}
