// Importar en el cliente. Una sección en el flujo del documento, sin scroll interno.
export const clamp = x => Math.min(1, Math.max(0, x))
export const progress = (top, height, stageHeight) =>
  height > stageHeight ? clamp(-top / (height - stageHeight)) : 0
export const phase = (p, start, end) => clamp((p - start) / (end - start))

export function mountScene(root, paint, reset = () => {}) {
  const stage = root.querySelector('[data-stage]')
  if (!stage) throw new Error('Falta [data-stage] en la escena')
  const mq = window.matchMedia('(prefers-reduced-motion: reduce), (max-height: 30rem)')
  let frame = 0, active = false
  function draw() {
    frame = 0
    if (!active) return
    const box = root.getBoundingClientRect()
    const p = progress(box.top, box.height, stage.getBoundingClientRect().height)
    paint(p)
  }
  function schedule() {
    if (active && !frame) frame = window.requestAnimationFrame(draw)
  }
  const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule)
  function stop() {
    if (!active) return
    active = false
    window.cancelAnimationFrame(frame)
    frame = 0
    ro?.disconnect()
    for (const type of ['scroll','resize','pageshow']) window.removeEventListener(type, schedule)
    root.removeAttribute('data-scrub')
    reset()
  }
  function sync() {
    if (mq.matches) return stop()
    if (active) return
    active = true
    root.setAttribute('data-scrub', '')
    ro?.observe(root)
    ro?.observe(stage)
    for (const type of ['scroll','resize','pageshow']) window.addEventListener(type, schedule, {passive:true})
    schedule()
  }
  mq.addEventListener('change', sync)
  sync()
  return () => { mq.removeEventListener('change', sync); stop() }
}

// Para vídeo decorativo, mudo, con poster y sin autoplay ni controles.
export function bindFilm(root, film, fps = 30) {
  if (!(fps > 0 && Number.isFinite(fps))) throw new RangeError('FPS inválidos')
  let target = null
  film.pause()
  function seek() {
    if (target === null || film.seeking || !Number.isFinite(film.duration) ||
        film.duration <= 0 || film.readyState < 1 || film.error) return
    const t = target * Math.max(0, film.duration - 1 / fps)
    if (Math.abs(film.currentTime - t) > 0.5 / fps) film.currentTime = t
  }
  function reset() { target = null }
  function fail() { root.setAttribute('data-film-error',''); reset() }
  const release = mountScene(root, p => { target = p; seek() }, reset)
  film.addEventListener('loadedmetadata', seek)
  film.addEventListener('seeked', seek)
  film.addEventListener('error', fail)
  if (film.error) fail()
  return () => {
    release()
    film.removeEventListener('loadedmetadata', seek)
    film.removeEventListener('seeked', seek)
    film.removeEventListener('error', fail)
    root.removeAttribute('data-film-error')
  }
}
