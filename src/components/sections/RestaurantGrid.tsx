import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import type { MouseEvent } from 'react'
import { RestaurantCard } from '@/components/ui/RestaurantCard'
import type { ProductTab, Restaurant } from '@/data/types'

type Props = {
  restaurants: Restaurant[]
  variant: ProductTab
}

const EASE = [0.16, 1, 0.3, 1] as const
const TILT_MAX_DEG = 6
const SPRING = { damping: 18, stiffness: 220, mass: 0.6 }

export function RestaurantGrid({ restaurants, variant }: Props) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-10">
      <motion.div
        layout
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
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
            <TiltCard key={r.id} restaurant={r} variant={variant} index={i} />
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}

function TiltCard({
  restaurant,
  variant,
  index,
}: {
  restaurant: Restaurant
  variant: ProductTab
  index: number
}) {
  const rotateX = useMotionValue(0)
  const rotateY = useMotionValue(0)
  const springX = useSpring(rotateX, SPRING)
  const springY = useSpring(rotateY, SPRING)

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    rotateY.set(nx * TILT_MAX_DEG * 2)
    rotateX.set(-ny * TILT_MAX_DEG * 2)
  }

  const handleMouseLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.25 } }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{
        opacity: { duration: 0.5, delay: Math.min(index * 0.04, 0.3), ease: EASE },
        y: { duration: 0.4, ease: EASE },
        layout: { duration: 0.45, ease: EASE },
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: springX,
        rotateY: springY,
        transformPerspective: 900,
        transformStyle: 'preserve-3d',
      }}
      className="will-change-transform"
    >
      <RestaurantCard restaurant={restaurant} variant={variant} />
    </motion.div>
  )
}
