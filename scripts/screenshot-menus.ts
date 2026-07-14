import { existsSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { restaurants } from '../src/data/restaurants.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.resolve(__dirname, '../public/screenshots-ar')

mkdirSync(OUT_DIR, { recursive: true })

const VIEWPORT = { width: 1440, height: 900 }
const NAV_TIMEOUT = 45_000
const SETTLE_MS = 3_500
const UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'

const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: VIEWPORT,
  userAgent: UA,
  colorScheme: 'light',
})

let ok = 0
let skipped = 0
let failed = 0

for (const r of restaurants) {
  if (!r.arMenuUrl) continue

  const outPath = path.join(OUT_DIR, `${r.id}.jpg`)
  if (existsSync(outPath)) {
    skipped++
    continue
  }

  process.stdout.write(`  ${r.id.padEnd(32)} `)

  const page = await context.newPage()
  try {
    await page.goto(r.arMenuUrl, { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT })
    await page.waitForTimeout(SETTLE_MS)
    await page.screenshot({ path: outPath, type: 'jpeg', quality: 80 })
    console.log('✓')
    ok++
  } catch (err) {
    const msg = err instanceof Error ? err.message.split('\n')[0] : String(err)
    console.log(`✗ ${msg.slice(0, 80)}`)
    failed++
  } finally {
    await page.close()
  }
}

await context.close()
await browser.close()

console.log(`\n${ok} ok · ${skipped} skipped (already exists) · ${failed} failed`)
