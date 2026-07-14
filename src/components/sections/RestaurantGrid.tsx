import { RestaurantCard } from '@/components/ui/RestaurantCard'
import type { Restaurant } from '@/data/types'

type Props = {
  restaurants: Restaurant[]
}

export function RestaurantGrid({ restaurants }: Props) {
  if (restaurants.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-16 text-center">
        <p className="text-sm text-muted">No restaurants match your filters.</p>
      </div>
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-8">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {restaurants.map((r) => (
          <RestaurantCard key={r.id} restaurant={r} />
        ))}
      </div>
    </section>
  )
}
