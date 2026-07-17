import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
} from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { restaurants } from '../src/data/restaurants.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../client_data/curated_screenshots')
const OUT_DIR = path.resolve(__dirname, '../public/screenshots')

const TARGET_WIDTH = 720
const TARGET_HEIGHT = 405 // 16:9 (720 * 9/16)
const QUALITY = 80

/** Per-slug crop overrides. Values: 'attention' | 'entropy' | 'top' | 'center'.
 *  Default is 'attention' — smart subject-aware crop. */
const CROP_STRATEGY: Record<string, 'attention' | 'entropy' | 'top' | 'center'> = {
  // Add per-slug overrides here after visual review, e.g.
  // 'woody-grill-kilburn': 'top',
}

/** Curated filename → slug in restaurants.ts. `_default` is the shared fallback. */
const FILE_TO_SLUG: Record<string, string> = {
  'abaseen_preston_11.png': 'abaseen-preston',
  'ada_london_8.png': 'ada-london',
  'antepzade_02.png': 'antepzade-london',
  'aroma_03.png': 'aroma',
  'asma_02.png': 'asma-steak-and-grill',
  'aynur_01.png': 'aynur',
  'bangkok7_01.png': 'bangkok7',
  'bangkok9_01.png': 'bangkok9',
  'bellacucina_01.png': 'bella-cucina',
  'blends_01.png': 'blends',
  'bosphorus_02.png': 'bosphorous',
  'brewd_01.png': 'brewd-cafe',
  'bruncho_02.png': 'bruncho',
  'cafe_begum_01.png': 'cafe-begum',
  'cafe_italia_01.png': 'cafe-italia',
  'caffe_vero_01.png': 'cafe-vero',
  'chadderton_04.png': 'chadderton-grill',
  'elaf_05.png': 'elaf',
  'elpublo_01.png': 'elpueblo',
  'ephesus_11.png': 'ephesus',
  'eton_08.png': 'eton-place',
  'fusion_clan_01.png': 'fusion-clan',
  'gunes_03.png': 'gunes-gencos',
  'hitchki_01.png': 'hitchki',
  'istanbul_08.png': 'istanbul-grill-bolton',
  'jennys_01.png': 'jennys-cafe-and-bar',
  'joanie-simon-mUgw8G6guGM-unsplash.jpg': '_default',
  'king_of_siam_01.png': 'king-of-siam',
  'lahori_london_02.png': 'lahori-london',
  'la_vita_02.png': 'la-vita',
  'layla_14.png': 'layla',
  'levant_01.png': 'levant',
  'manna_04.png': 'manna-restaurant',
  'mantu_01.png': 'mantu',
  'marhaba_01.png': 'marhaba-rusholme',
  'marhaba_blackburn_01.png': 'marhaba-blackburn',
  'marmaris_04.png': 'marmaris',
  'moonlight_02.png': 'moonlight',
  'noor_pasha_01.png': 'noor-pasha',
  'nur_cafe_01.png': 'nur-manchester',
  'old_bank_cafe_02.png': 'the-old-bank-cafe',
  'olio_01.png': 'olio-didsbury',
  'ora_02.png': 'ora-lounge',
  'pizzapino_01.png': 'pizza-pino',
  'rokka_culcheth_09.png': 'rokka-culcheth',
  'sdk_02.png': 'sdk',
  'simit_01.png': 'simit-palace',
  'solasta_huyton_03.png': 'solasta',
  'space_aigburth_02.png': 'space-cafe',
  'the-cod-father.jpg': 'the-cod-father',
  'the_mediterranian_kitchen_05.png': 'the-mediterranean-kitchen',
  'tiffin_box_01.png': 'tiffinbox',
  'tugra_03.png': 'tugra-preston',
  'vu_loungge_05.png': 'vu-lounge',
  'woodygrill_borehamwood_01.png': 'woody-grill-borehamwood',
  'woodygrill_dyne_01.png': 'woody-grill-dyne-road',
  'woodygrill_kilburn_04.png': 'woody-grill-kilburn',
  'woodygrill_neasdon_01.png': 'woody-grill-neasden',
  'woodygrill_northharrow_11.png': 'woody-grill-north-harrow',
  'woodygrill_wealdstone_02.png': 'woody-grill-wealdstone',
  'zalos_cafe_03.png': 'zalos-lymm',
}

/** Restaurants that pull their image from another branch of the same chain. */
const CHAIN_ALIAS: Record<string, string> = {
  'rokka-urmston': 'rokka-culcheth',
}

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true })

const formatBytes = (n: number) => `${(n / 1024).toFixed(1)}KB`

const knownSlugs = new Set(restaurants.map((r) => r.id))
const processedSlugs = new Set<string>()

function positionFor(slug: string) {
  const strategy = CROP_STRATEGY[slug] ?? 'attention'
  if (strategy === 'attention') return sharp.strategy.attention
  if (strategy === 'entropy') return sharp.strategy.entropy
  return strategy // 'top' | 'center' — sharp accepts string positions
}

async function optimizeOne(srcPath: string, outSlug: string): Promise<void> {
  const outName = outSlug === '_default' ? 'default.webp' : `${outSlug}.webp`
  const outPath = path.join(OUT_DIR, outName)
  const inBytes = statSync(srcPath).size

  await sharp(srcPath)
    .resize({
      width: TARGET_WIDTH,
      height: TARGET_HEIGHT,
      fit: 'cover',
      position: positionFor(outSlug),
      withoutEnlargement: false,
    })
    .webp({ quality: QUALITY, smartSubsample: true })
    .toFile(outPath)

  const outBytes = statSync(outPath).size
  const saved = (((inBytes - outBytes) / inBytes) * 100).toFixed(0)
  const strategyLabel = CROP_STRATEGY[outSlug] ?? 'attention'
  console.log(
    `  ${outName.padEnd(38)} ${formatBytes(inBytes).padStart(9)} → ${formatBytes(outBytes).padStart(8)}  (-${saved}%)  [${strategyLabel}]`,
  )
}

// Process every file in the curated folder.
const files = readdirSync(SRC_DIR).filter(
  (f) => /\.(png|jpg|jpeg)$/i.test(f) && !f.startsWith('.'),
)

console.log(`Optimizing ${files.length} files → ${OUT_DIR}\n`)

let unmatched: string[] = []
for (const file of files) {
  const slug = FILE_TO_SLUG[file]
  if (!slug) {
    unmatched.push(file)
    continue
  }
  await optimizeOne(path.join(SRC_DIR, file), slug)
  if (slug !== '_default') processedSlugs.add(slug)
}

// Apply chain aliases (copy already-optimized WebP to the aliased slug).
console.log('\nChain overrides:')
for (const [alias, source] of Object.entries(CHAIN_ALIAS)) {
  const src = path.join(OUT_DIR, `${source}.webp`)
  const dst = path.join(OUT_DIR, `${alias}.webp`)
  if (existsSync(src)) {
    copyFileSync(src, dst)
    console.log(`  ${alias}.webp  ←  ${source}.webp`)
    processedSlugs.add(alias)
  } else {
    console.log(`  SKIP ${alias} — source ${source}.webp not built`)
  }
}

// Report anomalies.
if (unmatched.length) {
  console.log('\n⚠️  Unmatched files (no slug mapping):')
  unmatched.forEach((f) => console.log(`  ${f}`))
}

const unknownTargets = [...processedSlugs].filter((s) => !knownSlugs.has(s))
if (unknownTargets.length) {
  console.log('\n⚠️  Wrote to slugs not in restaurants.ts:')
  unknownTargets.forEach((s) => console.log(`  ${s}`))
}

const restaurantsWithoutImage = restaurants
  .filter((r) => !processedSlugs.has(r.id))
  .map((r) => r.id)

console.log(
  `\n${processedSlugs.size} restaurants have an image, ${restaurantsWithoutImage.length} will fall back to default:`,
)
restaurantsWithoutImage.forEach((id) => console.log(`  ${id}`))
