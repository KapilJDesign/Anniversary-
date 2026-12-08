import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { X } from 'lucide-react'
import { GameScrollContext } from '@/hooks/useGameScroll'
import { useScrollLock } from '@/hooks/useScrollLock'

interface GameShellProps {
  title: string
  onClose: () => void
  children: ReactNode
}

/** A full-screen page for one game. It has its own scroll, and a clear way out. */
export function GameShell({ title, onClose, children }: GameShellProps) {
  const scroller = useRef<HTMLDivElement>(null)
  useScrollLock(true)

  const scrollToTop = useCallback(() => {
    scroller.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])
  const context = useMemo(() => ({ scrollToTop }), [scrollToTop])

  // Move focus into the game, and give it back to whatever opened it when the game closes.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    scroller.current?.focus({ preventScroll: true })
    return () => opener?.focus?.({ preventScroll: true })
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <motion.div
      ref={scroller}
      data-mood="paper"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-surface text-fg outline-none"
      layoutScroll
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ type: 'spring', damping: 34, stiffness: 320 }}
    >
      <div className="mx-auto flex min-h-dvh w-full max-w-[34rem] flex-col pb-[calc(env(safe-area-inset-bottom)+2rem)]">
        <div className="sticky top-0 z-20 flex h-14 items-center justify-between bg-surface/85 px-3 pt-[env(safe-area-inset-top)] backdrop-blur-md">
          <p className="ps-2 font-sans text-[0.9375rem] font-semibold text-fg">{title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close game"
            className="grid size-11 place-items-center rounded-full text-fg transition-colors hover:bg-fg/10"
          >
            <X className="size-6" aria-hidden="true" />
          </button>
        </div>
        <GameScrollContext value={context}>{children}</GameScrollContext>
      </div>
    </motion.div>
  )
}
