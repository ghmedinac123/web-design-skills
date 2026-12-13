// Secuencia de imágenes en canvas gobernada por el scroll. Requiere scene.mjs.
// Usar cuando el vídeo no busca con precisión, sobre todo al retroceder.
import {mountScene} from './scene.mjs'

// src(i) devuelve la URL del cuadro i, de 0 a count − 1.
// keep    cuadros decodificados en memoria. Cada uno ocupa ancho × alto × 4 bytes
// ahead   cuadros que se piden por delante en el sentido del desplazamiento
export function bindFrames(root, canvas, {count, src, keep = 24, ahead = 6, parallel = 4, maxDpr = 2}) {
  if (!(count > 0) || typeof src !== 'function') throw new RangeError('Indica count y src(i)')
  const ctx = canvas.getContext('2d')
  const ready = new Map(), pending = new Map(), bad = new Set()
  let target = 0, shown = -1, direction = 1, closed = false

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
    if (!w || !h || (canvas.width === w && canvas.height === h)) return
    canvas.width = w
    canvas.height = h
    shown = -1
    paint()
  }
  // El cuadro cargado más cercano al pedido. El último válido permanece mientras llega el exacto.
  function nearest() {
    let best = -1
    for (const i of ready.keys()) if (best < 0 || Math.abs(i - target) < Math.abs(best - target)) best = i
    return best
  }
  function paint() {
    const i = ready.has(target) ? target : nearest()
    if (i < 0 || i === shown || !ctx) return
    const image = ready.get(i)
    const scale = Math.max(canvas.width / image.width, canvas.height / image.height)
    const w = image.width * scale, h = image.height * scale
    ctx.drawImage(image, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h)
    shown = i
    root.setAttribute('data-frames-ready', '')
  }
  function evict() {
    while (ready.size > keep) {
      let far = -1
      for (const i of ready.keys()) if (i !== shown && (far < 0 || Math.abs(i - target) > Math.abs(far - target))) far = i
      if (far < 0) return
      ready.get(far).close()
      ready.delete(far)
    }
  }
  async function load(i) {
    if (closed || i < 0 || i >= count || ready.has(i) || bad.has(i) || pending.has(i) || pending.size >= parallel) return
    const abort = new AbortController()
    pending.set(i, abort)
    try {
      const reply = await fetch(src(i), {signal: abort.signal})
      if (!reply.ok) throw new Error('Cuadro ' + i + ' no disponible')
      const image = await createImageBitmap(await reply.blob())
      if (closed) return image.close()
      ready.set(i, image)
      evict()
      paint()
    } catch (error) {
      if (error.name === 'AbortError') return
      // Un cuadro que falla no se vuelve a pedir. Si fallan varios sin ninguno válido, queda el póster.
      bad.add(i)
      if (bad.size >= 3 && !ready.size) root.setAttribute('data-frames-error', '')
    } finally {
      pending.delete(i)
      if (!closed) queue()
    }
  }
  function queue() {
    // Abandonar lo que quedó lejos tras un salto de scroll.
    for (const [i, abort] of pending) if (Math.abs(i - target) > ahead * 2) abort.abort()
    load(target)
    for (let n = 1; n <= ahead; n++) { load(target + n * direction); if (n <= 2) load(target - n * direction) }
  }
  const ro = new ResizeObserver(fit)
  ro.observe(canvas)
  const release = mountScene(root, p => {
    const next = Math.round(p * (count - 1))
    if (next !== target) direction = next > target ? 1 : -1
    target = next
    fit()
    paint()
    queue()
  })
  return () => {
    closed = true
    release()
    ro.disconnect()
    for (const abort of pending.values()) abort.abort()
    for (const image of ready.values()) image.close()
    ready.clear()
    root.removeAttribute('data-frames-ready')
    root.removeAttribute('data-frames-error')
  }
}
