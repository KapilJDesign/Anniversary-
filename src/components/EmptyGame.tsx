import { Button } from './Button'

/** Shown instead of a game that has no rounds yet (for example, every photo id was removed). */
export function EmptyGame({ file, onExit }: { file: string; onExit: () => void }) {
  return (
    <div className="px-5 pt-10 text-center">
      <p className="font-serif text-[1.4rem] italic leading-snug text-fg-soft">This game has no rounds yet.</p>
      <p className="mt-2 text-[0.9375rem] text-fg-soft">Add some in src/content/{file}.</p>
      <Button className="mt-6" onClick={onExit}>
        Back to games
      </Button>
    </div>
  )
}
