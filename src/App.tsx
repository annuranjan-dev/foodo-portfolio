import { MotionConfig } from 'motion/react'
import { useMemo, useState } from 'react'
import { Contact } from '@/components/contact/Contact'
import { Filters } from '@/components/sections/Filters'
import { Hero } from '@/components/sections/Hero'
import { RestaurantGrid } from '@/components/sections/RestaurantGrid'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'
import { CUISINE_OPTIONS, TYPE_OPTIONS } from '@/data/filters'
import { restaurants } from '@/data/restaurants'
import type { ProductTab } from '@/data/types'

function App() {
  const [tab, setTab] = useState<ProductTab>('websites')
  const [type, setType] = useState<string | null>(null)
  const [cuisine, setCuisine] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return restaurants.filter((r) => {
      if (tab === 'websites' && !r.websiteUrl) return false
      if (tab === 'menus' && !r.arMenuUrl) return false
      if (type && r.type && r.type !== type) return false
      if (cuisine && r.cuisine && r.cuisine !== cuisine) return false
      if (q && !r.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [tab, type, cuisine, search])

  return (
    <MotionConfig reducedMotion="user">
      <div className="animated-page-bg relative min-h-screen text-ink">
        <BackgroundGradient />
        <div className="relative">
          <Hero activeTab={tab} onTabChange={setTab} />
          <Filters
            types={TYPE_OPTIONS}
            cuisines={CUISINE_OPTIONS}
            selectedType={type}
            selectedCuisine={cuisine}
            onTypeChange={setType}
            onCuisineChange={setCuisine}
            search={search}
            onSearchChange={setSearch}
          />
          <RestaurantGrid restaurants={filtered} variant={tab} />
        </div>
        <Contact />
      </div>
    </MotionConfig>
  )
}

export default App
