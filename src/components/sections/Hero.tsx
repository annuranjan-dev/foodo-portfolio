import type { ProductTab } from '@/data/types'

type Props = {
  activeTab: ProductTab
  onTabChange: (tab: ProductTab) => void
}

const TABS: { id: ProductTab; label: string }[] = [
  { id: 'websites', label: 'Websites' },
  { id: 'menus', label: 'All Menu' },
]

export function Hero({ activeTab, onTabChange }: Props) {
  return (
    <section className="relative mx-auto max-w-7xl px-6 pb-8 pt-4">
      <div
        aria-hidden="true"
        className="absolute left-6 top-0 hidden h-20 w-20 rounded-full bg-surface-2 ring-4 ring-paper sm:block"
      />

      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="rounded-pill bg-surface-2 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-muted">
          Our work
        </span>
        <h1 className="mt-6 text-5xl font-semibold tracking-tight text-ink sm:text-6xl">
          Food portfolio
        </h1>

        <div role="tablist" aria-label="Portfolio category" className="mt-8 flex items-center gap-6">
          {TABS.map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={[
                  'relative pb-2 text-sm transition',
                  active ? 'text-ink' : 'text-muted hover:text-ink',
                ].join(' ')}
              >
                {tab.label}
                {active && (
                  <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-ink" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
