import { site } from '@/config/site'
import { memories } from './memories'
import { locationQuestions, memoryQuestions, yearQuestions, zoomQuestions } from './photoQuestions'
import { puzzleRounds } from './puzzles'
import { quickPlaces, quickRounds } from './quickPlaces'
import { comfortQuestions, results, sentenceQuestions, truthsQuestions, whoQuestions } from './questions'
import { orderUpEventIds, timeline } from './timeline'
import { trips } from './trips'
import { bucketList, insideJokes } from './world'
import { reasons } from './letters'
import { games } from '@/games/registry'

/**
 * Development-only sanity check of everything you edit. Open the browser console while you
 * work: mistakes (a typo in an answer, a missing trip) are listed here instead of silently
 * breaking a game in front of her.
 */
export function validateContent(): void {
  const problems: string[] = []
  const warn = (message: string) => problems.push(message)

  const unique = (label: string, ids: string[]) => {
    const seen = new Set<string>()
    for (const id of ids) {
      if (seen.has(id)) warn(`${label}: duplicate id "${id}"`)
      seen.add(id)
    }
  }

  unique('memories', memories.map((m) => m.id))
  unique('timeline', timeline.map((e) => e.id))
  unique('trips', trips.map((t) => t.id))

  for (const q of [...memoryQuestions, ...zoomQuestions]) {
    if (!q.options.includes(q.answer)) warn(`Question "${q.id}": the answer "${q.answer}" is not one of the options`)
    if (q.options.length < 2) warn(`Question "${q.id}": needs at least 2 options`)
  }
  for (const q of comfortQuestions) {
    if (!q.options.includes(q.answer)) warn(`Comfort question "${q.id}": the answer is not one of the options`)
  }
  for (const q of sentenceQuestions) {
    if (!q.options.includes(q.answer)) warn(`Sentence "${q.id}": the answer is not one of the options`)
  }
  for (const q of locationQuestions) {
    const trip = trips.find((t) => t.id === q.tripId)
    if (!trip) warn(`Where were we "${q.id}": no trip with id "${q.tripId}" in trips.ts`)
    else if (q.options && !q.options.includes(trip.place.name)) {
      warn(`Where were we "${q.id}": options must include "${trip.place.name}"`)
    }
  }
  if (trips.length < 4) warn('Where were we needs at least 4 trips so every question has 4 options')

  for (const id of orderUpEventIds) {
    if (!timeline.some((e) => e.id === id)) warn(`Put us in order: no timeline event with id "${id}"`)
  }
  if (orderUpEventIds.length < 3) warn('Put us in order needs at least 3 events')

  for (const q of truthsQuestions) {
    if (q.statements.length !== 3) warn(`Two truths "${q.id}": needs exactly 3 statements`)
  }
  for (const q of whoQuestions) {
    if (q.answer !== 'me' && q.answer !== 'you') warn(`Who question "${q.id}": answer must be "me" or "you"`)
  }
  for (const q of yearQuestions) {
    if (!Number.isInteger(q.year)) warn(`Year question "${q.id}": year must be a whole number`)
  }

  unique('puzzle rounds', puzzleRounds.map((r) => r.id))
  for (const r of puzzleRounds) {
    const [cols, rows] = r.grid
    if (!Number.isInteger(cols) || !Number.isInteger(rows) || cols < 2 || rows < 2 || cols > 6 || rows > 6) {
      warn(`Piece it together "${r.id}": grid must be [columns, rows] with each between 2 and 6`)
    }
  }
  unique('quick places', quickPlaces.map((p) => p.id))
  unique('quick rounds', quickRounds.map((r) => r.id))
  for (const r of quickRounds) {
    if (!quickPlaces.some((p) => p.id === r.placeId)) warn(`Quick, where? "${r.id}": no place with id "${r.placeId}" in quickPlaces`)
  }
  if (quickPlaces.length < 4) warn('Quick, where? needs at least 4 places so every photo has 4 options')

  // The dev server answers a missing file with the home page, so check that what came back is a picture.
  for (const src of new Set([...puzzleRounds.map((r) => r.photo), ...quickRounds.map((r) => r.photo)])) {
    fetch(src, { method: 'HEAD' })
      .then((response) => {
        if (!response.ok || !(response.headers.get('content-type') ?? '').startsWith('image/')) {
          console.warn(`Photo not found: ${src}. Check the id in puzzles.ts or quickPlaces.ts (open #/library to see them all).`)
        }
      })
      .catch(() => {})
  }

  for (const game of games) {
    if (!results[game.id]?.length) warn(`Game "${game.id}": add result messages to results in questions.ts`)
  }
  for (const id of site.finaleRequires) {
    if (!games.some((g) => g.id === id)) {
      warn(`site.finaleRequires: no playable game with id "${id}". Is its chapter hidden? A required game she cannot reach keeps the last page locked.`)
    }
  }

  if (reasons.length < 5) warn('Reasons I love you: add at least 5 so the deck feels generous')
  if (bucketList.length === 0) warn('The bucket list is empty')
  if (insideJokes.length === 0) warn('There are no inside jokes')

  if (problems.length > 0) {
    console.groupCollapsed(`%cContent check: ${problems.length} thing(s) to fix`, 'color:#a35a6b;font-weight:bold')
    problems.forEach((p) => console.warn(p))
    console.groupEnd()
  } else {
    console.info('%cContent check: all good', 'color:#5e1a33')
  }
}
