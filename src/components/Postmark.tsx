import { useId } from 'react'
import { cn } from '@/lib/cn'

/** An inked circular postmark with wavy cancellation lines. Marks each trip like a postcard. */
export function Postmark({ place, date, className }: { place: string; date: string; className?: string }) {
  const id = useId()
  const top = place.toUpperCase()
  const bottom = date.toUpperCase()
  const topSize = top.length > 10 ? 7 : top.length > 8 ? 8 : 9.5

  return (
    <svg
      viewBox="0 0 150 96"
      className={cn('h-[4.75rem] w-auto text-burgundy', className)}
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <defs>
        <path id={`${id}-top`} d="M17 48a31 31 0 0 1 62 0" />
        <path id={`${id}-bottom`} d="M10 48a38 38 0 0 0 76 0" />
      </defs>
      <circle cx="48" cy="48" r="44" strokeWidth="1.6" />
      <circle cx="48" cy="48" r="26" strokeWidth="1" />
      <text
        fill="currentColor"
        stroke="none"
        fontSize={topSize}
        fontWeight="700"
        letterSpacing="1.4"
        textAnchor="middle"
        fontFamily="var(--font-sans)"
      >
        <textPath href={`#${id}-top`} startOffset="50%">
          {top}
        </textPath>
      </text>
      <text
        fill="currentColor"
        stroke="none"
        fontSize="8"
        fontWeight="600"
        letterSpacing="1.2"
        textAnchor="middle"
        fontFamily="var(--font-sans)"
      >
        <textPath href={`#${id}-bottom`} startOffset="50%">
          {bottom}
        </textPath>
      </text>
      <path
        d="M96 38c4-4 8-4 12 0s8 4 12 0 8-4 12 0M96 48c4-4 8-4 12 0s8 4 12 0 8-4 12 0M96 58c4-4 8-4 12 0s8 4 12 0 8-4 12 0"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
