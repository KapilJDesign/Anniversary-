import { asset } from '@/lib/asset'

/**
 * Shorthand for a photo in the imported library (see `npm run photos:library`).
 *   photo('2017-12-10-d86cca')  →  '/photos/library/2017-12-10-d86cca.jpg'
 * To see every photo and copy its id, run the dev server and open  #/library
 */
export const photo = (id: string): string => asset(`/photos/library/${id}.jpg`)
