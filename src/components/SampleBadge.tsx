import { site } from '@/config/site'

/** Reminder (while `sampleMode` is on) that the words and photos are still placeholders. */
export function SampleBadge() {
  if (!site.sampleMode) return null
  return (
    <div className="pointer-events-none fixed end-2 top-[calc(env(safe-area-inset-top)+3.4rem)] z-40">
      <span className="rounded-full bg-burgundy/90 px-2.5 py-0.5 font-sans text-[0.6875rem] font-medium text-paper shadow-lg backdrop-blur">
        Sample content
      </span>
    </div>
  )
}
