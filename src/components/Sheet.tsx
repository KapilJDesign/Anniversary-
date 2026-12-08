import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useDragControls } from 'motion/react'
import { useScrollLock } from '@/hooks/useScrollLock'
import type { Mood } from '@/config/chapters'
import { cn } from '@/lib/cn'

interface SheetProps {
  open: boolean
  onClose: () => void
  /** Accessible name for the dialog. */
  label: string
  /** "sheet" slides up from the bottom; "full" covers the screen. */
  variant?: 'sheet' | 'full'
  mood?: Mood
  className?: string
  children: ReactNode
}

const FOCUSABLE = 'a[href],button:not([disabled]),textarea,input,select,[tabindex]:not([tabindex="-1"])'

/**
 * Accessible overlay: focus moves in and returns on close, Tab stays inside, Esc closes,
 * the page behind stops scrolling, and sheets can be dragged down from their handle.
 */
export function Sheet({ open, onClose, label, variant = 'sheet', mood = 'paper', className, children }: SheetProps) {
  useScrollLock(open)
  const panel = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  const controls = useDragControls()

  useEffect(() => {
    closeRef.current = onClose
  })

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const frame = requestAnimationFrame(() => panel.current?.focus({ preventScroll: true }))

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab' || !panel.current) return
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (items.length === 0) {
        event.preventDefault()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (event.shiftKey && (active === first || active === panel.current)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKey)
      previous?.focus?.({ preventScroll: true })
    }
  }, [open])

  const isSheet = variant === 'sheet'

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="overlay"
          data-mood={mood}
          className="fixed inset-0 z-50"
          initial="hidden"
          animate="visible"
          exit="hidden"
        >
          {isSheet && (
            <motion.div
              aria-hidden="true"
              className="absolute inset-0 bg-night/70"
              variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
              onClick={onClose}
            />
          )}
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            className={cn(
              'overflow-y-auto overscroll-contain bg-surface text-fg outline-none',
              isSheet
                ? 'absolute inset-x-0 bottom-0 mx-auto max-h-[90dvh] w-full max-w-[34rem] rounded-t-[1.75rem] shadow-lift'
                : 'absolute inset-0',
              className,
            )}
            variants={
              isSheet
                ? { hidden: { y: '100%' }, visible: { y: 0 } }
                : { hidden: { opacity: 0 }, visible: { opacity: 1 } }
            }
            transition={{ type: 'spring', damping: 36, stiffness: 320 }}
            drag={isSheet ? 'y' : false}
            dragListener={false}
            dragControls={controls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 700) onClose()
            }}
          >
            {isSheet && (
              <div
                className="sticky top-0 z-10 flex h-8 cursor-grab touch-none justify-center bg-surface pt-3"
                onPointerDown={(event) => controls.start(event)}
              >
                <span className="h-1 w-10 rounded-full bg-line" />
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
