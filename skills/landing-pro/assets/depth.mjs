// Escena Three.js gobernada por el scroll. Requiere three ≥ 0.160 y scene.mjs.
// El póster del HTML sigue visible sin WebGL, con movimiento reducido o si el contexto falla.
import * as THREE from 'three'
import {mountScene} from './scene.mjs'

// Fracción del camino por cuadro, igual a 60 Hz que a 120 Hz.
const follow = (dt, rate) => 1 - Math.pow(1 - rate, dt / 16.7)

export function disposeTree(object) {
  object.traverse(node => {
    node.geometry?.dispose()
    for (const material of [].concat(node.material ?? [])) {
      for (const value of Object.values(material)) if (value?.isTexture) value.dispose()
      for (const uniform of Object.values(material.uniforms ?? {})) uniform?.value?.isTexture && uniform.value.dispose()
      material.dispose()
    }
  })
}

// setup({THREE, scene, camera, renderer}) devuelve
//   rail     puntos Vector3 que recorre la cámara de p = 0 a p = 1 (mínimo dos)
//   aim      puntos Vector3 que mira la cámara, o uno solo
//   update   (p, segundos, renderer) => void, opcional, para lo que cambia con el progreso o el tiempo
//   live     true si algo se mueve sin scroll (shader con tiempo). Si es false solo se dibuja al cambiar
//   dispose  limpieza propia opcional
export function mountDepth(root, setup, {fov = 40, near = .1, far = 200, maxDpr = 2, ease = .12} = {}) {
  const stage = root.querySelector('[data-stage]')
  const canvas = root.querySelector('canvas[data-depth]')
  if (!stage || !canvas) throw new Error('Faltan [data-stage] o canvas[data-depth] en la escena')
  let renderer = null, scene = null, camera = null, world = null, rail = null, aim = null
  let frame = 0, last = 0, goal = 0, at = 0, fresh = true, seen = true, lost = false
  const eye = new THREE.Vector3()

  function fail(error) {
    close()
    root.setAttribute('data-depth-error', '')
    if (error) console.warn('Escena 3D desactivada.', error)
  }
  function size() {
    if (!renderer) return
    const w = stage.clientWidth, h = stage.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // En retrato conservar el campo horizontal de un encuadre 4:3 para no perder el sujeto.
    const wide = Math.max(camera.aspect, 4 / 3)
    const half = Math.tan(THREE.MathUtils.degToRad(fov) / 2) * wide / camera.aspect
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(half))
    camera.updateProjectionMatrix()
  }
  function open() {
    if (renderer || root.hasAttribute('data-depth-error')) return
    try {
      renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'})
      scene = new THREE.Scene()
      camera = new THREE.PerspectiveCamera(fov, 1, near, far)
      world = setup({THREE, scene, camera, renderer}) ?? {}
      const curve = points => points.length > 1 ? new THREE.CatmullRomCurve3(points, false, 'centripetal') : null
      rail = curve(world.rail ?? [])
      aim = Array.isArray(world.aim) ? curve(world.aim) : null
      size()
    } catch (error) { fail(error) }
  }
  function draw(now) {
    frame = 0
    if (!renderer || lost) return
    const dt = last ? Math.min(64, now - last) : 16.7
    last = now
    at = fresh ? goal : at + (goal - at) * follow(dt, ease)
    if (Math.abs(goal - at) < .0004) at = goal
    fresh = false
    if (rail) rail.getPoint(at, camera.position)
    if (aim) camera.lookAt(aim.getPoint(at, eye))
    else if (world.aim?.isVector3) camera.lookAt(world.aim)
    world.update?.(at, now / 1000, renderer)
    renderer.render(scene, camera)
    if (!root.hasAttribute('data-depth-ready')) root.setAttribute('data-depth-ready', '')
    if (seen && !document.hidden && (world.live || at !== goal)) kick()
  }
  function kick() {
    if (!frame && renderer && !lost) frame = window.requestAnimationFrame(draw)
  }
  function close() {
    window.cancelAnimationFrame(frame)
    frame = 0
    last = 0
    fresh = true
    root.removeAttribute('data-depth-ready')
    if (!renderer) return
    world?.dispose?.()
    if (scene) disposeTree(scene)
    renderer.dispose()
    renderer = scene = camera = world = rail = aim = null
  }
  function onLost(event) { event.preventDefault(); lost = true; root.removeAttribute('data-depth-ready') }
  function onBack() { lost = false; size(); kick() }
  function wake() { last = 0; kick() }

  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onBack)
  document.addEventListener('visibilitychange', wake)
  const io = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake() }, {rootMargin: '25% 0px'})
  io.observe(root)
  const ro = new ResizeObserver(() => { size(); kick() })
  ro.observe(stage)
  // mountScene decide cuándo hay recorrido. Al apagarse se libera la GPU y queda el póster.
  const release = mountScene(root, p => { goal = p; open(); kick() }, close)
  return () => {
    release()
    io.disconnect()
    ro.disconnect()
    document.removeEventListener('visibilitychange', wake)
    canvas.removeEventListener('webglcontextlost', onLost)
    canvas.removeEventListener('webglcontextrestored', onBack)
    close()
    root.removeAttribute('data-depth-error')
  }
}
