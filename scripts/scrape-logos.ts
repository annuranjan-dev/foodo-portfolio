import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { restaurants } from '../src/data/restaurants.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_PATH = path.resolve(__dirname, '../client_data/logo_urls.json')

const UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'
const TIMEOUT_MS = 15_000
const DELAY_MS = 150

type LogoOk = { logo: string; source: 'img-tag' | 'og-image' }
type LogoErr = { error: string }
type Result = LogoOk | LogoErr

const isOk = (r: Result): r is LogoOk => !('error' in r)

const HEADER_END_RE = /<\/(?:header|nav)>/i

async function scrapeOnce(url: string): Promise<Result> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': UA },
      redirect: 'follow',
    })
    if (!res.ok) return { error: `HTTP ${res.status}` }
    const html = await res.text()

    // Prefer an <img> in the <header>/<nav> region whose src/alt/class mentions "logo".
    const headerEnd = html.search(HEADER_END_RE)
    const headerRegion = headerEnd > 0 ? html.slice(0, headerEnd) : html.slice(0, 8000)

    const imgTagsInHeader = headerRegion.match(/<img\b[^>]+>/gi) ?? []
    const logoTags = imgTagsInHeader.filter((tag) => /logo/i.test(tag))
    // Prefer an SVG variant among logo-tagged <img>s, since SVG scales sharp on cards.
    const svgLogo = logoTags.find((tag) =>
      /\bsrc="[^"]*\.svg(\?|")/i.test(tag),
    )
    const chosen = svgLogo ?? logoTags[0]
    if (chosen) {
      const src = chosen.match(/\bsrc="([^"]+)"/i)?.[1]
      if (src) return { logo: new URL(src, url).href, source: 'img-tag' }
    }

    // Fallback: og:image, but only if its URL path suggests a logo.
    const og = html.match(/<meta[^>]*og:image[^>]*content="([^"]+)"/i)?.[1]
    if (og && /logo/i.test(og)) {
      return { logo: new URL(og, url).href, source: 'og-image' }
    }

    // Last resort: any <img> in header region — first one is usually the logo.
    const firstHeaderImg = imgTagsInHeader[0]
    if (firstHeaderImg) {
      const src = firstHeaderImg.match(/\bsrc="([^"]+)"/i)?.[1]
      if (src) return { logo: new URL(src, url).href, source: 'img-tag' }
    }

    return { error: 'no logo candidate found' }
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) }
  } finally {
    clearTimeout(timer)
  }
}

const previous: Record<string, Result> = existsSync(OUT_PATH)
  ? JSON.parse(readFileSync(OUT_PATH, 'utf-8'))
  : {}

const results: Record<string, Result> = { ...previous }
let ok = 0
let fail = 0

for (const r of restaurants) {
  if (!r.websiteUrl) continue

  const prev = previous[r.id]
  if (prev && isOk(prev)) {
    results[r.id] = prev
    ok++
    continue
  }

  process.stdout.write(`  ${r.id.padEnd(32)} `)
  const result = await scrapeOnce(r.websiteUrl)
  results[r.id] = result

  if (isOk(result)) {
    console.log(`✓ (${result.source})`)
    ok++
  } else {
    console.log(`✗ ${result.error}`)
    fail++
  }

  await new Promise((resolve) => setTimeout(resolve, DELAY_MS))
}

writeFileSync(OUT_PATH, JSON.stringify(results, null, 2))
console.log(`\n${ok} ok · ${fail} failed · wrote ${OUT_PATH}`)
