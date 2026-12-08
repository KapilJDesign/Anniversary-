import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary' | 'ghost'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  /** Icon before the label. */
  icon?: ReactNode
  /** Icon after the label. */
  iconEnd?: ReactNode
  full?: boolean
}

const variants: Record<Variant, string> = {
  primary:
    'bg-accent text-on-accent shadow-[0_10px_28px_-12px_color-mix(in_srgb,var(--accent)_70%,transparent)] hover:brightness-110',
  secondary: 'border border-line text-fg hover:bg-fg/5',
  ghost: 'text-fg-soft hover:text-fg',
}

/** The one button style. 48px tall minimum, so it is always an easy thumb target. */
export function Button({ variant = 'primary', icon, iconEnd, full, className, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-12 select-none items-center justify-center gap-2 rounded-full px-6 font-sans text-[1.0625rem] font-semibold leading-none transition-[transform,filter,background-color,color] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        full && 'w-full',
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
      {iconEnd}
    </button>
  )
}
