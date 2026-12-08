import type { LocationQuestion, PhotoQuestion, YearQuestion } from './types'
import { photo } from './photo'

/**
 * The photo-based games. Photos and dates are real (read from your photos), and the answers are
 * things you can see in the picture, so they are true as written. Edit the wording freely.
 * `focus` is where the subject sits in the photo (0–100, from the top-left) and `zoom` is how
 * far in to start; open the game to check the crop looks right.
 */

/* ---------------------------------------------------------------------------------------------
 * Where were we?  (trips come from trips.ts)
 * level 1 = full photo · 2 = cropped · 3 = zoomed in · 4 = clue only. Rounds play easiest first.
 * ------------------------------------------------------------------------------------------- */
export const locationQuestions: LocationQuestion[] = [
  {
    id: 'loc-paris',
    tripId: 'paris',
    level: 1,
    clue: 'A glass pyramid, a river, and a very tall iron tower.',
    funny: 'Paris, December 2018. Winter coats and cold cheeks, and a tower we couldn’t stop looking at.',
  },
  {
    id: 'loc-singapore',
    tripId: 'singapore',
    level: 1,
    clue: 'A half-lion, half-fish statue spouting water.',
    funny: 'Singapore, January 2023. One half-lion, half-fish, and a cruise ship just around the corner.',
  },
  {
    id: 'loc-mysore',
    tripId: 'mysore',
    level: 2,
    focus: { x: 62, y: 36 },
    zoom: 2,
    clue: 'A palace that is lit by thousands of bulbs on Sundays.',
    funny: 'Mysore, March 2018. A palace this big deserves a proper walk around it.',
  },
  {
    id: 'loc-barcelona',
    tripId: 'barcelona',
    level: 3,
    focus: { x: 62, y: 22 },
    zoom: 3.4,
    clue: 'Gaudí never got to finish this one.',
    funny: 'Barcelona, December 2018. We spent most of the day looking up.',
  },
  {
    id: 'loc-dubai',
    tripId: 'dubai',
    level: 3,
    focus: { x: 40, y: 32 },
    zoom: 3.2,
    clue: 'The tallest building in the world is somewhere in this picture.',
    funny: 'Dubai, October 2022. We were a lot higher up than we look.',
  },
  {
    id: 'loc-alps',
    tripId: 'alps',
    level: 4,
    photo: photo('2019-04-20-9f7ab6'),
    focus: { x: 92, y: 54 },
    zoom: 5,
    clue: 'Snow in April, and a cable car to the top.',
    funny: 'The Alps, April 2019. Snow on the peaks, and thick jackets for us.',
  },
]

/* ---------------------------------------------------------------------------------------------
 * Who remembers this better?  "What was happening here?"
 * ------------------------------------------------------------------------------------------- */
export const memoryQuestions: PhotoQuestion[] = [
  {
    id: 'mem-holi',
    photo: photo('2022-03-20-889ce5'),
    prompt: 'What was happening here?',
    options: ['Holi', 'Diwali', 'A birthday party', 'A dance class'],
    answer: 'Holi',
    hint: 'Look at our faces.',
    reveal: 'Holi, March 2022. Pink faces, big grins, and colour in places we didn’t expect.',
  },
  {
    id: 'mem-diwali',
    photo: photo('2026-11-08-08db68'),
    prompt: 'What were we celebrating?',
    options: ['Diwali', 'Holi', 'Navratri', 'A housewarming'],
    answer: 'Diwali',
    hint: 'Look at the floor.',
    reveal: 'Diwali, November 2026. A rangoli at the door and festive clothes, at home.',
  },
  {
    id: 'mem-sunflowers',
    photo: photo('2021-07-26-33771d'),
    prompt: 'Where are we standing?',
    options: ['A field of sunflowers', 'A tea garden', 'A lavender farm', 'A rice paddy'],
    answer: 'A field of sunflowers',
    reveal: 'A field of sunflowers, July 2021. All of them facing the sun, and us right in the middle.',
  },
  {
    id: 'mem-boxes',
    photo: photo('2022-07-09-a9b605'),
    prompt: 'What is all that behind us?',
    options: ['Moving boxes', 'A shop display', 'A warehouse sale', 'Gift hampers'],
    answer: 'Moving boxes',
    reveal: 'Moving boxes, July 2022. The last big stack before everything started to feel like home.',
  },
  {
    id: 'mem-cruise',
    photo: photo('2023-01-17-d8ef02'),
    prompt: 'Where are we?',
    options: ['On a cruise ship', 'On a ferry', 'At a theme park', 'At an airport'],
    answer: 'On a cruise ship',
    hint: 'Look at the lights above us.',
    reveal: 'On a cruise ship, January 2023, with the sea just beyond the railing.',
  },
  {
    id: 'mem-car',
    photo: photo('undated-39e5c4'),
    prompt: 'What was the occasion?',
    options: ['A new car', 'A birthday', 'A road trip', 'A wedding'],
    answer: 'A new car',
    reveal: 'A new car. We posed for the photo before it had a single scratch.',
  },
]

/* ---------------------------------------------------------------------------------------------
 * Zoom into the memory. `focus` + `zoom` pick the tiny area shown first.
 * ------------------------------------------------------------------------------------------- */
export const zoomQuestions: PhotoQuestion[] = [
  {
    id: 'zoom-eiffel',
    photo: photo('2018-12-02-e5cb5b'),
    focus: { x: 49, y: 14 },
    zoom: 3.2,
    prompt: 'Which city is this?',
    options: ['Paris', 'London', 'Barcelona', 'Dubai'],
    answer: 'Paris',
    reveal: 'Paris, December 2018. The Eiffel Tower, standing tall behind us.',
  },
  {
    id: 'zoom-merlion',
    photo: photo('2023-01-15-aacfdb'),
    focus: { x: 44, y: 22 },
    zoom: 3.4,
    prompt: 'Which city is this?',
    options: ['Singapore', 'Dubai', 'Mysore', 'London'],
    answer: 'Singapore',
    reveal: 'Singapore, January 2023. The Merlion, mid-spout.',
  },
  {
    id: 'zoom-sagrada',
    photo: photo('2018-12-09-27896a'),
    focus: { x: 62, y: 22 },
    zoom: 3.8,
    prompt: 'Which landmark is behind us?',
    options: ['Sagrada Família', 'Notre-Dame', 'Mysore Palace', 'Big Ben'],
    answer: 'Sagrada Família',
    reveal: 'Sagrada Família, Barcelona. We could have looked at the details all week.',
  },
  {
    id: 'zoom-big-ben',
    photo: photo('undated-872aea'),
    focus: { x: 65, y: 23 },
    zoom: 3.6,
    prompt: 'What is this tower?',
    options: ['Big Ben', 'The Eiffel Tower', 'Burj Khalifa', 'The Merlion'],
    answer: 'Big Ben',
    reveal: 'Big Ben, London. Right by the river, and right behind us.',
  },
  {
    id: 'zoom-sunflowers',
    photo: photo('2021-07-26-33771d'),
    focus: { x: 74, y: 74 },
    zoom: 3.4,
    prompt: 'What are we standing in?',
    options: ['Sunflowers', 'Marigolds', 'Mustard fields', 'Tulips'],
    answer: 'Sunflowers',
    reveal: 'Sunflowers, July 2021. Every single one facing the camera.',
  },
]

/* ---------------------------------------------------------------------------------------------
 * Guess the year. The years come from the photos themselves. Four options are built
 * automatically around the right year.
 * ------------------------------------------------------------------------------------------- */
export const yearQuestions: YearQuestion[] = [
  {
    id: 'year-wedding',
    photo: photo('2017-12-10-d86cca'),
    year: 2017,
    reveal: '2017. Garlands, golden lights and the very start of us.',
  },
  {
    id: 'year-paris',
    photo: photo('2018-12-02-e5cb5b'),
    year: 2018,
    reveal: '2018. Paris in December, and a coat for every occasion.',
  },
  {
    id: 'year-alps',
    photo: photo('2019-04-20-9f7ab6'),
    year: 2019,
    reveal: '2019. Snow in April, high up in the Alps.',
  },
  {
    id: 'year-sunflowers',
    photo: photo('2021-07-26-33771d'),
    year: 2021,
    reveal: '2021. Sunflowers as far as we could see.',
  },
  {
    id: 'year-dubai',
    photo: photo('2022-10-16-07f146'),
    year: 2022,
    reveal: '2022. Dubai, from a very high balcony.',
  },
  {
    id: 'year-singapore',
    photo: photo('2023-01-15-aacfdb'),
    year: 2023,
    reveal: '2023. Singapore, with a cruise waiting just around the corner.',
  },
]
