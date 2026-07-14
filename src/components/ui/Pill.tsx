import type { ButtonHTMLAttributes } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean
}

export function Pill({ active = false, className = '', children, ...rest }: Props) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={[
        'inline-flex items-center whitespace-nowrap rounded-pill px-4 py-1.5 text-sm transition',
        'border active:scale-95',
        active
          ? 'border-ink bg-ink text-paper'
          : 'border-border bg-paper text-ink-2 hover:border-border-strong',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </button>
  )
}
