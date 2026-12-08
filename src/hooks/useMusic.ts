import { createContext, useContext } from 'react'

export interface MusicApi {
  /** null until we know whether the song file exists. */
  available: boolean | null
  playing: boolean
  toggle: () => void
  /**
   * Asks for quiet while a voice or video message plays. Each player passes its own name, and the song
   * only comes back once every player that asked has let go.
   */
  suspend: (player?: string) => void
  /** Lets go of that request. The song returns when nobody is holding it, if it was playing. */
  resume: (player?: string) => void
}

export const MusicContext = createContext<MusicApi | null>(null)

export function useMusic(): MusicApi {
  const context = useContext(MusicContext)
  if (!context) throw new Error('useMusic must be used inside <MusicProvider>')
  return context
}
