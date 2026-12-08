import { Suspense, lazy } from 'react'
import App from './App'
import { useRoute } from './hooks/useRoute'

// A photo picker for you, not for her: it only exists on the dev server and is removed from the build.
const LibraryPicker = import.meta.env.DEV ? lazy(() => import('./chapters/LibraryPicker')) : null

export default function Root() {
  const { segments } = useRoute()
  if (LibraryPicker && segments[0] === 'library') {
    return (
      <Suspense fallback={null}>
        <LibraryPicker />
      </Suspense>
    )
  }
  return <App />
}
