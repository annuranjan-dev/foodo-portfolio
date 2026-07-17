import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { restaurants } from '../src/data/restaurants.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_PATH = path.resolve(__dirname, '../client_data/video_urls.json')

const UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'
const TIMEOUT_MS = 15_000
const DELAY_MS = 200

type MediaOk = { video: string; poster: string }
type MediaErr = { error: string }
type Media = MediaOk | MediaErr

const isMediaOk = (m: Media): m is MediaOk => !('error' in m)

async function scrapeOnce(url: string): Promise<Media> {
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

    // Grab the first <video ...> tag (hero video).
    const tagMatch = html.match(/<video\b[^>]*>/i)
    if (!tagMatch) return { error: 'no <video> tag found' }
    const tag = tagMatch[0]

    let src = tag.match(/\bsrc="([^"]+)"/i)?.[1]
    const poster = tag.match(/\bposter="([^"]+)"/i)?.[1]

    if (!src) {
      // Fallback: <source> inside <video>
      const openIdx = html.indexOf(tag)
      const closeIdx = html.indexOf('</video>', openIdx)
      const inner = html.slice(openIdx, closeIdx)
      src = inner.match(/<source\b[^>]*\bsrc="([^"]+)"/i)?.[1]
    }

    if (!src) return { error: 'video tag has no src' }

    const resolvedPoster = poster ? new URL(poster, url).href : undefined
    const usePoster =
      resolvedPoster && !/(^https?:\/\/(www\.)?figma\.com\/)/i.test(resolvedPoster)

    return {
      video: new URL(src, url).href,
      ...(usePoster && { poster: resolvedPoster }),
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) }
  } finally {
    clearTimeout(timer)
  }
}

async function scrape(url: string): Promise<Media> {
  const first = await scrapeOnce(url)
  if (isMediaOk(first)) return first
  // Retry once on transient failures (fetch failed, HTTP 5xx, timeout).
  const retryable =
    first.error.includes('fetch failed') ||
    first.error.includes('aborted') ||
    /^HTTP 5\d\d$/.test(first.error)
  if (!retryable) return first
  await new Promise((resolve) => setTimeout(resolve, 800))
  return scrapeOnce(url)
}

const previous: Record<string, Media> = existsSync(OUT_PATH)
  ? JSON.parse(readFileSync(OUT_PATH, 'utf-8'))
  : {}

const results: Record<string, Media> = { ...previous }
let ok = 0
let fail = 0

for (const r of restaurants) {
  if (!r.websiteUrl) continue

  const prev = previous[r.id]
  if (prev && isMediaOk(prev)) {
    // Skip already-succeeded rows. Delete video_urls.json to re-scrape all.
    results[r.id] = prev
    ok++
    continue
  }

  process.stdout.write(`  ${r.id.padEnd(32)} `)
  const result = await scrape(r.websiteUrl)
  results[r.id] = result

  if (isMediaOk(result)) {
    console.log('✓')
    ok++
  } else {
    console.log(`✗ ${result.error}`)
    fail++
  }

  await new Promise((resolve) => setTimeout(resolve, DELAY_MS))
}

writeFileSync(OUT_PATH, JSON.stringify(results, null, 2))
console.log(`\n${ok} ok · ${fail} failed · wrote ${OUT_PATH}`)
