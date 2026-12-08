import { useState } from 'react'
import { X } from 'lucide-react'
import { usePersistFailed } from '@/hooks/useProgress'

/** Appears only if the browser refuses to store her progress (private browsing, a full disk). */
export function SaveNotice() {
  const failed = usePersistFailed()
  const [dismissed, setDismissed] = useState(false)
  if (!failed || dismissed) return null

  return (
    <div
      role="status"
      data-mood="night"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[60] mx-auto flex max-w-[30rem] items-start gap-2 rounded-2xl bg-night py-3 ps-4 pe-2 text-cream shadow-lift"
    >
      <p className="flex-1 text-[0.9375rem] leading-snug">
        This browser isn’t letting me save your progress (private browsing, maybe). Keep this tab open and you won’t lose your place.
      </p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
        className="grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-cream/10"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </div>
  )
}
