// Створює оптимізовані копії в assets/optimized/. Оригінали лише читає.
// Запуск: npm run optimize:images
import console from 'node:console'
import { copyFile, mkdir, stat, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import sharp from 'sharp'

const ASSETS = fileURLToPath(new URL('../assets/', import.meta.url))
const MIN_QUALITY = 20
const MAX_QUALITY = 95
const PARALLEL = 4

// Категорії показуються щонайбільше 70px заввишки, тож 2x = 140px
const CATEGORY_HEIGHT = 140
// Фото товару показується щонайбільше 421px завширшки, тож 2x = 842px.
// Менші оригінали не збільшуються.
const PRODUCT_WIDTH = 842

const category = (name) => ({
  from: `categories/WEBP/${name}.webp`,
  to: `categories/${name}.webp`,
  maxKb: 40,
  resize: { height: CATEGORY_HEIGHT },
})
const product = (name) => ({
  from: `products/${name}.png`,
  to: `products/${name}.webp`,
  maxKb: 60,
  resize: { width: PRODUCT_WIDTH },
})

const images = [
  { from: 'WEBP/BG_375.webp', to: 'BG_375.webp', maxKb: 200 },
  { from: 'WEBP/BG_1920.webp', to: 'BG_1920.webp', maxKb: 400 },
  { from: 'WEBP/BG_2560.webp', to: 'BG_2560.webp', maxKb: 700 },
  { from: 'WEBP/BG_4840.webp', to: 'BG_4840.webp', maxKb: 1500 },
  // Літера «х» у назві оригіналу кирилична. Файл 750px завширшки, для екранів 2x
  { from: 'WEBP/Banner_375 х2.png', to: 'Banner_375.webp', maxKb: 130 },
  { from: 'WEBP/Banner_1920.webp', to: 'Banner_1920.webp', maxKb: 400 },
  { from: 'WEBP/Banner_2560.webp', to: 'Banner_2560.webp', maxKb: 700 },
  { from: 'WEBP/Banner_4840.webp', to: 'Banner_4840.webp', maxKb: 1500 },
  ...['Monitor', 'PC_2', '3D printer', 'Filament', 'Invertor', 'Accumulator'].map(category),
  ...[
    'deye-sun-12k',
    'asus-rog-strix-xg259cms',
    'creality-pla-silky-shine',
    'creality-k1-max',
    'artline-gaming-x81white',
  ].map(product),
]

// Найвища якість, за якої файл вкладається в ліміт
async function encode(input, maxBytes) {
  let best = null
  let low = MIN_QUALITY
  let high = MAX_QUALITY
  let quality = MAX_QUALITY
  while (low <= high) {
    const data = await sharp(input.data, { raw: input.info })
      .webp({ quality, effort: 6, smartSubsample: true })
      .toBuffer()
    if (data.length <= maxBytes) {
      best = { data, quality }
      low = quality + 1
    } else {
      high = quality - 1
    }
    quality = Math.floor((low + high) / 2)
  }
  return best
}

const exists = (path) => stat(path).then(() => true, () => false)
const kb = (bytes) => Math.round(bytes / 1000)
const report = []

async function optimize({ from, to, maxKb, resize }) {
  if (!(await exists(ASSETS + from))) {
    console.warn(`Пропущено: немає ${from}. Наявна копія ${to} лишається без змін.`)
    return
  }
  let pipeline = sharp(ASSETS + from)
  if (resize) pipeline = pipeline.resize({ ...resize, withoutEnlargement: true })
  const input = await pipeline.raw().toBuffer({ resolveWithObject: true })
  const result = await encode(input, maxKb * 1000)
  if (!result) throw new Error(`${from} не вкладається в ${maxKb} КБ`)

  const target = `${ASSETS}optimized/${to}`
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, result.data)
  report[images.findIndex((image) => image.to === to)] = {
    file: to,
    size: `${input.info.width}x${input.info.height}`,
    beforeKb: kb((await stat(ASSETS + from)).size),
    afterKb: kb(result.data.length),
    quality: result.quality,
  }
}

const queue = [...images]
await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    while (queue.length) await optimize(queue.shift())
  }),
)

// Вектор уже легкий, тож копіюється без змін
await copyFile(`${ASSETS}SVG/Sale.svg`, `${ASSETS}optimized/Sale.svg`)

console.table(report.filter(Boolean))
