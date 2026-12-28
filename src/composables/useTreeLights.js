import { onBeforeUnmount, onMounted } from 'vue'
import { LIGHT_COLORS, treeLights, treeStar } from '../data/treeLights.js'
import '../styles/tree-lights.css'

// ── Налаштування хвилі (час у секундах) ──
// Скільки точка розгоряється
const RISE = 1.4
// Скільки точка гасне
const FALL = 1.8
// За скільки хвиля проходить усю гірлянду; потім починається знову від зірки
const CYCLE = 9.5
// Найменша яскравість точок і зірки: 0 — зовсім гаснуть, 1 — не змінюються
const MIN_OPACITY = 0.12
// У скільки разів збільшується сяйво зірки на піку
const STAR_SCALE = 1.06

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

const EASING = 'ease-in-out'
const LIGHT_FRAMES = [
  { offset: 0, opacity: MIN_OPACITY, easing: EASING },
  { offset: RISE / CYCLE, opacity: 1, easing: EASING },
  { offset: (RISE + FALL) / CYCLE, opacity: MIN_OPACITY },
  { offset: 1, opacity: MIN_OPACITY },
]
// Зірка розгоряється на старті хвилі й гасне до кінця циклу
const STAR_FRAMES = [
  { offset: 0, opacity: MIN_OPACITY, transform: 'scale(1)', easing: EASING },
  { offset: RISE / CYCLE, opacity: 1, transform: `scale(${STAR_SCALE})`, easing: EASING },
  { offset: 1, opacity: MIN_OPACITY, transform: 'scale(1)' },
]

function createElement(tag, className) {
  const element = document.createElement(tag)
  element.className = className
  return element
}

function place(element, { x, y, size }) {
  element.style.setProperty('--x', x)
  element.style.setProperty('--y', y)
  element.style.setProperty('--size', size)
  return element
}

function createLight(light) {
  const element = place(createElement('i', 'hero__light'), light)
  element.style.setProperty('--color', LIGHT_COLORS[light.color])
  return element
}

function animate(element, frames, delay) {
  return element.animate(frames, {
    duration: CYCLE * 1000,
    delay: delay * 1000,
    iterations: Infinity,
    // До своєї черги точка тримає найменшу яскравість
    fill: 'backwards',
  })
}

/**
 * Хвиля світла вздовж гірлянди й сяйво зірки на ялинці банера. Щоб вимкнути,
 * приберіть виклик у PageHero.vue: шар додається лише звідси.
 */
export function useTreeLights(heroRef) {
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)

  let layer = null
  let lights = []
  let star = null
  let animations = []
  let observer = null
  let isVisible = true

  function stop() {
    animations.forEach((animation) => animation.cancel())
    animations = []
  }

  // Без анімацій світло статичне
  function start() {
    stop()
    if (reducedMotion.matches) return

    const step = CYCLE / treeLights.length
    animations = [
      animate(star, STAR_FRAMES, 0),
      ...lights.map((element, index) => animate(element, LIGHT_FRAMES, treeLights[index].order * step)),
    ]
    updatePlayback()
  }

  // Поза екраном хвиля стоїть на паузі
  function updatePlayback() {
    animations.forEach((animation) => (isVisible ? animation.play() : animation.pause()))
  }

  onMounted(() => {
    const hero = heroRef.value
    layer = createElement('div', 'hero__lights')
    layer.setAttribute('aria-hidden', 'true')
    lights = treeLights.map(createLight)
    star = place(createElement('i', 'hero__light hero__light--star'), treeStar)
    layer.append(...lights, star)
    // Над фоном, але під конфеті й товарами
    hero.querySelector('picture').after(layer)

    start()
    reducedMotion.addEventListener('change', start)
    observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      updatePlayback()
    })
    observer.observe(hero)
  })

  onBeforeUnmount(() => {
    reducedMotion.removeEventListener('change', start)
    observer?.disconnect()
    stop()
    layer?.remove()
  })
}
