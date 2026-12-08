import { Check } from 'lucide-react'

const star = 'M0-1 .26-.26 1 0 .26.26 0 1-.26.26-1 0-.26-.26Z'

interface EnvelopeProps {
  /** Handwritten on the front, e.g. "open when you miss me". */
  label: string
  opened: boolean
  onOpen: () => void
  /** Degrees of tilt. */
  tilt?: number
}

/** A sealed envelope. Once opened, the flap lifts and the letter peeks out. */
export function Envelope({ label, opened, onOpen, tilt = 0 }: EnvelopeProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={opened ? `${label} (already read)` : label}
      className="relative block w-full transition-transform duration-200 [filter:drop-shadow(0_16px_18px_rgb(0_0_0/0.4))] active:scale-[0.99]"
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      <svg viewBox="0 0 300 200" className="block w-full" aria-hidden="true">
        <rect width="300" height="200" rx="5" fill="#f1d9d4" />
        {opened && <rect x="22" y="16" width="256" height="150" rx="3" fill="#fffcf8" />}
        <path d="M0 200 150 92 300 200Z" fill="#ecc9c3" />
        <path d="M0 200 118 112M300 200 182 112" stroke="#5e1a33" strokeOpacity="0.18" fill="none" />
        <path
          d={opened ? 'M0 0 150 50 300 0Z' : 'M0 0 150 112 300 0Z'}
          fill={opened ? '#e9c4bd' : '#e6c0ba'}
          stroke="#5e1a33"
          strokeOpacity="0.22"
        />
        {!opened && (
          <g transform="translate(150 110)">
            <circle r="18" fill="#5e1a33" />
            <circle r="13.5" fill="none" stroke="#f3e3c8" strokeOpacity="0.35" />
            <path d={star} transform="scale(7.5)" fill="#f3e3c8" />
          </g>
        )}
      </svg>
      <span className="absolute inset-x-6 bottom-4 text-center font-hand text-[1.9rem] leading-[0.95] text-[#5e1a33]">
        {label}
      </span>
      {opened && (
        <span className="absolute end-3 top-3 grid size-7 place-items-center rounded-full bg-[#5e1a33] text-[#f3e3c8]">
          <Check className="size-4" aria-hidden="true" />
        </span>
      )}
    </button>
  )
}
