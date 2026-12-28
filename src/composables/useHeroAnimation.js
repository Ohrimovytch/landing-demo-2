import { onBeforeUnmount, onMounted } from 'vue'
import gsap from 'gsap'
import '../styles/hero-animation.css'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

const TEXT = { y: 24, duration: 0.7, stagger: 0.12 }

/**
 * Поява тексту банера. Щоб вимкнути, приберіть виклик у PageHero.vue:
 * розмітка без нього має фінальний вигляд.
 */
export function useHeroAnimation(heroRef) {
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)

  let hero = null
  let timeline = null
  let stopped = false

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
  }

  // Текст одразу у фінальному стані
  function finishText() {
    stopped = true
    hero.classList.remove('hero--pending')
    timeline?.progress(1, true)
    timeline?.eventCallback('onComplete')?.()
    timeline?.kill()
    timeline = null
  }

  function onReducedMotionChange() {
    if (reducedMotion.matches) finishText()
  }

  onMounted(async () => {
    hero = heroRef.value
    reducedMotion.addEventListener('change', onReducedMotionChange)
    if (reducedMotion.matches) return

    hero.classList.add('hero--pending')

    // Помилка завантаження одного зображення не має лишити текст прихованим
    await Promise.allSettled([...hero.querySelectorAll('img')].map((img) => img.decode()))
    await document.fonts.ready
    if (!stopped) play()
  })

  onBeforeUnmount(() => {
    reducedMotion.removeEventListener('change', onReducedMotionChange)
    finishText()
  })
}
