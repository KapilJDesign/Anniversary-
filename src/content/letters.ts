/**
 * Chapter 7 — "Things I don’t say enough" and Chapter 8 — "To be continued…".
 * The most personal words on the site. Be specific rather than generic.
 * This is SAMPLE content: replace it with your own.
 */
import type { OpenWhenLetter } from './types'

export const notesIntro =
  'I’m better at jokes than at saying these out loud. So here they are, written down, where I can’t chicken out.'

/** "Reasons I love you" — one card at a time. 10–20 works well. Specific beats generic. */
export const reasons: string[] = [
  'The way you hum when you think nobody’s listening.',
  'You read the last page of a book first, and still cry at the end.',
  'You remember the name of everyone’s dog and none of their owners.',
  'The face you make when the food finally arrives.',
  'You make every place feel like we’ve already been there before.',
  'You still laugh at my jokes. Even the ones that don’t deserve it.',
  'The way you say “we” when you talk about the future.',
  'You’re kind to waiters, to strangers, and to me on my worst days.',
  'You hold my hand on take-off, even though you’re the braver one.',
  'You turn any rainy day into an adventure.',
  'You make a house feel like a home.',
  'After all this time, you’re still the first person I want to tell everything to.',
]

/** Digital "open when" letters. Each completes the sentence "Open when…". */
export const openWhen: OpenWhenLetter[] = [
  {
    id: 'miss-me',
    when: 'you miss me',
    body:
      'I’m closer than it feels. Close your eyes and think of the last time we laughed until it hurt. Stay there for a minute. Then text me, because I’ll answer faster than you expect.',
  },
  {
    id: 'bad-day',
    when: 'you’re having a bad day',
    body:
      'Breathe. It’s one day, and you have survived every worst one so far. I was there for most of them. You’re allowed to be tired. You’re not allowed to be alone in it. Call me, or let me bring takeaway.',
  },
  {
    id: 'need-a-laugh',
    when: 'you need a laugh',
    body:
      'Remember the tuk-tuk. Remember my haircut. Remember me saying “I know exactly where we are”. I did not. Neither of us did. We still got the best dinner of the year.',
  },
  {
    id: 'first-days',
    when: 'you want to remember our first days',
    short: 'you miss our first days',
    body:
      'We were so nervous and so sure at the same time. I thought I couldn’t possibly love you more than I did back then. I was wrong. I keep being wrong about that, and it’s my favourite mistake.',
  },
  {
    id: 'reminder',
    when: 'you need a reminder of how much I love you',
    short: 'you need a reminder',
    body: 'More than the last time you asked. Less than I will tomorrow.',
  },
]

/**
 * The final letter, revealed paragraph by paragraph. The sign-off name comes from `site.from`.
 * These are the words from the recorded message. If you record it, say it just like this.
 */
export const finalLetter = {
  greeting: 'My love,',
  paragraphs: [
    'We’ve been together for nine years now, and we have changed. As individuals, and as a couple.',
    'There are so many more years ahead of us, and I know we will be stronger.',
    'I’m so proud of you, and so proud to have you in my life.',
    'Next year, we definitely want to have this sweet little family of ours. And we would love it to be nothing but love.',
    'I’m sorry for all the troubles I’ve caused. I’m sure I’ll do better.',
    'Happy anniversary.',
  ],
  signOff: 'Forever yours,',
}

/** A short letter to yourselves, shown at the very end. */
export const futureLetter = {
  greeting: 'Dear us, five years from now,',
  paragraphs: [
    'I hope we still have the blanket. I hope the takeaway place still knows our order.',
    'I hope we’ve been to at least four places on the list, and argued about the rest.',
    'I hope you still laugh before the punchline. Whatever has changed, I hope the table is still a little wobbly, and that we’re still saving it for each other.',
  ],
}
