export type Media = {
  video: string
  poster?: string
}

export type Restaurant = {
  id: string
  name: string
  websiteUrl?: string
  arMenuUrl?: string
  /** City/place — displayed on card badge + drives "Browse by type" filter. */
  type?: string
  cuisine?: string
  /** Home page media (hero video + poster screenshot). */
  media?: Media
  /** Restaurant logo — overlaid on the card. */
  logo?: string
}

export type ProductTab = 'websites' | 'menus'

export function getProductTabs(r: Restaurant): ProductTab[] {
  const tabs: ProductTab[] = []
  if (r.websiteUrl) tabs.push('websites')
  if (r.arMenuUrl) tabs.push('menus')
  return tabs
}
