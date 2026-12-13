// Lenis y GSAP ScrollTrigger con un solo reloj. Requiere gsap ≥ 3.12 y lenis ≥ 1.1.
// Importar también 'lenis/dist/lenis.css' una vez en la aplicación.
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

// Una instancia por página. El tacto conserva su inercia nativa y con movimiento reducido
// Lenis sigue al dispositivo sin suavizar. Devuelve la limpieza.
export function mountSmooth(options = {}) {
  const lenis = new Lenis({autoRaf: false, anchors: true, ...options})
  const tick = time => lenis.raf(time * 1000)
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis.destroy()
  }
}

// Sección fijada cuyo progreso sigue al scroll. build(timeline, section) añade los tramos.
// Con movimiento reducido no se crea nada y la sección queda en su estado final del CSS.
export function pinStory(section, build, {distance = '+=250%', scrub = true} = {}) {
  const mm = gsap.matchMedia()
  mm.add('(prefers-reduced-motion: no-preference) and (min-height: 30rem)', () => {
    const timeline = gsap.timeline({
      defaults: {ease: 'none'},
      scrollTrigger: {trigger: section, start: 'top top', end: distance, pin: true, scrub, invalidateOnRefresh: true},
    })
    build(timeline, section)
  }, section)
  // Las fuentes y los medios cambian las medidas después del primer cálculo.
  const refresh = () => ScrollTrigger.refresh()
  document.fonts?.ready.then(refresh)
  window.addEventListener('load', refresh, {once: true})
  return () => {
    window.removeEventListener('load', refresh)
    mm.revert()
  }
}
