import { createContext, useContext } from 'react'

export interface GameScroll {
  scrollToTop: () => void
}

export const GameScrollContext = createContext<GameScroll>({ scrollToTop: () => {} })

export const useGameScroll = (): GameScroll => useContext(GameScrollContext)
