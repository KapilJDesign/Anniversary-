import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import {
  CalendarDays,
  CircleHelp,
  Heart,
  ListOrdered,
  MapPin,
  PenLine,
  Popcorn,
  Images,
  Puzzle,
  Zap,
  ZoomIn,
  type LucideIcon,
} from 'lucide-react'
import { site } from '@/config/site'
import { chapters } from '@/config/chapters'
import {
  comfortQuestions,
  sentenceQuestions,
  truthsQuestions,
  whoQuestions,
} from '@/content/questions'
import { locationQuestions, memoryQuestions, yearQuestions, zoomQuestions } from '@/content/photoQuestions'
import { puzzleRounds } from '@/content/puzzles'
import { quickRounds } from '@/content/quickPlaces'
import { orderUpEventIds } from '@/content/timeline'

export interface GameProps {
  onExit: () => void
}

export interface GameDef {
  id: string
  /** The chapter whose page lists this game, and whose hash it lives under (#/games/zoom). */
  chapter: 'games' | 'world'
  title: string
  blurb: string
  icon: LucideIcon
  /** Number of rounds, for the "3 of 5" progress text. */
  total: number
  load: () => Promise<{ default: ComponentType<GameProps> }>
  /** The game itself. It is only downloaded when she opens it. */
  Component: LazyExoticComponent<ComponentType<GameProps>>
}

type GameSpec = Omit<GameDef, 'Component'>

/** Every game on the site, in the order they are listed. */
const specs: GameSpec[] = [
  {
    id: 'where-were-we',
    chapter: 'games',
    title: 'Where were we?',
    blurb: 'Name the place from a photo. It gets trickier each round.',
    icon: MapPin,
    total: locationQuestions.length,
    load: () => import('./GuessLocation'),
  },
  {
    id: 'who-remembers',
    chapter: 'games',
    title: 'Who remembers this better?',
    blurb: 'What was going on in this photo?',
    icon: Images,
    total: memoryQuestions.length,
    load: () => import('./MemoryQuiz'),
  },
  {
    id: 'zoom',
    chapter: 'games',
    title: 'Zoom into the memory',
    blurb: 'Guess from one tiny corner of the picture.',
    icon: ZoomIn,
    total: zoomQuestions.length,
    load: () => import('./ZoomChallenge'),
  },
  {
    id: 'guess-year',
    chapter: 'games',
    title: 'Guess the year',
    blurb: 'One photo, four years. Which one was it?',
    icon: CalendarDays,
    total: yearQuestions.length,
    load: () => import('./GuessYear'),
  },
  {
    id: 'order-up',
    chapter: 'games',
    title: 'Put us in order',
    blurb: 'Drag our milestones into the right order.',
    icon: ListOrdered,
    total: orderUpEventIds.length,
    load: () => import('./TimelineGame'),
  },
  {
    id: 'piece-it-together',
    chapter: 'games',
    title: 'Piece it together',
    blurb: 'A photo of us, torn into pieces. Put it back.',
    icon: Puzzle,
    total: puzzleRounds.length,
    load: () => import('./PiecePuzzle'),
  },
  {
    id: 'quick-where',
    chapter: 'games',
    title: 'Quick, where?',
    blurb: 'A photo, a few seconds, and a place to name.',
    icon: Zap,
    total: quickRounds.length,
    load: () => import('./QuickWhere'),
  },
  {
    id: 'comfort-of-us',
    chapter: 'world',
    title: 'The Comfort of Us',
    blurb: 'Movies, takeaway and lazy Sundays.',
    icon: Popcorn,
    total: comfortQuestions.length,
    load: () => import('./ComfortQuiz'),
  },
  {
    id: 'know-me',
    chapter: 'world',
    title: 'How well do you know me?',
    blurb: 'Who’s more likely to…? Me, or you?',
    icon: Heart,
    total: whoQuestions.length,
    load: () => import('./CoupleQuiz'),
  },
  {
    id: 'two-truths',
    chapter: 'world',
    title: 'Two truths and a lie',
    blurb: 'Spot the story that never happened.',
    icon: CircleHelp,
    total: truthsQuestions.length,
    load: () => import('./TwoTruths'),
  },
  {
    id: 'finish-sentence',
    chapter: 'world',
    title: 'Finish my sentence',
    blurb: 'You always know how it ends.',
    icon: PenLine,
    total: sentenceQuestions.length,
    load: () => import('./FinishSentence'),
  },
]

const shownChapters = new Set(chapters.map((chapter) => chapter.id))

/** Games in a hidden chapter are left out, so they can't be opened from a saved link either. */
export const games: GameDef[] = specs
  .filter((spec) => shownChapters.has(spec.chapter))
  .map((spec) => ({ ...spec, Component: lazy(spec.load) }))

export const findGame = (chapter: string | undefined, id: string | undefined): GameDef | undefined =>
  games.find((g) => g.chapter === chapter && g.id === id)

/** Games she has to finish to open the last chapter (set in site.ts). */
export const isRequired = (id: string): boolean => site.finaleRequires.some((required) => required === id)
