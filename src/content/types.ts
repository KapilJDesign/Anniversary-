/**
 * Shapes of everything you can edit. The UI never contains personal content;
 * it only reads these structures from `src/content/*.ts`.
 *
 * Photos: drop optimised files in `public/photos/...` (see README) and reference
 * them as "/photos/<folder>/<name>.jpg". A missing file shows a placeholder.
 */

/** A path inside /public, e.g. "/photos/travel/udaipur-01.jpg". */
export type PhotoPath = string

/** Where the subject sits in a photo, 0–100 (percent from the top-left). */
export interface Focus {
  x: number
  y: number
}

export type MemoryKind = 'travel' | 'dating' | 'wedding' | 'celebration' | 'everyday' | 'childhood'

/** "us" = both of you, "her" = a photo of her, "him" = a photo of you (the author). */
export type Who = 'us' | 'her' | 'him'

/** ISO-style date. "2020-12-10", "2020-12" and "2020" are all valid. */
export type DateString = string

export interface Memory {
  id: string
  title: string
  /** When it happened. Leave out if you don't know. */
  date?: DateString
  location?: string
  photo: PhotoPath
  /** Short handwritten line on the polaroid. */
  caption: string
  /** The longer story, revealed after "What do you remember?". */
  story: string
  kind: MemoryKind
  who: Who
  shape?: 'portrait' | 'square' | 'landscape'
  focus?: Focus
}

export interface TimelineEvent {
  id: string
  date: DateString
  title: string
  story: string
  photo?: PhotoPath
  /** Handwritten note under the photo. */
  caption?: string
  location?: string
}

export interface Place {
  id: string
  name: string
  /** Shown under the name, e.g. "Rajasthan, India". */
  region: string
  lat: number
  lng: number
}

export interface Trip {
  id: string
  place: Place
  /** When you went. */
  when: DateString
  /** A short title for the trip. */
  title: string
  photo: PhotoPath
  story: string
  /** Small facts, e.g. { label: "Best meal", text: "…" }. Optional. */
  highlights?: { label: string; text: string }[]
}

export type BucketKind = 'place' | 'food' | 'film' | 'experience' | 'habit'

export interface BucketItem {
  id: string
  title: string
  kind: BucketKind
  note?: string
}

export interface OpenWhenLetter {
  id: string
  /** Completes "Open when …" */
  when: string
  /** Optional shorter wording for the envelope, e.g. "you need a reminder". */
  short?: string
  /** The letter. A blank line starts a new paragraph. */
  body: string
}

export interface InsideJoke {
  id: string
  /** The phrase only you two understand. */
  phrase: string
  /** The story behind it. */
  story: string
}

/* ---------- Game question shapes ---------- */

/** Where were we? One round per trip, getting harder level by level. */
export interface LocationQuestion {
  id: string
  tripId: string
  /** 1 full photo · 2 cropped · 3 zoomed in · 4 clue only */
  level: 1 | 2 | 3 | 4
  /** Defaults to the trip's photo. */
  photo?: PhotoPath
  focus?: Focus
  zoom?: number
  /** Shown for level 4 (and offered as a hint after a wrong guess). */
  clue?: string
  /** Defaults to the right answer plus three other places. */
  options?: string[]
  /** The unexpected or funny bit shown on the reveal. */
  funny: string
}

export interface PhotoQuestion {
  id: string
  photo: PhotoPath
  prompt: string
  options: string[]
  /** Must match one of `options` exactly. */
  answer: string
  reveal: string
  hint?: string
  /** For the zoom game: the tiny area shown first. */
  focus?: Focus
  zoom?: number
}

export interface YearQuestion {
  id: string
  photo: PhotoPath
  year: number
  prompt?: string
  reveal: string
  focus?: Focus
}

/** "Who is more likely to…?" `answer` is who the truth is about. */
export interface WhoQuestion {
  id: string
  prompt: string
  answer: 'me' | 'you'
  reveal: string
}

export interface ChoiceQuestion {
  id: string
  prompt: string
  options: string[]
  answer: string
  reveal: string
  /** Short label used on the "our little list" notebook page. */
  label?: string
}

export interface TruthsQuestion {
  id: string
  /** Three stories from your life. Exactly one never happened. */
  statements: [string, string, string]
  /** Index (0–2) of the one that never happened. */
  lie: 0 | 1 | 2
  reveal: string
}

export interface SentenceQuestion {
  id: string
  /** The start of the sentence, e.g. "I can't fall asleep unless…" */
  start: string
  options: string[]
  answer: string
  reveal: string
}

/** The shared result messages for a game, best first. `min` is the share of questions got right (0–1). */
export interface ResultTier {
  min: number
  title: string
  body: string
}

/** "Piece it together": one photo torn into a grid of pieces, to put back by hand. */
export interface PuzzleRound {
  id: string
  photo: PhotoPath
  /** Describes the photo for anyone who can't see it. */
  alt: string
  /** [columns, rows]. More pieces is harder. Tall photos want more rows than columns. */
  grid: [number, number]
  /** Handwritten under the finished photo. */
  caption: string
  /** Shown once the photo is whole again. */
  story: string
}

/** "Quick, where?": one photo, one place, a few seconds to name it. */
export interface QuickRound {
  id: string
  photo: PhotoPath
  /** The `id` of the place in `quickPlaces`. */
  placeId: string
  /** When it was, e.g. "2018-12". Optional. */
  when?: DateString
  /** One short line shown with the answer. */
  line: string
  focus?: Focus
}
