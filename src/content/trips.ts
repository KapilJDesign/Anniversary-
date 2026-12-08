import type { Trip } from './types'
import { photo } from './photo'

/**
 * Chapter 6 — "The adventures we’ve had", and the places used by the "Where were we?" game.
 * Latitude/longitude pins the place on the map (search "<place> coordinates").
 * Photos, dates and places are real; the words are a starting point to replace with your stories.
 * `highlights` (small handwritten facts like "Best meal") is optional.
 */
export const trips: Trip[] = [
  {
    id: 'paris',
    place: { id: 'paris', name: 'Paris', region: 'France', lat: 48.8566, lng: 2.3522 },
    when: '2018-12',
    title: 'Paris in winter',
    photo: photo('2018-12-02-e5cb5b'),
    story: 'The Louvre’s glass pyramid, the Seine, and the Eiffel Tower at the end of a long walk. Winter coats all round.',
  },
  {
    id: 'barcelona',
    place: { id: 'barcelona', name: 'Barcelona', region: 'Spain', lat: 41.3874, lng: 2.1686 },
    when: '2018-12',
    title: 'Looking up in Barcelona',
    photo: photo('2018-12-09-27896a'),
    story: 'Sagrada Família rising behind us, and an afternoon of craning our necks at Gaudí’s details.',
  },
  {
    id: 'mysore',
    place: { id: 'mysore', name: 'Mysore', region: 'Karnataka, India', lat: 12.2958, lng: 76.6394 },
    when: '2018-03',
    title: 'A day at the palace',
    photo: photo('2018-03-31-4ae0d1'),
    story: 'The palace behind us, bright sunshine, and a long walk around its grounds.',
  },
  {
    id: 'alps',
    place: { id: 'alps', name: 'The Alps', region: 'Europe', lat: 46.55, lng: 8.0 },
    when: '2019-04',
    title: 'Snow in April',
    photo: photo('2019-04-21-381ee8'),
    story: 'Snow-covered peaks, thick jackets, and a cable car to the top.',
  },
  {
    id: 'dubai',
    place: { id: 'dubai', name: 'Dubai', region: 'United Arab Emirates', lat: 25.2048, lng: 55.2708 },
    when: '2022-10',
    title: 'Glass and sky',
    photo: photo('2022-10-16-07f146'),
    story: 'A skyline of glass towers, seen from a very high floor.',
  },
  {
    id: 'singapore',
    place: { id: 'singapore', name: 'Singapore', region: 'Singapore', lat: 1.2903, lng: 103.8519 },
    when: '2023-01',
    title: 'The Merlion and a cruise',
    photo: photo('2023-01-15-aacfdb'),
    story: 'A half-lion, half-fish on the waterfront, and then out to sea on a cruise ship.',
  },
]
