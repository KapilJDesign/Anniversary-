import type { BucketItem, InsideJoke } from './types'

/**
 * Chapter 5 — "Our little world": inside jokes the two of you share.
 * This is SAMPLE content: replace it with your own.
 */
export const insideJokes: InsideJoke[] = [
  {
    id: 'nearly-there',
    phrase: '“Nearly there.”',
    story: 'Said at least once on every trip we’ve ever taken. Has never, ever been true.',
  },
  {
    id: 'research',
    phrase: '“It’s research.”',
    story: 'Your answer to any extra chai, extra dessert or extra episode. I stopped arguing years ago.',
  },
  {
    id: 'exactly-where',
    phrase: '“I know exactly where we are.”',
    story: 'I did not. Neither of us did. We found the best dinner of the year.',
  },
  {
    id: 'character',
    phrase: '“It has character.”',
    story: 'What you say when you don’t want to say that my haircut was a mistake.',
  },
  {
    id: 'one-more-naan',
    phrase: '“One more naan.”',
    story: 'Always required. Never regretted.',
  },
  {
    id: 'same-time',
    phrase: '“Same time tomorrow?”',
    story: 'We say it after every good evening. We haven’t missed a day yet.',
  },
]

/**
 * Chapter 6 — the future bucket list. She taps a heart on the things she wants to do first.
 */
export const bucketList: BucketItem[] = [
  { id: 'santorini', title: 'Santorini at sunset', kind: 'place', note: 'Blue domes, no alarm clock.' },
  { id: 'kyoto', title: 'Kyoto in cherry-blossom season', kind: 'place', note: 'Slow walks and too many photos.' },
  { id: 'iceland', title: 'The northern lights in Iceland', kind: 'place', note: 'In the coldest coats we can find.' },
  { id: 'old-delhi', title: 'All of Old Delhi’s street food in a day', kind: 'food', note: 'Comfortable shoes, no dinner plans.' },
  { id: 'italian-dinner', title: 'Cook a full Italian dinner, properly', kind: 'food', note: 'Starter, main and dessert. No takeaway backup.' },
  { id: 'ghibli', title: 'Every Studio Ghibli film, back to back', kind: 'film', note: 'Blanket fort mandatory.' },
  { id: 'dance', title: 'Learn to dance something properly', kind: 'experience', note: 'Not just the kitchen version.' },
  { id: 'phone-free', title: 'A phone-free Sunday, once a month', kind: 'habit', note: 'Just us and whatever happens.' },
  { id: 'letters', title: 'Write each other a letter every anniversary', kind: 'habit', note: 'Read them all in ten years.' },
  { id: 'lake-house', title: 'A weekend by a lake with no plan', kind: 'experience', note: 'You already know my favourite kind.' },
]
