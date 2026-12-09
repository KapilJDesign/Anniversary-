/**
 * Chapter 7 — "Things I don’t say enough" and Chapter 8 — "To be continued…".
 * The most personal words on the site: your own, tidied up from what you dictated. Edit them freely.
 */
import type { OpenWhenLetter } from './types'

export const notesIntro =
  'I’m better at jokes than at saying these out loud. So here they are, written down, where I can’t chicken out.'

/**
 * "Reasons I love you" — one card at a time, in your own words. 10–20 works well.
 * Each thought gets its own card so it has room to land.
 */
export const reasons: string[] = [
  'I really admire you. Your ability, your grit, the way you focus.',
  'You have such a high level of integrity and ethics.',
  'You’re my North Star. I look at you, and I decide how I should be in life.',
  'I’m a proud husband. I’m extremely proud of you, and of everything you have achieved.',
  'I know the sky is the limit for you.',
  'You complement me in ways I could never think of.',
  'Life is easy only because you are with me.',
  'I truly believe I’m lucky to have you in my life.',
  'I always want to take care of you. I might not have said it enough.',
  'I don’t like to see tears in your eyes.',
  'I love you. I haven’t said that enough.',
]

/**
 * Digital "open when" letters. Each completes the sentence "Open when…".
 * Leave a blank line between paragraphs.
 */
export const openWhen: OpenWhenLetter[] = [
  {
    id: 'bad-day',
    when: 'you’re having a bad day',
    body: `
      Take a slow breath. Let the day be heavy for a little while, then put it down.

      Look at how far you have come. What you have achieved in life is already a dream come true for the person you were when you first started working. And I know you have everything it takes to achieve whatever you set out to.

      You don’t have to fix anything tonight. Just rest. I’m proud of you, and I’m right here.
    `,
  },
  {
    id: 'need-a-laugh',
    when: 'you need a laugh',
    body: `
      Do you remember how I pose every single time I shop? And you laugh. You wonder how someone can be as self-centered as me, and then you laugh at my pettiness anyway.

      I know, I’m ridiculous. But if that’s what gets me your laugh, I will happily pose all day.
    `,
  },
  {
    id: 'first-days',
    when: 'you want to remember our first days',
    short: 'you miss our first days',
    body: `
      Remember how nervous you were, with all those questions? And there I was, delusional, assuming you were with me completely.

      And then, after all that time, you said no.

      The best thing that ever happened to me was you saying no. Thank you for that.
    `,
  },
  {
    id: 'reminder',
    when: 'you need a reminder of how much I love you',
    short: 'you need a reminder',
    body: 'More than the last time you asked. Less than I will tomorrow.',
  },
]

/** The final letter, revealed paragraph by paragraph. The sign-off name comes from `site.from`. */
export const finalLetter = {
  greeting: 'Hey, my love,',
  paragraphs: [
    'We’ve been together for nine years. It feels like a blink and a lifetime at the same time, and I still can’t get over how much we have been through.',
    'We bought a car. We learned to drive. We built Design Solace, and we were business partners like no other couple. We built a house, our dream home, a happy place for us. We travelled the world.',
    'And through all of it, you managed to survive someone like me. I don’t know how you do it, and I am so grateful that you do.',
    'You helped me transform my career. You changed my life. Whatever I am today, you are a big part of it.',
    'Whenever things feel heavy, look at everything we have already done. There are more than enough reasons for us to be happy. So let’s not be sad.',
    'I know there is a beautiful chapter waiting for us, and I know we will walk into it stronger. We will be a beautiful family. We will welcome our newest family member with our hearts wide open, and we will be extremely caring, loving parents.',
    'I love you, a lot. Let’s be together in this journey, the way we have been in everything else.',
  ],
  signOff: 'Forever yours,',
}
