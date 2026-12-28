import { onBeforeUnmount, onMounted } from 'vue'
import gsap from 'gsap'
import confetti from 'canvas-confetti'
import '../styles/hero-animation.css'

// ── Налаштування конфеті ──
// Частинки трьох розмірів: більші летять швидше й падають важче.
// Сила пострілу: більше — вище злітають
const START_VELOCITY = { large: 24, medium: 21, small: 18 }
// Швидкість падіння: менше — повільніше
const GRAVITY = { large: 0.6, medium: 0.52, small: 0.45 }
// Яка частка швидкості лишається після кожного кадру: менше — різкіше гальмування
const DECAY = 0.88
// Тривалість життя в кадрах (60 = 1 с); частинка весь цей час поступово зникає
const TICKS = { min: 450, max: 550 }
// Бічне знесення: від -DRIFT до DRIFT
const DRIFT = 0.6
// Пауза між викидами в секундах
const BURST_PAUSE = 0.1
// Автозалп: кількість викидів і частинок загалом, порівну на дві точки
const SALVO_BURSTS = { desktop: 5, mobile: 4 }
const SALVO_PARTICLES = { desktop: 120, mobile: 48 }
// Клік: кількість викидів і частинок в одному викиді
const CLICK_BURSTS = 2
const CLICK_PARTICLES = { desktop: 36, mobile: 21 }
// Найменший інтервал між кліками в мілісекундах
const CLICK_INTERVAL = 400
// Лінія «підлоги» у відсотках висоти банера: основа принтера в шарі товарів.
// Нижче неї конфеті не видно
const FLOOR_Y = { desktop: 82, mobile: 89 }
// За скільки відсотків до підлоги частинки починають тьмяніти
const FLOOR_FADE = 15
// Початок автозалпу: секунди від початку появи тексту
const SALVO_START = 1.3

const DESKTOP_QUERY = '(min-width: 768px)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

const TEXT = { y: 24, duration: 0.7, stagger: 0.12 }

// Частки ширини й висоти: біля верхніх країв принтера й інвертора на горизонтальному
// банері, принтера й монітора на вертикальному. Нижче не можна: м'який постріл
// підіймає частинки лише на ~100px, і вони лишилися б схованими за товарами
const SALVO_POINTS = {
  landscape: [{ x: 0.49, y: 0.33 }, { x: 0.785, y: 0.25 }],
  portrait: [{ x: 0.36, y: 0.55 }, { x: 0.72, y: 0.67 }],
}

const INTERACTIVE = 'a, button, input, select, textarea, label, summary, [role="button"], [tabindex]'

// #fcda4b — жовтий із Figma, решта зняті з намальованих конфеті банера
const CONFETTI_COLORS = ['#fcda4b', '#f2e1b9', '#dbbb84', '#bf9860', '#a57a3f']
const CONFETTI_SHAPE = 'M0 0h4v12h-4z'
// Викид ділиться порівну між групами
const GROUPS = [
  { name: 'large', size: 1.3, spread: 55 },
  { name: 'medium', size: 1, spread: 65 },
  { name: 'small', size: 0.75, spread: 75 },
]
const MOCKUP_WIDTH = 1920

/**
 * Поява тексту банера, залп конфеті після неї та конфеті за кліком. Щоб вимкнути все,
 * приберіть виклик у PageHero.vue: розмітка без нього має фінальний вигляд.
 */
export function useHeroAnimation(heroRef) {
  const desktop = window.matchMedia(DESKTOP_QUERY)
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)

  let hero = null
  let timeline = null
  let canvas = null
  let cannon = null
  let shapes = null
  let clickBursts = null
  let hint = null
  let hintDismissed = false
  let lastClick = -Infinity
  let stopped = false

  function removeConfetti() {
    cannon?.reset()
    canvas?.remove()
    cannon = null
    canvas = null
  }

  function createCannon() {
    canvas = document.createElement('canvas')
    canvas.className = 'hero__confetti'
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.setProperty('--floor-desktop', `${FLOOR_Y.desktop}%`)
    canvas.style.setProperty('--floor-mobile', `${FLOOR_Y.mobile}%`)
    canvas.style.setProperty('--floor-fade', `${FLOOR_FADE}%`)
    // Над фоном, але під товарами, котушками й текстом
    hero.querySelector('.hero__scene').before(canvas)
    cannon = confetti.create(canvas, { resize: true, disableForReducedMotion: true })
  }

  async function fire(origin, particles) {
    if (!cannon) createCannon()

    const firedCanvas = canvas
    const scalar = gsap.utils.clamp(1.2, 2.6, 2.6 * hero.clientWidth / MOCKUP_WIDTH)

    await Promise.all(GROUPS.map(({ name, size, spread }) => cannon({
      angle: 90,
      spread,
      startVelocity: START_VELOCITY[name],
      gravity: GRAVITY[name],
      decay: DECAY,
      ticks: Math.round(gsap.utils.random(TICKS.min, TICKS.max)),
      origin,
      particleCount: Math.round(particles / GROUPS.length),
      scalar: scalar * size,
      drift: gsap.utils.random(-DRIFT, DRIFT),
      shapes,
      colors: CONFETTI_COLORS,
    })))
    if (canvas === firedCanvas) removeConfetti()
  }

  // Серія викидів, яку можна зупинити через kill()
  function repeatBursts(count, burst) {
    const bursts = gsap.timeline()
    for (let index = 0; index < count; index += 1) {
      bursts.call(burst, null, index * BURST_PAUSE)
    }
    return bursts
  }

  function fireSalvoBurst() {
    const box = hero.getBoundingClientRect()
    const isPortrait = box.height > box.width
    const points = isPortrait ? SALVO_POINTS.portrait : SALVO_POINTS.landscape
    const screen = desktop.matches ? 'desktop' : 'mobile'
    // На екранах понад 1920px сцена вужча за банер
    const scene = hero.querySelector('.hero__scene').getBoundingClientRect()

    points.forEach(({ x, y }) => fire({
      x: (scene.left - box.left + x * scene.width) / box.width,
      y: (scene.top - box.top + y * scene.height) / box.height,
    }, SALVO_PARTICLES[screen] / SALVO_BURSTS[screen] / points.length))
  }

  function onClick(event) {
    if (event.target.closest(INTERACTIVE)) return
    if (event.timeStamp - lastClick < CLICK_INTERVAL) return

    lastClick = event.timeStamp
    hintDismissed = true
    removeHint()

    const box = hero.getBoundingClientRect()
    const origin = {
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
    }
    const particles = desktop.matches ? CLICK_PARTICLES.desktop : CLICK_PARTICLES.mobile
    clickBursts = repeatBursts(CLICK_BURSTS, () => fire(origin, particles))
  }

  function removeHint() {
    hint?.remove()
    hint = null
  }

  function addHint() {
    if (hintDismissed) return
    hint = document.createElement('span')
    hint.className = 'hero__hint'
    hint.setAttribute('aria-hidden', 'true')
    hint.textContent = '✨'
    hero.append(hint)
  }

  function enableConfetti() {
    // Розрахунок повільний, тож робиться один раз наперед, щоб не збивати паузи викидів
    shapes ??= [confetti.shapeFromPath(CONFETTI_SHAPE)]
    hero.classList.add('hero--interactive')
    hero.addEventListener('click', onClick)
    addHint()
  }

  function disableConfetti() {
    hero.classList.remove('hero--interactive')
    hero.removeEventListener('click', onClick)
    removeHint()
    clickBursts?.kill()
    removeConfetti()
  }

  function play() {
    const text = [...hero.querySelectorAll('[data-hero="text"]')]

    // Початкові стани gsap ставить синхронно, тому блимання між класами немає
    hero.classList.replace('hero--pending', 'hero--animating')
    timeline = gsap.timeline({
      onComplete: () => {
        gsap.set(text, { clearProps: 'transform,opacity' })
        hero.classList.remove('hero--animating')
      },
    })
    timeline.from(text, {
      y: TEXT.y,
      opacity: 0,
      duration: TEXT.duration,
      stagger: TEXT.stagger,
      ease: 'power2.out',
    }, 0)
    const count = desktop.matches ? SALVO_BURSTS.desktop : SALVO_BURSTS.mobile
    timeline.add(repeatBursts(count, fireSalvoBurst), SALVO_START)
  }

  // Текст одразу у фінальному стані, залп скасовано
  function finishText() {
    stopped = true
    hero.classList.remove('hero--pending')
    timeline?.progress(1, true)
    timeline?.eventCallback('onComplete')?.()
    timeline?.kill()
    timeline = null
  }

  function onReducedMotionChange() {
    if (reducedMotion.matches) {
      finishText()
      disableConfetti()
    } else {
      enableConfetti()
    }
  }

  onMounted(async () => {
    hero = heroRef.value
    reducedMotion.addEventListener('change', onReducedMotionChange)
    if (reducedMotion.matches) return

    hero.classList.add('hero--pending')
    enableConfetti()

    // Помилка завантаження одного зображення не має лишити текст прихованим
    await Promise.allSettled([...hero.querySelectorAll('img')].map((img) => img.decode()))
    await document.fonts.ready
    if (!stopped) play()
  })

  onBeforeUnmount(() => {
    reducedMotion.removeEventListener('change', onReducedMotionChange)
    finishText()
    disableConfetti()
  })
}
