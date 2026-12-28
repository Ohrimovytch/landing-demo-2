// Стиснені WebP-копії шарів банера. Оригінали лише читаються.
// Для кожного файлу береться найвища якість, з якою він вкладається в maxKb
// і не стає важчим за оригінал. Запуск: npm run optimize:images
import { existsSync } from 'node:fs'
import { mkdir, stat, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const OUTPUT_DIR = 'assets/optimized/hero'
const QUALITY = { min: 30, max: 92 }

const HERO = 'assets/hero'
const LAYERS = `${HERO}/animations`

// sources: береться перший файл, який існує.
// resize зменшує до ширини, crop вирізає центр цієї ширини без зменшення
const IMAGES = [
  { name: 'bg-1920', sources: [`${LAYERS}/Banner_1920_clear.webp`], maxKb: 350 },
  { name: 'bg-2560', sources: [`${LAYERS}/Banner_2560_clear.webp`], maxKb: 550 },
  { name: 'bg-4840', sources: ['assets/WEBP/Banner_4840_clear.webp'], maxKb: 1536 },
  // Полотно 4840px, але товари лише посередині
  { name: 'fg-products-1920', sources: [`${LAYERS}/fg-products.webp.webp`], crop: 1920, maxKb: 300 },
  { name: 'fg-products-2560', sources: [`${LAYERS}/fg-products.webp.webp`], crop: 2560, maxKb: 450 },
  { name: 'spool-left', sources: [`${LAYERS}/Filament_1.webp`], maxKb: 60 },
  { name: 'spool-right', sources: [`${LAYERS}/Filament_2.webp`], maxKb: 60 },
  { name: 'shadow-left', sources: [`${LAYERS}/Shadow_1.webp`], maxKb: 60 },
  { name: 'shadow-right', sources: [`${LAYERS}/Shadow_2.webp`], maxKb: 60 },
  ...[375, 750].flatMap((width) => [
    {
      name: `bg-mobile-${width}`,
      sources: [
        `${HERO}/bg-mobile-750.webp`,
        `${LAYERS}/bg-mobile-750.webp`,
        // Без конфеті, але з товарами: шар fg-products накриває їх точно
        `${LAYERS}/Banner_750 clear.webp`,
      ],
      resize: width,
      maxKb: 150,
    },
    {
      name: `fg-products-mobile-${width}`,
      sources: [
        `${HERO}/fg-products-750.webp`,
        `${LAYERS}/fg-products-750.webp`,
        `${LAYERS}/fg-products750.webp.webp`,
      ],
      resize: width,
      maxKb: 150,
    },
  ]),
]

async function prepare(source, { crop, resize }) {
  let image = sharp(source)
  const { width, height } = await image.metadata()

  if (crop) image = image.extract({ left: Math.round((width - crop) / 2), top: 0, width: crop, height })
  if (resize) image = image.resize({ width: resize, withoutEnlargement: true })

  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true })
  return sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
}

async function encode(image, maxBytes) {
  let { min, max } = QUALITY
  let best = null

  while (min <= max) {
    const quality = Math.floor((min + max) / 2)
    const data = await image.clone().webp({ quality, effort: 6, smartSubsample: true }).toBuffer()
    if (data.length <= maxBytes) {
      best = { data, quality }
      min = quality + 1
    } else {
      max = quality - 1
    }
  }
  return best
}

async function optimize({ name, sources, maxKb, ...transform }) {
  const source = sources.find((path) => existsSync(path))
  if (!source) throw new Error(`Не знайдено жодного файлу для ${name}: ${sources.join(', ')}`)

  const { size } = await stat(source)
  const result = await encode(await prepare(source, transform), Math.min(maxKb * 1024, size))
  if (!result) throw new Error(`${name} не вкладається у ${maxKb} КБ навіть з якістю ${QUALITY.min}`)

  const output = `${OUTPUT_DIR}/${name}.webp`
  await writeFile(output, result.data)
  return {
    файл: output,
    оригінал: source,
    'до, КБ': Math.round(size / 1024),
    'після, КБ': Math.round(result.data.length / 1024),
    'межа, КБ': maxKb,
    якість: result.quality,
  }
}

await mkdir(OUTPUT_DIR, { recursive: true })
console.table(await Promise.all(IMAGES.map(optimize)))
