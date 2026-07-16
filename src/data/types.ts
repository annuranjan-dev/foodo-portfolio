export type Media = {
  video: string
  poster?: string
}

export type Restaurant = {
  id: string
  name: string
  websiteUrl?: string
  arMenuUrl?: string
  /** Category (Restaurant, Cafe, Bar…) — card badge + "Browse by type" filter. */
  type?: string
  cuisine?: string
  /** City / place from the CSV `Location` column. */
  location?: string
  /** CSV `Stage` — "Existing Client" or "Pipeline". */
  stage?: string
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
