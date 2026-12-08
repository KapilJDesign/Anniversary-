/**
 * Site-wide settings. Start here.
 * Everything that is personal and not a photo/story/question lives in this file.
 */
import { asset } from '@/lib/asset'

export const site = {
  title: 'Our Little Universe',
  tagline: 'Just you. Me. And all our memories.',
  subtitle: 'A journey through everything that makes us, us.',

  /** Your first name, used to sign letters. */
  from: 'Kapil',
  /** Her first name (optional). Leave '' to just say "you". */
  to: '',

  /** The day you celebrate (read from your wedding photos: 10 December 2017). Used for "Happy 9th anniversary". */
  anniversaryDate: '2017-12-10',

  /**
   * While true, a small "Sample content" tag is shown on every screen and missing photos show
   * helpful placeholders. Set to false when all real content is in.
   */
  sampleMode: true,

  welcome: {
    /** The polaroid that "develops" on the first screen. */
    photo: asset('/photos/library/2017-12-10-d86cca.jpg'),
    /** Handwritten on the polaroid. Keep it short. */
    caption: 'a little something for you',
  },

  /** Optional music toggle. Put an mp3 at this path; if it is missing the toggle hides itself. */
  music: {
    src: asset('/media/music/our-song.mp3'),
    title: 'Our song',
  },

  /** Optional video message in the last chapter. Put an mp4 at this path. */
  video: {
    src: asset('/media/video/message.mp4'),
    poster: asset('/photos/us/video-poster.jpg'),
  },

  /**
   * Optional voice message in the last chapter: record it on your phone (Voice Memos) and save the
   * file at this path. It appears like a voice note, and the letter above it is the transcript.
   */
  voice: {
    src: asset('/media/audio/message.m4a'),
    title: 'A message from me',
  },

  /** The one photo you consider most meaningful. Revealed at the very end. */
  finalPhoto: {
    src: asset('/photos/library/2026-11-08-b17021.jpg'),
    alt: 'The two of us at home on Diwali',
    caption: 'home, with you',
  },

  /**
   * Games she must finish (not win) before the last chapter opens.
   * Remove an id to make it optional.
   */
  finaleRequires: [
    'where-were-we',
    'who-remembers',
    'zoom',
    'guess-year',
    'order-up',
    'know-me',
    'comfort-of-us',
  ],
} as const

export type Site = typeof site
