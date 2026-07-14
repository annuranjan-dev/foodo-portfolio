import { motion } from 'motion/react'
import { RestaurantCard } from '@/components/ui/RestaurantCard'
import type { Restaurant } from '@/data/types'

type Props = {
  restaurants: Restaurant[]
}

const EASE = [0.16, 1, 0.3, 1] as const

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
        {restaurants.map((r, i) => (
          <motion.div
            key={r.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            whileHover={{ y: -4 }}
            transition={{
              opacity: { duration: 0.5, delay: Math.min(i * 0.04, 0.3), ease: EASE },
              y: { duration: 0.35, ease: EASE },
            }}
          >
            <RestaurantCard restaurant={r} />
          </motion.div>
        ))}
      </div>
    </section>
  )
}
