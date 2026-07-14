import { motion } from 'motion/react'
import type { ProductTab } from '@/data/types'

type Props = {
  activeTab: ProductTab
  onTabChange: (tab: ProductTab) => void
}

const TABS: { id: ProductTab; label: string }[] = [
  { id: 'websites', label: 'Websites' },
  { id: 'menus', label: 'All Menu' },
]

const TITLE = 'Foodo Portfolio'
const EASE = [0.16, 1, 0.3, 1] as const

export function Hero({ activeTab, onTabChange }: Props) {
  return (
    <section className="relative pb-8 pt-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="rounded-pill bg-surface-2/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-muted backdrop-blur-sm"
          >
            Our work
          </motion.span>

          <h1
            aria-label={TITLE}
            className="mt-6 flex flex-wrap justify-center text-5xl font-semibold tracking-tight text-ink sm:text-6xl"
          >
            {TITLE.split(' ').map((word, wi) => (
              <span key={wi} className="mr-[0.25em] inline-flex last:mr-0">
                {word.split('').map((char, ci) => (
                  <motion.span
                    key={ci}
                    aria-hidden="true"
                    initial={{ opacity: 0, y: 60, rotate: 8 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{
                      duration: 0.7,
                      delay: 0.15 + (wi * word.length + ci) * 0.03,
                      ease: EASE,
                    }}
                    className="inline-block"
                  >
                    {char}
                  </motion.span>
                ))}
              </span>
            ))}
          </h1>

          <motion.div
            role="tablist"
            aria-label="Portfolio category"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6, ease: EASE }}
            className="mt-8 flex items-center gap-6"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(tab.id)}
                  className={[
                    'relative pb-2 text-sm transition-colors',
                    active ? 'text-ink' : 'text-muted hover:text-ink',
                  ].join(' ')}
                >
                  {tab.label}
                  {active && (
                    <motion.span
                      layoutId="tab-underline"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-ink"
                    />
                  )}
                </button>
              )
            })}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
