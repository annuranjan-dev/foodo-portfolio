import {
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { restaurants } from '../src/data/restaurants.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const LOGO_URLS_PATH = path.resolve(__dirname, '../client_data/logo_urls.json')
const OUT_DIR = path.resolve(__dirname, '../public/logos')

const TARGET_HEIGHT = 120
const QUALITY = 85
const UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'
const TIMEOUT_MS = 15_000
const DELAY_MS = 150

type LogoOk = { logo: string; source: string }
type LogoErr = { error: string }
type LogoEntry = LogoOk | LogoErr
const isOk = (e: LogoEntry): e is LogoOk => !('error' in e)

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true })

const logoMap: Record<string, LogoEntry> = existsSync(LOGO_URLS_PATH)
  ? JSON.parse(readFileSync(LOGO_URLS_PATH, 'utf-8'))
  : {}

const formatBytes = (n: number) => `${(n / 1024).toFixed(1)}KB`

async function fetchBuffer(
  url: string,
): Promise<{ data: Buffer; contentType: string } | { error: string }> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': UA },
      redirect: 'follow',
    })
    if (!res.ok) return { error: `HTTP ${res.status}` }
    const arrayBuffer = await res.arrayBuffer()
    return {
      data: Buffer.from(arrayBuffer),
      contentType: res.headers.get('content-type') ?? '',
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) }
  } finally {
    clearTimeout(timer)
  }
}

function isSvg(data: Buffer, contentType: string, url: string): boolean {
  if (contentType.includes('svg')) return true
  if (/\.svg(\?|$)/i.test(url)) return true
  const head = data.subarray(0, 512).toString('utf-8').toLowerCase()
  return head.includes('<svg') || (head.includes('<?xml') && head.includes('<svg'))
}

let ok = 0
let fail = 0
let skipped = 0

console.log(`Localizing logos → ${OUT_DIR}\n`)

for (const r of restaurants) {
  const localSvg = path.join(OUT_DIR, `${r.id}.svg`)
  const localWebp = path.join(OUT_DIR, `${r.id}.webp`)
  if (existsSync(localSvg) || existsSync(localWebp)) {
    skipped++
    continue
  }

  const entry = logoMap[r.id]
  if (!entry || !isOk(entry)) continue

  const remote = entry.logo.replaceAll('&amp;', '&')
  process.stdout.write(`  ${r.id.padEnd(32)} `)

  const fetched = await fetchBuffer(remote)
  if ('error' in fetched) {
    console.log(`✗ ${fetched.error}`)
    fail++
    await new Promise((resolve) => setTimeout(resolve, DELAY_MS))
    continue
  }

  const svg = isSvg(fetched.data, fetched.contentType, remote)
  const outName = svg ? `${r.id}.svg` : `${r.id}.webp`
  const outPath = path.join(OUT_DIR, outName)

  try {
    if (svg) {
      writeFileSync(outPath, fetched.data)
    } else {
      await sharp(fetched.data)
        .resize({
          height: TARGET_HEIGHT,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: QUALITY, alphaQuality: 100, smartSubsample: true })
        .toFile(outPath)
    }
    const outBytes = statSync(outPath).size
    console.log(`✓ ${outName.padEnd(38)} ${formatBytes(outBytes)}`)
    ok++
  } catch (err) {
    console.log(`✗ convert: ${err instanceof Error ? err.message : String(err)}`)
    fail++
  }

  await new Promise((resolve) => setTimeout(resolve, DELAY_MS))
}

console.log(`\n${ok} downloaded · ${fail} failed · ${skipped} already local`)
