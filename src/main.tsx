import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Root from './Root'
import { resetProgress, updateProgress } from './hooks/useProgress'

// Handy for you, not for her:
//   ?preview  unlocks every chapter so you can look around without playing the games
//   ?reset    clears saved progress on this device
const params = new URLSearchParams(window.location.search)
if (params.has('reset')) resetProgress(false)
if (params.has('preview')) updateProgress((p) => ({ ...p, unlockAll: true }))
if (params.has('reset') || params.has('preview')) {
  history.replaceState(history.state, '', window.location.pathname + window.location.hash)
}

if (import.meta.env.DEV) {
  import('./content/validate').then((m) => m.validateContent())
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
