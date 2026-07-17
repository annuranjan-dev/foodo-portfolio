import { existsSync, statSync, unlinkSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const LOGOS_DIR = path.resolve(__dirname, '../public/logos')
const HEIGHT = 120

const targets = process.argv.slice(2)
if (!targets.length) {
  console.log('Usage: pnpm data:rasterize-logo <slug> [<slug>...]')
  process.exit(1)
}

const formatBytes = (n: number) => `${(n / 1024).toFixed(1)}KB`

for (const slug of targets) {
  const svg = path.join(LOGOS_DIR, `${slug}.svg`)
  const webp = path.join(LOGOS_DIR, `${slug}.webp`)
  if (!existsSync(svg)) {
    console.log(`  ${slug.padEnd(30)} ✗ no ${slug}.svg found`)
    continue
  }
  const inBytes = statSync(svg).size

  await sharp(svg, { density: 300 })
    .resize({ height: HEIGHT, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 85, alphaQuality: 100, smartSubsample: true })
    .toFile(webp)

  const outBytes = statSync(webp).size
  unlinkSync(svg)
  const saved = (((inBytes - outBytes) / inBytes) * 100).toFixed(0)
  console.log(
    `  ${slug.padEnd(30)} ${formatBytes(inBytes).padStart(9)} → ${formatBytes(outBytes).padStart(8)}  (-${saved}%)  [svg removed]`,
  )
}
