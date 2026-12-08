import type {
  ChoiceQuestion,
  ResultTier,
  SentenceQuestion,
  TruthsQuestion,
  WhoQuestion,
} from './types'

/**
 * The habit-and-personality games live here (the photo-based games are in photoQuestions.ts).
 * Add a question by copying one block and editing it.
 * This is SAMPLE content: replace it with your own.
 */

/* ---------------------------------------------------------------------------------------------
 * How well do you know me?  "me" = you (the author), "you" = her.
 * ------------------------------------------------------------------------------------------- */
export const whoQuestions: WhoQuestion[] = [
  {
    id: 'who-ready',
    prompt: 'Who takes longer to get ready?',
    answer: 'me',
    reveal: 'Me. Forty minutes, mostly spent choosing a shirt I wore yesterday.',
  },
  {
    id: 'who-extra-food',
    prompt: 'Who orders extra food “just in case”?',
    answer: 'you',
    reveal: 'You. And then you help me finish mine.',
  },
  {
    id: 'who-asleep',
    prompt: 'Who falls asleep first during a movie?',
    answer: 'me',
    reveal: 'Me, usually before the opening credits are over. You tell me the ending in the morning.',
  },
  {
    id: 'who-plans',
    prompt: 'Who plans the trips more enthusiastically?',
    answer: 'you',
    reveal: 'You, with spreadsheets. Mine are always “let’s see when we get there”.',
  },
  {
    id: 'who-five-minutes',
    prompt: 'Who says “five more minutes” and means thirty?',
    answer: 'me',
    reveal: 'Me. Occasionally forty-five. You wait anyway.',
  },
  {
    id: 'who-lost',
    prompt: 'Who forgets where they put their keys?',
    answer: 'me',
    reveal: 'Me. They are always in the pocket I checked first.',
  },
  {
    id: 'who-cry',
    prompt: 'Who cries first at a film?',
    answer: 'me',
    reveal: 'Me. Always me. You hand me a tissue without looking away from the screen.',
  },
  {
    id: 'who-right',
    prompt: 'Who is right more often?',
    answer: 'you',
    reveal: 'You. Please don’t tell anyone I said so.',
  },
]

/* ---------------------------------------------------------------------------------------------
 * The Comfort of Us. `label` is what gets written on the notebook page afterwards.
 * ------------------------------------------------------------------------------------------- */
export const comfortQuestions: ChoiceQuestion[] = [
  {
    id: 'comfort-movie',
    label: 'Comfort movie',
    prompt: 'What’s our comfort movie?',
    options: ['Jab We Met', 'Before Sunrise', 'Yeh Jawaani Hai Deewani', 'La La Land'],
    answer: 'Jab We Met',
    reveal: 'Jab We Met. We know every line, and we still say the good ones out loud.',
  },
  {
    id: 'comfort-series',
    label: 'Series we can rewatch',
    prompt: 'Which series can we rewatch without getting bored?',
    options: ['Friends', 'The Office', 'Modern Family', 'Brooklyn Nine-Nine'],
    answer: 'Friends',
    reveal: 'Friends. We’ve seen it so often we finish the jokes before the actors do.',
  },
  {
    id: 'comfort-takeaway',
    label: 'Takeaway order',
    prompt: 'What’s our favourite takeaway order?',
    options: [
      'Butter chicken and garlic naan',
      'Margherita pizza, extra cheese',
      'Hakka noodles and manchurian',
      'Dal makhani and jeera rice',
    ],
    answer: 'Butter chicken and garlic naan',
    reveal: 'Butter chicken and garlic naan. We always order one more naan than we need, and we always need it.',
  },
  {
    id: 'comfort-sunday',
    label: 'Lazy Sunday',
    prompt: 'What do we usually do on a lazy Sunday?',
    options: [
      'Late breakfast, then a film we’ve both seen',
      'A long walk with no destination',
      'Cook something ambitious and regret it',
      'Nothing, on purpose',
    ],
    answer: 'Late breakfast, then a film we’ve both seen',
    reveal: 'Late breakfast, then a film we’ve both seen. My favourite part of the week.',
  },
  {
    id: 'comfort-evening',
    label: 'Perfect evening in',
    prompt: 'What’s our ideal evening at home?',
    options: [
      'Blanket, takeaway, a rewatch',
      'Board games, slightly too competitive',
      'Music in the kitchen while one of us cooks',
      'Both on phones, but together',
    ],
    answer: 'Blanket, takeaway, a rewatch',
    reveal: 'Blanket, takeaway, a rewatch. No notes.',
  },
  {
    id: 'comfort-remote',
    label: 'The TV remote',
    prompt: 'Who controls the TV remote?',
    options: [
      'Me, officially',
      'You, unofficially',
      'Whoever gets there first',
      'Nobody, we both scroll for 40 minutes',
    ],
    answer: 'Nobody, we both scroll for 40 minutes',
    reveal: 'Nobody. We scroll for forty minutes and then put on Friends.',
  },
  {
    id: 'comfort-snack',
    label: 'Midnight snack',
    prompt: 'What’s our favourite midnight snack?',
    options: [
      'Maggi, with extra butter',
      'Ice cream straight from the tub',
      'Toast and whatever’s in the fridge',
      'Leftover takeaway, cold',
    ],
    answer: 'Maggi, with extra butter',
    reveal: 'Maggi. The only idea we have never, once, regretted.',
  },
  {
    id: 'comfort-escape',
    label: 'Our escape',
    prompt: 'What’s our go-to escape from the city?',
    options: [
      'A lake, anywhere with a lake',
      'The hills',
      'The beach, even in the rain',
      'Somewhere with a view and a very good breakfast',
    ],
    answer: 'A lake, anywhere with a lake',
    reveal: 'A lake. Preferably with a sunset, and no plan for dinner.',
  },
]

/* ---------------------------------------------------------------------------------------------
 * Two truths and a lie. Exactly one statement never happened.
 * ------------------------------------------------------------------------------------------- */
export const truthsQuestions: TruthsQuestion[] = [
  {
    id: 'truth-1',
    statements: [
      'We once took a six-hour bus in the wrong direction.',
      'You once finished my dessert and blamed the waiter.',
      'I once cooked a three-course dinner without burning anything.',
    ],
    lie: 2,
    reveal:
      'The third one. I’ve cooked one course, once, and we ordered the other two. The bus and the dessert are both completely true.',
  },
  {
    id: 'truth-2',
    statements: [
      'You cried at an advert for tea.',
      'We have been to the same café forty times and ordered the same thing every time.',
      'I once won an argument.',
    ],
    lie: 2,
    reveal: 'The last one, obviously. The tea advert was very moving, though.',
  },
  {
    id: 'truth-3',
    statements: [
      'We once danced in the kitchen at 2 a.m. to a song that wasn’t playing.',
      'You have never lost a board game on purpose.',
      'I have never, ever lost my keys.',
    ],
    lie: 2,
    reveal: 'The keys. They are in the pocket I checked first. Every single time.',
  },
]

/* ---------------------------------------------------------------------------------------------
 * Finish my sentence.
 * ------------------------------------------------------------------------------------------- */
export const sentenceQuestions: SentenceQuestion[] = [
  {
    id: 'sentence-takeaway',
    start: 'When we order takeaway, the first thing one of us says is…',
    options: [
      '“What are you having?”',
      '“Not that place again.”',
      '“I’ll just have a bite of yours.”',
      '“Let’s just cook.”',
    ],
    answer: '“I’ll just have a bite of yours.”',
    reveal: 'And somehow that bite is always half.',
  },
  {
    id: 'sentence-plans',
    start: 'The two words that ruin every plan are…',
    options: ['“Five minutes”', '“Nearly there”', '“Whatever’s fine”', '“Let’s see”'],
    answer: '“Nearly there”',
    reveal: 'We are never nearly there. We are usually lost.',
  },
  {
    id: 'sentence-good-day',
    start: 'I know it’s a good day when you…',
    options: [
      'hum while making tea',
      'say “one more episode”',
      'steal my hoodie',
      'laugh before the punchline',
    ],
    answer: 'laugh before the punchline',
    reveal: 'Every time. It’s why I keep telling the same jokes.',
  },
  {
    id: 'sentence-sunday',
    start: 'At 11 p.m. on a Sunday we are usually…',
    options: [
      'asleep on the sofa',
      'planning a trip we won’t take',
      'arguing about what to watch',
      'eating something we shouldn’t',
    ],
    answer: 'asleep on the sofa',
    reveal: 'And one of us wakes up at 2 a.m. and carries the blame to bed.',
  },
  {
    id: 'sentence-lost',
    start: 'If we ever get lost, you will…',
    options: [
      'ask for directions immediately',
      'say “trust the app”',
      'find a café and call it an adventure',
      'pretend you meant to come here',
    ],
    answer: 'find a café and call it an adventure',
    reveal: 'It has never once been a mistake.',
  },
]

/* ---------------------------------------------------------------------------------------------
 * Result messages, best first. `min` is the share of questions she got right (0–1).
 * Keep them kind: this is not an exam.
 * ------------------------------------------------------------------------------------------- */
export const results: Record<string, ResultTier[]> = {
  'where-were-we': [
    {
      min: 0.8,
      title: 'You remember every corner.',
      body: 'Every pin on that map is a day I’d happily live again. Thank you for taking me to all of them.',
    },
    {
      min: 0.5,
      title: 'Most of the map is yours.',
      body: 'A few places got a little blurry, which just means we’ll have to go back and make them sharper.',
    },
    {
      min: 0,
      title: 'We’ll need a second trip.',
      body: 'Not a single wrong answer matters. We’re simply overdue for more adventures worth remembering.',
    },
  ],
  'who-remembers': [
    {
      min: 0.8,
      title: 'You remember it better than I do.',
      body: 'Which is annoying, because I thought I’d be the one with the good memory. You always notice more.',
    },
    {
      min: 0.5,
      title: 'We remember it together.',
      body: 'You have the details, I have the feelings. Between us, it’s almost a whole memory.',
    },
    {
      min: 0,
      title: 'Good thing I’m here to remind you.',
      body: 'And good thing I took photos. I’ll tell you the whole story again whenever you like.',
    },
  ],
  zoom: [
    {
      min: 0.8,
      title: 'Sharp eyes.',
      body: 'You can spot us from a single pixel. I’m not sure whether that’s romantic or slightly terrifying.',
    },
    {
      min: 0.5,
      title: 'Nearly there.',
      body: 'Even the tiny details of our days are worth zooming in on.',
    },
    {
      min: 0,
      title: 'It all looks different up close.',
      body: 'Maybe that’s the point. There’s always more to notice in the days we think we know.',
    },
  ],
  'guess-year': [
    {
      min: 0.75,
      title: 'You have the whole timeline in your head.',
      body: 'I can’t keep track of which year was which, but I always know exactly how it felt.',
    },
    {
      min: 0.4,
      title: 'The years blur together.',
      body: 'That’s probably a good sign. It means they were all good ones.',
    },
    {
      min: 0,
      title: 'Time flies.',
      body: 'Which only means we should take more photos. And make a few more memories while we’re at it.',
    },
  ],
  'order-up': [
    {
      min: 0,
      title: 'That’s our story, in order.',
      body: 'Every step led to the next one, and I would take every one of them again.',
    },
  ],
  'know-me': [
    {
      min: 0.8,
      title: 'You know me far too well.',
      body: 'It’s a bit alarming. It’s also exactly why I trust you with the remote.',
    },
    {
      min: 0.5,
      title: 'Most of my secrets are out.',
      body: 'The rest I’ll tell you over takeaway.',
    },
    {
      min: 0,
      title: 'I’m full of surprises, apparently.',
      body: 'Good. After all this time, there should still be more to find out about each other.',
    },
  ],
  'comfort-of-us': [
    {
      min: 0.75,
      title: 'You know our little world better than anyone.',
      body: 'And honestly, I wouldn’t trade our lazy movie nights for anything.',
    },
    {
      min: 0.4,
      title: 'You know most of it.',
      body: 'The rest is small print, and I’ll happily remind you over takeaway.',
    },
    {
      min: 0,
      title: 'Plenty still to discover.',
      body: 'Which gives us a very good reason to keep staying in.',
    },
  ],
  'two-truths': [
    {
      min: 0.66,
      title: 'You can spot a lie from a mile away.',
      body: 'Which, as a husband, I find both impressive and a little worrying.',
    },
    {
      min: 0,
      title: 'Convincing, wasn’t I?',
      body: 'I’ve had a lot of practice. Mostly about the keys.',
    },
  ],
  'finish-sentence': [
    {
      min: 0.6,
      title: 'You finish my sentences.',
      body: 'You always have. Please never stop.',
    },
    {
      min: 0,
      title: 'We still have things to say.',
      body: 'Good. I’m not done talking to you yet.',
    },
  ],
  'piece-it-together': [
    {
      min: 0.75,
      title: 'Every piece back where it belongs.',
      body: 'You’ve always been good at putting things back together. Me included.',
    },
    {
      min: 0.4,
      title: 'A little help, and it’s whole again.',
      body: 'Which is how most good things get finished: with two people.',
    },
    {
      min: 0,
      title: 'Together, it all fits.',
      body: 'Nobody said it had to be done alone. I like the picture better with both of us in it.',
    },
  ],
  'quick-where': [
    {
      min: 0.8,
      title: 'Faster than my memory.',
      body: 'Barely a second each, and you knew almost every place. I had to check the album.',
    },
    {
      min: 0.5,
      title: 'The map is coming back to you.',
      body: 'A few of those blurred together. That’s what happens when you’ve been to a lot of places.',
    },
    {
      min: 0,
      title: 'We’ve been to so many places.',
      body: 'They blur together. Which only means we should go back for a proper look.',
    },
  ],
}
