import { motion } from 'motion/react'

type Props = {
  onClick: () => void
  isOpen: boolean
}

export function ContactButton({ onClick, isOpen }: Props) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={isOpen ? 'Close contact form' : 'Open contact form'}
      aria-expanded={isOpen}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: isOpen ? 0 : 1, y: 0, pointerEvents: isOpen ? 'none' : 'auto' }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-pill bg-brand px-5 py-3 text-sm font-semibold text-brand-ink shadow-card-hover transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 sm:bottom-6 sm:right-6"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M2.5 3.5h11v9h-11z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M2.5 4l5.5 4 5.5-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Contact us
    </motion.button>
  )
}
