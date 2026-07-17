import { AnimatePresence, motion } from 'motion/react'
import { RestaurantCard } from '@/components/ui/RestaurantCard'
import type { ProductTab, Restaurant } from '@/data/types'

type Props = {
  restaurants: Restaurant[]
  variant: ProductTab
}

const EASE = [0.16, 1, 0.3, 1] as const

export function RestaurantGrid({ restaurants, variant }: Props) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-10">
      <motion.div layout className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {restaurants.length === 0 && (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="col-span-full py-16 text-center text-sm text-muted"
            >
              No restaurants match your filters.
            </motion.p>
          )}
          {restaurants.map((r, i) => (
            <motion.div
              key={r.id}
              layout
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.25 } }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{
                opacity: { duration: 0.5, delay: Math.min(i * 0.04, 0.3), ease: EASE },
                y: { duration: 0.4, ease: EASE },
                layout: { duration: 0.45, ease: EASE },
              }}
            >
              <RestaurantCard restaurant={r} variant={variant} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}
