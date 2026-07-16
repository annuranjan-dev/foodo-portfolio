import { Pill } from '@/components/ui/Pill'

type Props = {
  types: string[]
  cuisines: string[]
  selectedType: string | null
  selectedCuisine: string | null
  onTypeChange: (t: string | null) => void
  onCuisineChange: (c: string | null) => void
  search: string
  onSearchChange: (q: string) => void
}

export function Filters({
  types,
  cuisines,
  selectedType,
  selectedCuisine,
  onTypeChange,
  onCuisineChange,
  search,
  onSearchChange,
}: Props) {
  return (
    <div className="mx-auto max-w-7xl px-6">
      <div className="rounded-2xl border border-border bg-paper p-5">
        <FilterRow label="Browse by type:">
          <Pill active={selectedType === null} onClick={() => onTypeChange(null)}>
            All
          </Pill>
          {types.map((t) => (
            <Pill
              key={t}
              active={selectedType === t}
              onClick={() => onTypeChange(selectedType === t ? null : t)}
            >
              {t}
            </Pill>
          ))}
        </FilterRow>

        <FilterRow label="Browse by cuisine:" className="mt-4">
          <Pill active={selectedCuisine === null} onClick={() => onCuisineChange(null)}>
            All
          </Pill>
          {cuisines.map((c) => (
            <Pill
              key={c}
              active={selectedCuisine === c}
              onClick={() => onCuisineChange(selectedCuisine === c ? null : c)}
            >
              {c}
            </Pill>
          ))}
        </FilterRow>
      </div>

      <label className="mt-4 flex items-center gap-2 rounded-pill border border-border bg-paper px-4 py-2.5">
        <SearchIcon />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by restaurant"
          className="flex-1 border-0 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          aria-label="Search restaurants"
        />
      </label>
    </div>
  )
}

function FilterRow({
  label,
  className = '',
  children,
}: {
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={className}>
      <div className="mb-2 text-xs font-medium text-muted">{label}</div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="text-muted">
      <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M11 11l3 3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}
