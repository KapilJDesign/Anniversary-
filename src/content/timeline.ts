import type { TimelineEvent } from './types'
import { photo } from './photo'

/**
 * Chapter 2 — "Once upon a time". Oldest first.
 * The photos and dates are real (read from the photos). The words describe what is visible in
 * each picture and are a starting point: replace them with your own stories.
 */
export const timeline: TimelineEvent[] = [
  {
    id: 'before-the-wedding',
    date: '2017-09-24',
    title: 'Before the wedding',
    story: 'The earliest photo in our album: a mall, a smile, and the start of a very long camera roll.',
    photo: photo('2017-09-24-be8008'),
    caption: 'already a pair',
  },
  {
    id: 'wedding',
    date: '2017-12-10',
    title: 'The wedding',
    story: 'Marigolds, fairy lights and the day everything became ours.',
    photo: photo('2017-12-10-f384fd'),
    caption: 'day one',
  },
  {
    id: 'by-the-sea',
    date: '2017-12-21',
    title: 'By the sea',
    story: 'Clear blue water and sunglasses, just days after the wedding.',
    photo: photo('2017-12-21-2290f4'),
    caption: 'turquoise',
  },
  {
    id: 'mysore',
    date: '2018-03-31',
    title: 'Mysore',
    story: 'A palace, a day out, and a very good excuse for sunglasses.',
    photo: photo('2018-03-31-4ae0d1'),
    caption: 'palace day',
    location: 'Mysore',
  },
  {
    id: 'paris',
    date: '2018-12-02',
    title: 'Paris, in winter',
    story: 'The Louvre’s glass pyramid, the Seine, and the Eiffel Tower at the end of a long walk.',
    photo: photo('2018-12-02-e5cb5b'),
    caption: 'the classic',
    location: 'Paris',
  },
  {
    id: 'barcelona',
    date: '2018-12-09',
    title: 'Barcelona',
    story: 'Sagrada Família towering over us, and a lot of looking up.',
    photo: photo('2018-12-09-27896a'),
    caption: 'looking up',
    location: 'Barcelona',
  },
  {
    id: 'alps',
    date: '2019-04-21',
    title: 'The Alps',
    story: 'Snow on the peaks in April, thick jackets, and a cable car to the top.',
    photo: photo('2019-04-21-381ee8'),
    caption: 'cable car views',
  },
  {
    id: 'sunflowers',
    date: '2021-07-26',
    title: 'Sunflowers',
    story: 'A whole field of them, all facing the same way, and us in the middle.',
    photo: photo('2021-07-26-33771d'),
    caption: 'face the sun',
  },
  {
    id: 'moving-day',
    date: '2022-07-09',
    title: 'Moving day',
    story: 'Boxes stacked to the ceiling and a good feeling about what comes next.',
    photo: photo('2022-07-09-a9b605'),
    caption: 'boxes everywhere',
  },
  {
    id: 'dubai',
    date: '2022-10-16',
    title: 'Dubai',
    story: 'A city of glass, seen from very high up.',
    photo: photo('2022-10-16-07f146'),
    caption: 'the view from up here',
    location: 'Dubai',
  },
  {
    id: 'singapore',
    date: '2023-01-15',
    title: 'Singapore',
    story: 'The Merlion on the waterfront, and then out to sea on a cruise.',
    photo: photo('2023-01-15-aacfdb'),
    caption: 'hello, Merlion',
    location: 'Singapore',
  },
  {
    id: 'diwali-home',
    date: '2026-11-08',
    title: 'Diwali at home',
    story: 'A rangoli at the door, festive clothes, and home.',
    photo: photo('2026-11-08-b17021'),
    caption: 'home',
  },
]

/** Which events appear in the "Put us in order" game. The game shuffles them. */
export const orderUpEventIds: string[] = ['wedding', 'mysore', 'paris', 'alps', 'dubai', 'singapore']
