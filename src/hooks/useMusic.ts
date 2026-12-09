import { createContext, useContext } from 'react'

export interface MusicApi {
  /** null until we know whether the song file exists. */
  available: boolean | null
  playing: boolean
  toggle: () => void
}

export const MusicContext = createContext<MusicApi | null>(null)

export function useMusic(): MusicApi {
  const context = useContext(MusicContext)
  if (!context) throw new Error('useMusic must be used inside <MusicProvider>')
  return context
}
