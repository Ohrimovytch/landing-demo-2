// Стиснені WebP-копії шарів мобільного банера: 1x (375 px) і 2x (750 px).
// Оригінали лише читаються. Запуск: npm run optimize:images
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const OUTPUT_DIR = 'assets/hero/optimized'
const MAX_BYTES = 150 * 1024
const WIDTHS = [375, 750]
const QUALITIES = [85, 80, 75, 70, 65, 60, 55, 50]

// Береться перший файл, який існує
const LAYERS = [
  {
    name: 'bg-mobile',
    sources: [
      'assets/hero/bg-mobile-750.webp',
      'assets/hero/animations/bg-mobile-750.webp',
      // Без конфеті, але з товарами: шар fg-products накриває їх точно
      'assets/hero/animations/Banner_750 clear.webp',
    ],
  },
  {
    name: 'fg-products',
    sources: [
      'assets/hero/fg-products-750.webp',
      'assets/hero/animations/fg-products-750.webp',
      'assets/hero/animations/fg-products750.webp.webp',
    ],
  },
]

async function encode(source, width) {
  for (const quality of QUALITIES) {
    const data = await sharp(source).resize({ width }).webp({ quality, effort: 6 }).toBuffer()
    if (data.length <= MAX_BYTES) return { data, quality }
  }
  throw new Error(`${source} (${width}px) не вкладається у 150 КБ`)
}

await mkdir(OUTPUT_DIR, { recursive: true })

for (const { name, sources } of LAYERS) {
  const source = sources.find((path) => existsSync(path))
  if (!source) throw new Error(`Не знайдено жодного файлу для ${name}: ${sources.join(', ')}`)

  for (const width of WIDTHS) {
    const { data, quality } = await encode(source, width)
    const output = `${OUTPUT_DIR}/${name}-${width}.webp`
    await writeFile(output, data)
    console.log(`${source} -> ${output}: ${Math.round(data.length / 1024)} КБ, якість ${quality}`)
  }
}
