import type { PuzzleRound } from './types'
import { photo } from './photo'

/**
 * "Piece it together" — a photo torn into pieces that she puts back by hand.
 * Rounds play in this order, so keep the easy ones first. `grid` is [columns, rows]:
 * a tall photo wants more rows than columns, a wide one the other way round.
 * Run the dev server and open the game to check that a round feels right on a phone.
 */
export const puzzleRounds: PuzzleRound[] = [
  {
    id: 'puzzle-wedding',
    photo: photo('2017-12-10-d86cca'),
    alt: 'The two of us in golden light, with fairy lights behind us',
    grid: [2, 3],
    caption: 'where it began',
    story: '10 December 2017. Garlands, golden lights and the very start of us.',
  },
  {
    id: 'puzzle-sagrada',
    photo: photo('2018-12-09-27896a'),
    alt: 'The two of us, wide-eyed, with Sagrada Família rising behind us',
    grid: [3, 3],
    caption: 'looking up',
    story: 'Barcelona, December 2018. We spent most of the day with our necks tilted back.',
  },
  {
    id: 'puzzle-sunflowers',
    photo: photo('2021-07-26-33771d'),
    alt: 'The two of us standing in a field of sunflowers',
    grid: [4, 3],
    caption: 'face the sun',
    story: 'July 2021. Sunflowers as far as we could see, and every one of them facing the camera.',
  },
  {
    id: 'puzzle-merlion',
    photo: photo('2023-01-15-aacfdb'),
    alt: 'Together in front of the Merlion in Singapore',
    grid: [4, 4],
    caption: 'hello, Merlion',
    story: 'Singapore, January 2023. One half-lion, half-fish, and a cruise ship just around the corner.',
  },
]
