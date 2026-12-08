import type { Place, QuickRound } from './types'
import { photo } from './photo'

/**
 * "Quick, where?" — ten photos, a few seconds each. She names the place before the bar runs out.
 *
 * Places: every round's answer is one of these, and the wrong options are picked from the rest,
 * so keep at least four. Latitude and longitude put the pin on the map at the end.
 * Rounds play in this order (easy and iconic first, trickier later). To add one: pick a photo in
 * the dev server at #/library, copy its id into `photo('…')`, and give it a `placeId` from below.
 */
export const quickPlaces: Place[] = [
  { id: 'london', name: 'London', region: 'England', lat: 51.5074, lng: -0.1278 },
  { id: 'paris', name: 'Paris', region: 'France', lat: 48.8566, lng: 2.3522 },
  { id: 'venice', name: 'Venice', region: 'Italy', lat: 45.4408, lng: 12.3155 },
  { id: 'dubai', name: 'Dubai', region: 'United Arab Emirates', lat: 25.2048, lng: 55.2708 },
  { id: 'barcelona', name: 'Barcelona', region: 'Spain', lat: 41.3874, lng: 2.1686 },
  { id: 'singapore', name: 'Singapore', region: 'Singapore', lat: 1.2903, lng: 103.8519 },
  { id: 'alps', name: 'The Alps', region: 'Europe', lat: 46.55, lng: 8.0 },
  { id: 'mysore', name: 'Mysore', region: 'Karnataka, India', lat: 12.2958, lng: 76.6394 },
  { id: 'rajasthan', name: 'Rajasthan', region: 'India', lat: 26.3, lng: 73.02 },
  { id: 'himachal', name: 'Himachal', region: 'Himachal Pradesh, India', lat: 32.24, lng: 77.19 },
]

export const quickRounds: QuickRound[] = [
  {
    id: 'quick-london',
    photo: photo('undated-59945d'),
    placeId: 'london',
    line: 'Big Ben, and the Houses of Parliament right behind us.',
  },
  {
    id: 'quick-paris',
    photo: photo('2018-12-02-000128'),
    placeId: 'paris',
    when: '2018-12',
    line: 'The glass pyramid, a very good hat, and a cold afternoon.',
  },
  {
    id: 'quick-venice',
    photo: photo('2019-04-27-68fe6c'),
    placeId: 'venice',
    when: '2019-04',
    line: 'Gondolas, canals, and a very blue sky.',
  },
  {
    id: 'quick-dubai',
    photo: photo('2022-10-14-817048'),
    placeId: 'dubai',
    when: '2022-10',
    line: 'The whole city, from a very high floor.',
  },
  {
    id: 'quick-barcelona',
    photo: photo('2018-12-09-1c7827'),
    placeId: 'barcelona',
    when: '2018-12',
    line: 'A beach in December, and just enough sun.',
  },
  {
    id: 'quick-singapore',
    photo: photo('2023-01-14-fff319'),
    placeId: 'singapore',
    when: '2023-01',
    line: 'Sunset by the water, and not a care in the world.',
  },
  {
    id: 'quick-alps',
    photo: photo('2019-04-19-a71ac5'),
    placeId: 'alps',
    when: '2019-04',
    line: 'Snow on the peaks, and a valley that looks painted.',
  },
  {
    id: 'quick-mysore',
    photo: photo('2018-03-30-f2f1f4'),
    placeId: 'mysore',
    when: '2018-03',
    line: 'A Gothic cathedral with tall spires, not far from the palace.',
  },
  {
    id: 'quick-rajasthan',
    photo: photo('2022-12-27-1fa812'),
    placeId: 'rajasthan',
    when: '2022-12',
    line: 'Sandstone, sunshine, and a fort that has seen it all.',
  },
  {
    id: 'quick-himachal',
    photo: photo('2022-05-01-d2c4a2'),
    placeId: 'himachal',
    when: '2022-05',
    line: 'Carved wood, pine trees and mountain air.',
  },
]
