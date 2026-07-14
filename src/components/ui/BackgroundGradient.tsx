import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTime,
  useTransform,
} from 'motion/react'
import { useEffect } from 'react'

/**
 * Full-viewport gradient wash with two layers:
 *   1. Ambient orbital blobs (cyan, pink) drifting on lissajous paths —
 *      continuous loop driven by useTime, always alive.
 *   2. Cursor followers (orange, lime) with different spring rates —
 *      responsive layer that reacts to pointer position.
 * Together they read as a slowly-shifting mesh gradient.
 */
export function BackgroundGradient() {
  const reduced = useReducedMotion()

  // Mouse position
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const fastX = useSpring(mouseX, { damping: 24, stiffness: 180, mass: 0.6 })
  const fastY = useSpring(mouseY, { damping: 24, stiffness: 180, mass: 0.6 })
  const slowX = useSpring(mouseX, { damping: 45, stiffness: 40, mass: 1 })
  const slowY = useSpring(mouseY, { damping: 45, stiffness: 40, mass: 1 })

  // Time-driven orbits. Different periods so the two blobs never sync.
  const time = useTime()
  const cyanX = useTransform(time, (t) =>
    reduced ? 0 : Math.sin(t / 9000) * 480,
  )
  const cyanY = useTransform(time, (t) =>
    reduced ? 0 : Math.cos(t / 7500) * 320,
  )
  const pinkX = useTransform(time, (t) =>
    reduced ? 0 : Math.cos(t / 6000) * 380,
  )
  const pinkY = useTransform(time, (t) =>
    reduced ? 0 : Math.sin(t / 8500) * 260,
  )

  useEffect(() => {
    if (reduced) return
    mouseX.set(window.innerWidth * 0.5)
    mouseY.set(window.innerHeight * 0.35)

    const handle = (e: MouseEvent) => {
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)
    }
    window.addEventListener('mousemove', handle, { passive: true })
    return () => window.removeEventListener('mousemove', handle)
  }, [mouseX, mouseY, reduced])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      {/* Orbital cyan — anchored to viewport center, drifts along lissajous curve */}
      <motion.div
        className="absolute left-1/2 top-1/2 -ml-[280px] -mt-[280px] h-[560px] w-[560px] rounded-full bg-cyan-300/35 blur-3xl"
        style={{ x: cyanX, y: cyanY }}
      />
      {/* Orbital pink — different period, opposite phase */}
      <motion.div
        className="absolute left-1/2 top-1/2 -ml-[220px] -mt-[220px] h-[440px] w-[440px] rounded-full bg-pink-300/32 blur-3xl"
        style={{ x: pinkX, y: pinkY }}
      />
      {/* Slow warm cursor lag */}
      <motion.div
        className="absolute -ml-[360px] -mt-[360px] h-[720px] w-[720px] rounded-full bg-orange-300/38 blur-3xl"
        style={{ x: slowX, y: slowY }}
        animate={reduced ? undefined : { scale: [1, 1.1, 1] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Fast brand cursor follower */}
      <motion.div
        className="absolute -ml-[280px] -mt-[280px] h-[560px] w-[560px] rounded-full bg-lime-300/45 blur-3xl"
        style={{ x: fastX, y: fastY }}
        animate={reduced ? undefined : { scale: [1, 1.06, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}
