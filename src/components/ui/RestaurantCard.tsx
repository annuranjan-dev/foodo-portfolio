import { useEffect, useRef } from 'react'
import type { ProductTab, Restaurant } from '@/data/types'
import { useInView } from '@/hooks/useInView'

type Props = {
  restaurant: Restaurant
  variant?: ProductTab
}

const PLACEHOLDER_POSTER = '/placeholder-poster.svg'

export function RestaurantCard({ restaurant, variant = 'websites' }: Props) {
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: '200px' })
  const videoRef = useRef<HTMLVideoElement | null>(null)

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

  return (
    <Wrapper
      {...wrapperProps}
      className="group flex flex-col gap-3 outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 rounded-xl"
    >
      <div
        ref={ref}
        className="relative aspect-[16/9] overflow-hidden rounded-xl bg-surface-2 shadow-card transition-shadow group-hover:shadow-card-hover"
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
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/70 via-black/30 to-transparent"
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

      <h3 className="text-sm font-medium text-ink">{restaurant.name}</h3>
    </Wrapper>
  )
}
