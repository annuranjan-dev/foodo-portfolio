import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
} from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { restaurants } from '../src/data/restaurants.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../client_data/restaurant_logos')
const OUT_DIR = path.resolve(__dirname, '../public/logos')

const TARGET_HEIGHT = 120 // card renders at h-10 (40px) → 3× retina safe
const QUALITY = 85

/** Raw filename → slugs (an array so chain logos map to every branch). */
const FILE_TO_SLUGS: Record<string, string[]> = {
  aroma_logo: ['aroma'],
  asma_logo: ['asma-steak-and-grill'],
  aynur_logo: ['aynur'],
  bosphorus_logo: ['bosphorous'],
  brewd_logo: ['brewd-cafe'],
  cafe_italia_logo: ['cafe-italia'],
  cafe_vero_logo: ['cafe-vero'],
  'cod_father_logo.jpg': ['the-cod-father'],
  'fusion_clan_logo.png': ['fusion-clan'],
  jennys_logo: ['jennys-cafe-and-bar'],
  mantu_logo: ['mantu'],
  'marhaba_logo.svg': ['marhaba-rusholme', 'marhaba-blackburn'],
  mediterranean_kitchen_logo: ['the-mediterranean-kitchen'],
  noor_pasha_logo: ['noor-pasha'],
  'old_bank_cafe_logo.png': ['the-old-bank-cafe'],
  olio_logo: ['olio-didsbury'],
  'rokka_logo.svg': ['rokka-culcheth', 'rokka-urmston'],
  sdk_logo: ['sdk'],
  solasta_huyton_logo: ['solasta'],
  space_aigburth_logo: ['space-cafe'],
  // aynur_logo_2 is intentionally omitted — alternate we're not using.
}

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true })

const formatBytes = (n: number) => `${(n / 1024).toFixed(1)}KB`

/** Content-sniff whether a file is SVG regardless of extension. */
function isSvgFile(srcPath: string): boolean {
  const head = readFileSync(srcPath).slice(0, 256).toString('utf-8').toLowerCase()
  return head.includes('<svg') || (head.includes('<?xml') && head.includes('<svg'))
}

async function processOne(fileName: string, slugs: string[]): Promise<void> {
  const srcPath = path.join(SRC_DIR, fileName)
  if (!existsSync(srcPath)) {
    console.log(`  ✗ ${fileName.padEnd(38)} — missing on disk, skipping`)
    return
  }

  const inBytes = statSync(srcPath).size
  const svg = isSvgFile(srcPath)

  for (const slug of slugs) {
    const outName = svg ? `${slug}.svg` : `${slug}.webp`
    const outPath = path.join(OUT_DIR, outName)

    if (svg) {
      copyFileSync(srcPath, outPath)
      const outBytes = statSync(outPath).size
      console.log(
        `  ${outName.padEnd(38)} ${formatBytes(inBytes).padStart(9)} → ${formatBytes(outBytes).padStart(8)}  [svg pass-through]`,
      )
    } else {
      await sharp(srcPath)
        .resize({
          height: TARGET_HEIGHT,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: QUALITY, alphaQuality: 100, smartSubsample: true })
        .toFile(outPath)
      const outBytes = statSync(outPath).size
      const saved = (((inBytes - outBytes) / inBytes) * 100).toFixed(0)
      console.log(
        `  ${outName.padEnd(38)} ${formatBytes(inBytes).padStart(9)} → ${formatBytes(outBytes).padStart(8)}  (-${saved}%)`,
      )
    }
  }
}

const knownSlugs = new Set(restaurants.map((r) => r.id))
const wroteFor = new Set<string>()

console.log(`Optimizing logos → ${OUT_DIR}\n`)

// Warn on files present in the folder but not mapped.
const filesOnDisk = new Set(readdirSync(SRC_DIR).filter((f) => !f.startsWith('.')))
const mapped = new Set(Object.keys(FILE_TO_SLUGS))
const unmappedFiles = [...filesOnDisk].filter((f) => !mapped.has(f))

for (const [file, slugs] of Object.entries(FILE_TO_SLUGS)) {
  await processOne(file, slugs)
  slugs.forEach((s) => wroteFor.add(s))
}

if (unmappedFiles.length) {
  console.log('\n⚠️  Files in folder but not mapped:')
  unmappedFiles.forEach((f) => console.log(`  ${f}`))
}

const unknownSlugs = [...wroteFor].filter((s) => !knownSlugs.has(s))
if (unknownSlugs.length) {
  console.log('\n⚠️  Mapped to slugs not in restaurants.ts:')
  unknownSlugs.forEach((s) => console.log(`  ${s}`))
}

console.log(
  `\nLocal logos: ${wroteFor.size} restaurants (${[...wroteFor].filter((s) => knownSlugs.has(s)).length} valid slugs).`,
)
