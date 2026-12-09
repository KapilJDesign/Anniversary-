export type Mood = 'paper' | 'night'

export interface Chapter {
  id: string
  title: string
  /** Short name for tight spaces (the constellation menu). */
  short: string
  /** One line shown in the chapter menu. */
  blurb: string
  mood: Mood
  /**
   * Leaves the chapter out for now: it disappears from the menu and the progress line, and its games
   * disappear too. Delete the line to bring it back (see "Hide or show a chapter" in the README).
   */
  hidden?: boolean
}

/** Every chapter, in order. The id is also the first part of the URL hash (#/story). */
const allChapters: Chapter[] = [
  {
    id: 'welcome',
    title: 'The invitation',
    short: 'Invitation',
    blurb: 'Where it begins.',
    mood: 'night',
  },
  {
    id: 'story',
    title: 'Once upon a time',
    short: 'Our story',
    blurb: 'How we got here, one moment at a time.',
    mood: 'paper',
  },
  {
    id: 'memories',
    title: 'Remember this?',
    short: 'Memories',
    blurb: 'Tap a photo. See if you remember first.',
    mood: 'paper',
  },
  {
    id: 'games',
    title: 'How well do you remember us?',
    short: 'Games',
    blurb: 'A few little games, built from real days.',
    mood: 'paper',
  },
  {
    id: 'world',
    title: 'Our little world',
    short: 'Our world',
    blurb: 'Comfort food, inside jokes and lazy Sundays.',
    mood: 'paper',
    // Hidden for now, until its words are replaced with your own.
    hidden: true,
  },
  {
    id: 'adventures',
    title: 'The adventures we’ve had',
    short: 'Adventures',
    blurb: 'Places we’ve been, and places we still owe ourselves.',
    mood: 'paper',
  },
  {
    id: 'notes',
    title: 'Things I don’t say enough',
    short: 'Notes',
    blurb: 'A slower chapter. Read it when you’re ready.',
    mood: 'night',
  },
  {
    id: 'finale',
    title: 'To be continued…',
    short: 'Finale',
    blurb: 'The last page, for when the games are done.',
    mood: 'night',
  },
]

/** The chapters she can see. Anything marked `hidden` is skipped everywhere: menu, progress line and "Up next". */
export const chapters: Chapter[] = allChapters.filter((chapter) => !chapter.hidden)

export const chapterIndex = (id: string): number => chapters.findIndex((c) => c.id === id)
