import { motion } from 'motion/react'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { ProductTab, Restaurant } from '@/data/types'
import { useInView } from '@/hooks/useInView'

type Props = {
  restaurant: Restaurant
  variant?: ProductTab
}

const PLACEHOLDER_POSTER = '/screenshots/default.webp'
const BORDER_STROKE = 7
const BORDER_RADIUS = 12
const REVOLUTION_MS = 600

export function RestaurantCard({ restaurant, variant = 'websites' }: Props) {
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: '200px' })
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [dims, setDims] = useState({ w: 0, h: 0 })
  const [isActive, setIsActive] = useState(false)
  const [runKey, setRunKey] = useState(0)
  const touchTimer = useRef<number | null>(null)
  const gradientId = useId()

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect
      if (rect) setDims({ w: rect.width, h: rect.height })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])

  const media = restaurant.media
  const poster = media?.poster || PLACEHOLDER_POSTER
  const hasVideo = Boolean(media?.video)
  const openHref =
    variant === 'menus'
      ? (restaurant.arMenuUrl ?? restaurant.websiteUrl)
      : (restaurant.websiteUrl ?? restaurant.arMenuUrl)

  useEffect(() => {
    const video = videoRef.current
    if (!video || !hasVideo) return
    if (inView) {
      void video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, [inView, hasVideo])

  const Wrapper = openHref ? 'a' : 'div'
  const wrapperProps = openHref
    ? { href: openHref, target: '_blank', rel: 'noopener noreferrer' }
    : {}

  const activate = () => {
    setIsActive(true)
    setRunKey((k) => k + 1)
  }

  const handlePointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') activate()
  }
  const handlePointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') setIsActive(false)
  }
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') return
    activate()
    if (touchTimer.current) window.clearTimeout(touchTimer.current)
    touchTimer.current = window.setTimeout(() => setIsActive(false), REVOLUTION_MS)
  }

  useEffect(() => {
    return () => {
      if (touchTimer.current) window.clearTimeout(touchTimer.current)
    }
  }, [])

  return (
    <Wrapper
      {...wrapperProps}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      className="group flex flex-col gap-3 outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 rounded-xl"
    >
      <div className="relative">
        <div
          ref={ref}
          className="relative aspect-video overflow-hidden rounded-xl bg-surface-2 shadow-card transition-shadow group-hover:shadow-card-hover"
        >
          {hasVideo ? (
            <video
              ref={videoRef}
              src={media!.video}
              poster={poster}
              muted
              playsInline
              loop
              preload="none"
              aria-label={restaurant.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src={poster}
              alt=""
              className="h-full w-full object-cover"
              loading="lazy"
            />
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/70 via-black/30 to-transparent"
          />

          {restaurant.type && (
            <span className="absolute left-3 top-3 rounded-pill bg-badge px-2.5 py-1 text-xs font-medium text-badge-ink">
              {restaurant.type}
            </span>
          )}

          {openHref && (
            <span className="absolute right-3 top-3 flex items-center gap-1 rounded-pill bg-paper/95 px-2.5 py-1 text-xs font-medium text-ink shadow-sm opacity-0 transition-opacity group-hover:opacity-100">
              Open
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path
                  d="M3 3h6v6M3 9l6-6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          )}

          {restaurant.logo && (
            <img
              src={restaurant.logo}
              alt=""
              className="absolute bottom-3 left-3 h-10 max-w-[60%] object-contain drop-shadow-[0_2px_4px_rgb(0_0_0/0.35)]"
              loading="lazy"
            />
          )}
        </div>

        {dims.w > 0 && dims.h > 0 && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
            width={dims.w}
            height={dims.h}
            overflow="visible"
            fill="none"
          >
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a3e635" />
                <stop offset="55%" stopColor="#facc15" />
                <stop offset="100%" stopColor="#f97316" />
              </linearGradient>
            </defs>
            <motion.rect
              key={runKey}
              x={0}
              y={0}
              width={dims.w}
              height={dims.h}
              rx={BORDER_RADIUS}
              ry={BORDER_RADIUS}
              stroke={`url(#${gradientId})`}
              strokeWidth={BORDER_STROKE}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="0.32 0.68"
              initial={{ strokeDashoffset: -0.25, opacity: 0 }}
              animate={
                isActive
                  ? { strokeDashoffset: -1.25, opacity: [0, 1, 1, 0] }
                  : { opacity: 0 }
              }
              transition={
                isActive
                  ? {
                      duration: REVOLUTION_MS / 1000,
                      ease: 'linear',
                      opacity: {
                        times: [0, 0.05, 0.9, 1],
                        duration: REVOLUTION_MS / 1000,
                      },
                    }
                  : { opacity: { duration: 0.25, ease: 'easeOut' } }
              }
            />
          </svg>
        )}
      </div>

      <h3 className="text-sm font-medium text-ink">{restaurant.name}</h3>
    </Wrapper>
  )
}
