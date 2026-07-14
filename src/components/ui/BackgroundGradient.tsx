import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useEffect } from 'react'

/**
 * Full-viewport gradient wash that follows the cursor.
 * Three blurred blobs with different spring rates create a layered
 * "aurora" effect — the fast one tracks the pointer, the slow one
 * drifts behind, and an accent blob offsets to break the symmetry.
 */
export function BackgroundGradient() {
  const reduced = useReducedMotion()

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const fastX = useSpring(mouseX, { damping: 24, stiffness: 180, mass: 0.6 })
  const fastY = useSpring(mouseY, { damping: 24, stiffness: 180, mass: 0.6 })
  const slowX = useSpring(mouseX, { damping: 45, stiffness: 40, mass: 1 })
  const slowY = useSpring(mouseY, { damping: 45, stiffness: 40, mass: 1 })

  const accentX = useTransform(fastX, (v) => v - 140)
  const accentY = useTransform(fastY, (v) => v + 90)

  useEffect(() => {
    if (reduced) return

    // Seed to viewport center-ish so the gradient is visible pre-move.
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
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      {/* Slow, large — ambient warm wash lagging behind */}
      <motion.div
        className="absolute -ml-[360px] -mt-[360px] h-[720px] w-[720px] rounded-full bg-orange-300/40 blur-3xl"
        style={{ x: slowX, y: slowY }}
        animate={reduced ? undefined : { scale: [1, 1.12, 1] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Main cursor follower — brand green */}
      <motion.div
        className="absolute -ml-[280px] -mt-[280px] h-[560px] w-[560px] rounded-full bg-lime-300/50 blur-3xl"
        style={{ x: fastX, y: fastY }}
        animate={reduced ? undefined : { scale: [1, 1.06, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Accent — offset from cursor for a mesh-y feel */}
      <motion.div
        className="absolute -ml-[190px] -mt-[190px] h-[380px] w-[380px] rounded-full bg-fuchsia-300/35 blur-3xl"
        style={{ x: accentX, y: accentY }}
        animate={reduced ? undefined : { scale: [1.05, 0.92, 1.05] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}
