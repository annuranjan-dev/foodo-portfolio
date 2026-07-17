import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { ContactForm } from './ContactForm'

type Props = {
  isOpen: boolean
  onClose: () => void
}

const DESKTOP_VARIANTS = {
  initial: { x: '100%', opacity: 1 },
  animate: { x: 0 },
  exit: { x: '100%' },
}

const MOBILE_VARIANTS = {
  initial: { y: '100%', opacity: 1 },
  animate: { y: 0 },
  exit: { y: '100%' },
}

const EASE = [0.16, 1, 0.3, 1] as const

export function ContactDrawer({ isOpen, onClose }: Props) {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const variants = isDesktop ? DESKTOP_VARIANTS : MOBILE_VARIANTS
  const panelRef = useRef<HTMLDivElement | null>(null)
  const previouslyFocused = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!isOpen) return
    previouslyFocused.current = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    const t = setTimeout(() => {
      const firstInput = panelRef.current?.querySelector<HTMLElement>(
        'input, textarea, select, button',
      )
      firstInput?.focus()
    }, 100)
    return () => {
      clearTimeout(t)
      document.body.style.overflow = ''
      previouslyFocused.current?.focus()
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.div
            key="panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-drawer-title"
            initial={variants.initial}
            animate={variants.animate}
            exit={variants.exit}
            transition={{ duration: 0.4, ease: EASE }}
            drag={isDesktop ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 500) onClose()
            }}
            className="fixed z-50 flex flex-col bg-paper shadow-card-hover inset-x-0 bottom-0 max-h-[90dvh] rounded-t-3xl md:inset-y-0 md:right-0 md:left-auto md:h-full md:w-[460px] md:max-h-none md:rounded-t-none md:rounded-l-3xl"
          >
            {!isDesktop && (
              <div className="flex justify-center pt-3 pb-1" aria-hidden="true">
                <span className="h-1.5 w-10 rounded-full bg-border-strong" />
              </div>
            )}

            <div className="flex items-start justify-between px-6 pt-4 md:px-8 md:pt-8">
              <div>
                <h2
                  id="contact-drawer-title"
                  className="text-2xl font-semibold text-ink"
                >
                  Book a Demo
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Fill out the form and we'll get back to you soon.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="ml-4 -mr-2 -mt-1 flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                  <path
                    d="M4 4l10 10M14 4L4 14"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-8 pt-6 md:px-8 md:pb-10">
              <ContactForm />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
