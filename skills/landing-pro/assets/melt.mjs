// Muro de imágenes en filas que derivan. El centro queda nítido y los bordes se funden
// con separación de color. WebGL sin dependencias. Usar con melt.css.
// Las filas y sus textos alternativos salen del HTML. Sin WebGL, sin CORS o si una
// imagen falla, ese mismo HTML queda a la vista.

const vertex = 'attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }'

// Un solo pase. Para cada píxel se calcula a qué punto de la disposición plana corresponde,
// en qué fila y tarjeta cae, y se lee esa tarjeta de una textura con todas las imágenes.
const fragment = /* glsl */`
precision highp float;
uniform sampler2D uAtlas;
uniform vec2 uRes, uCard, uGrid;
uniform vec4 uShift, uCount, uFirst;
uniform float uRows, uStep, uPitch, uRadius, uSpan, uSharp, uMelt, uSplit, uBlur, uWave, uTime;

float at(vec4 v, float i) {
  return dot(v, vec4(1.0 - step(0.5, i), step(0.5, i) - step(1.5, i), step(1.5, i) - step(2.5, i), step(2.5, i)));
}
float rounded(vec2 p, vec2 extent, float r) {
  vec2 q = abs(p) - extent + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// Color premultiplicado de la disposición plana en q, medido en píxeles desde el centro.
vec4 wall(vec2 q) {
  float row = floor(q.y / uPitch + uRows * 0.5);
  if (row < 0.0 || row > uRows - 1.0) return vec4(0.0);
  float f = q.x / uStep + at(uShift, row);
  float n = floor(f + 0.5);
  vec2 local = vec2((f - n) * uStep, q.y - (row - (uRows - 1.0) * 0.5) * uPitch);
  float alpha = clamp(0.5 - rounded(local, uCard * 0.5, uRadius), 0.0, 1.0);
  if (alpha <= 0.0) return vec4(0.0);
  float index = floor(mod(n + 0.5, at(uCount, row))) + at(uFirst, row);
  vec2 cell = vec2(floor(mod(index + 0.5, uGrid.x)), floor((index + 0.5) / uGrid.x));
  vec2 uv = clamp(local / uCard + 0.5, 0.003, 0.997);
  return vec4(texture2D(uAtlas, (cell + uv) / uGrid).rgb * alpha, alpha);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) - uRes * 0.5;
  // 0 en la franja central, 1 en el borde. Todo el efecto se multiplica por este valor.
  float e = smoothstep(uSharp, 1.05, abs(p.x) / uSpan);
  vec4 color;
  if (e < 0.002) {
    color = wall(p);
  } else {
    // El coste de las diez muestras solo se paga donde el efecto se ve.
    vec3 sum = vec3(0.0), weight = vec3(0.0);
    float alpha = 0.0, side = p.x < 0.0 ? -1.0 : 1.0;
    for (int i = 0; i < 10; i++) {
      float t = float(i) / 9.0;
      // Cada muestra se dobla un poco distinto. Al pesar rojo, verde y azul a lo largo de t aparece el espectro.
      float m = uMelt * e * e * (1.0 + (t - 0.5) * uSplit);
      float sink = 1.0 + 0.6 * m;
      vec2 q = vec2(p.x * (1.0 - 0.3 * m) / sink, p.y / (sink * (1.0 + 1.3 * m)));
      q += vec2((t - 0.5) * side, (fract(t * 5.37) - 0.5) * 0.6) * uBlur * e;
      q += uWave * e * uCard * vec2(0.05 * sin(p.y * 6.0 / uCard.y + uTime * 1.2), 0.03 * sin(p.x * 4.0 / uCard.x - uTime));
      vec4 s = wall(q);
      vec3 w = mix(vec3(1.0), max(vec3(1.0 - t * 1.8, 1.0 - abs(t - 0.5) * 2.0, t * 1.8 - 0.8), 0.0), uSplit);
      sum += s.rgb * w;
      weight += w;
      alpha += s.a;
    }
    color = vec4(sum / max(weight, vec3(0.001)), alpha / 10.0);
  }
  vec2 rim = 0.5 - abs(p) / uRes;
  gl_FragColor = color * smoothstep(0.0, 0.05, rim.x) * smoothstep(0.0, 0.06, rim.y);
}`

const names = ['uAtlas', 'uRes', 'uCard', 'uGrid', 'uShift', 'uCount', 'uFirst', 'uRows', 'uStep', 'uPitch',
  'uRadius', 'uSpan', 'uSharp', 'uMelt', 'uSplit', 'uBlur', 'uWave', 'uTime']
const mod = (n, m) => ((n % m) + m) % m
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))

function program(gl) {
  const made = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map((type, i) => {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, i ? fragment : vertex)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
    return shader
  })
  const prog = gl.createProgram()
  for (const shader of made) gl.attachShader(prog, shader)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog))
  return {prog, made}
}

function picture(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('No se pudo cargar ' + src))
    image.src = src
  })
}

// Todas las imágenes recortadas a la forma de la tarjeta en un solo lienzo.
export function packAtlas(images, ratio, limit) {
  const cols = Math.ceil(Math.sqrt(images.length)), rows = Math.ceil(images.length / cols)
  let w = Math.min(640, Math.floor(limit / cols)), h = Math.round(w / ratio)
  if (h * rows > limit) { h = Math.floor(limit / rows); w = Math.round(h * ratio) }
  const canvas = document.createElement('canvas')
  canvas.width = cols * w
  canvas.height = rows * h
  const ctx = canvas.getContext('2d')
  images.forEach((image, i) => {
    const x = (i % cols) * w, y = Math.floor(i / cols) * h
    const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight)
    const dw = image.naturalWidth * scale, dh = image.naturalHeight * scale
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, w, h)
    ctx.clip()
    ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
    ctx.restore()
  })
  return {canvas, cols, rows}
}

// speed  deriva en px por segundo. Las filas alternan el sentido
// sharp  fracción central que queda intacta, de 0 a 0.95
// melt   cuánto se hunden, estiran y arrastran los bordes. 0 lo desactiva
// split  separación de color en el arrastre, de 0 a 1
// blur   desenfoque en el borde, en px
// wave   ondulación lenta del borde fundido, de 0 a 1
export function mountMelt(root, {speed = 30, sharp = .5, melt = 1, split = .7, blur = 16, wave = .2, maxDpr = 1.5} = {}) {
  const canvas = root.querySelector('canvas[data-melt]')
  const lists = [...root.querySelectorAll('[data-melt-row]')].filter(list => list.querySelector('img')).slice(0, 4)
  if (!canvas || !lists.length) throw new Error('Faltan canvas[data-melt] o listas [data-melt-row] con imágenes')
  const rows = lists.map(list => [...list.querySelectorAll('img')])
  const first = []
  rows.reduce((total, row) => { first.push(total); return total + row.length }, 0)
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
  const button = root.querySelector('[data-melt-pause]')
  const pos = rows.map((row, r) => r * .4 % 1), vel = rows.map(() => 0)
  let gl = null, parts = null, uniform = {}, atlas = null, box = null
  let frame = 0, last = 0, seen = true, paused = false, drag = null, closed = false

  function measure() {
    const card = rows[0][0]
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
    const gap = parseFloat(getComputedStyle(lists[0]).columnGap) || 0
    box = {
      dpr, w: root.clientWidth, h: root.clientHeight, cw: card.offsetWidth, ch: card.offsetHeight,
      step: card.offsetWidth + gap,
      pitch: lists.length > 1 ? lists[1].offsetTop - lists[0].offsetTop : card.offsetHeight,
      radius: parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0,
    }
  }
  function draw(now) {
    if (!gl || !atlas || !box.cw) return
    const {dpr} = box, w = Math.round(box.w * dpr), h = Math.round(box.h * dpr)
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    const pad = list => [list[0] ?? 0, list[1] ?? 0, list[2] ?? 0, list[3] ?? 0]
    gl.viewport(0, 0, w, h)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1i(uniform.uAtlas, 0)
    gl.uniform2f(uniform.uRes, w, h)
    gl.uniform2f(uniform.uCard, box.cw * dpr, box.ch * dpr)
    gl.uniform2f(uniform.uGrid, atlas.cols, atlas.rows)
    gl.uniform4fv(uniform.uShift, pad(pos))
    gl.uniform4fv(uniform.uCount, pad(rows.map(row => row.length)).map(n => n || 1))
    gl.uniform4fv(uniform.uFirst, pad(first))
    gl.uniform1f(uniform.uRows, rows.length)
    gl.uniform1f(uniform.uStep, box.step * dpr)
    gl.uniform1f(uniform.uPitch, box.pitch * dpr)
    gl.uniform1f(uniform.uRadius, Math.min(box.radius, box.cw / 2, box.ch / 2) * dpr)
    // En pantallas estrechas el efecto se mide contra 300 px para que el centro siga limpio.
    gl.uniform1f(uniform.uSpan, Math.max(box.w / 2, 300) * dpr)
    gl.uniform1f(uniform.uSharp, clamp(sharp, 0, .95))
    gl.uniform1f(uniform.uMelt, melt)
    gl.uniform1f(uniform.uSplit, clamp(split, 0, 1))
    gl.uniform1f(uniform.uBlur, blur * dpr)
    gl.uniform1f(uniform.uWave, calm.matches ? 0 : wave)
    gl.uniform1f(uniform.uTime, now / 1000)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    if (!root.hasAttribute('data-melt-ready')) root.setAttribute('data-melt-ready', '')
  }
  function tick(now) {
    frame = 0
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0
    last = now
    // La velocidad se acerca a su destino por tiempo transcurrido, igual a 60 que a 120 Hz.
    const ease = 1 - Math.exp(-dt * 2.5)
    let moving = false
    rows.forEach((row, r) => {
      if (drag?.row === r) return
      const goal = paused || calm.matches ? 0 : (r % 2 ? 1 : -1) * speed / Math.max(1, box.step)
      vel[r] += (goal - vel[r]) * ease
      if (goal === 0 && Math.abs(vel[r]) < .001) vel[r] = 0
      pos[r] = mod(pos[r] + vel[r] * dt, row.length)
      moving ||= goal !== 0 || vel[r] !== 0
    })
    draw(now)
    if (seen && !document.hidden && (moving || drag)) ask()
  }
  function ask() {
    if (!frame && gl && atlas && !closed) frame = window.requestAnimationFrame(tick)
  }
  function wake() { last = 0; ask() }

  // Arrastre horizontal de una fila. El desplazamiento vertical de la página sigue siendo nativo.
  function rowAt(clientY) {
    const rect = canvas.getBoundingClientRect()
    return clamp(Math.floor((clientY - rect.top - rect.height / 2) / box.pitch + rows.length / 2), 0, rows.length - 1)
  }
  function down(event) {
    if (event.button !== 0 || !atlas) return
    const row = rowAt(event.clientY)
    drag = {row, x: event.clientX, from: pos[row], lastX: event.clientX, lastT: performance.now(), v: 0}
    canvas.setPointerCapture(event.pointerId)
    root.setAttribute('data-melt-drag', '')
    ask()
  }
  function move(event) {
    if (!drag) return
    const now = performance.now()
    drag.v = drag.v * .4 + (event.clientX - drag.lastX) / Math.max(1, now - drag.lastT) * .6
    drag.lastX = event.clientX
    drag.lastT = now
    pos[drag.row] = mod(drag.from - (event.clientX - drag.x) / box.step, rows[drag.row].length)
  }
  function up() {
    if (!drag) return
    // Al soltar, la fila conserva el impulso y vuelve sola a su deriva.
    vel[drag.row] = performance.now() - drag.lastT > 80 ? 0 : clamp(-drag.v * 1000 / box.step, -25, 25)
    drag = null
    root.removeAttribute('data-melt-drag')
    wake()
  }
  function toggle() {
    paused = !paused
    button.setAttribute('aria-pressed', String(paused))
    wake()
  }
  function lost(event) {
    event.preventDefault()
    window.cancelAnimationFrame(frame)
    frame = 0
    atlas = null
    root.removeAttribute('data-melt-ready')
  }

  const io = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake() })
  const ro = new ResizeObserver(() => { measure(); wake() })
  const release = () => {
    closed = true
    window.cancelAnimationFrame(frame)
    io.disconnect()
    ro.disconnect()
    calm.removeEventListener('change', wake)
    document.removeEventListener('visibilitychange', wake)
    button?.removeEventListener('click', toggle)
    for (const [type, handler] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['webglcontextlost', lost]]) canvas.removeEventListener(type, handler)
    if (gl && parts && !gl.isContextLost()) {
      gl.useProgram(null)
      for (const shader of parts.made) { gl.detachShader(parts.prog, shader); gl.deleteShader(shader) }
      gl.deleteProgram(parts.prog)
      gl.deleteBuffer(parts.quad)
      gl.deleteTexture(parts.texture)
    }
    root.removeAttribute('data-melt-ready')
    root.removeAttribute('data-melt-drag')
  }

  try {
    gl = canvas.getContext('webgl', {alpha: true, antialias: false, premultipliedAlpha: true})
    if (!gl) return release
    parts = program(gl)
    gl.useProgram(parts.prog)
    parts.quad = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, parts.quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const where = gl.getAttribLocation(parts.prog, 'aPos')
    gl.enableVertexAttribArray(where)
    gl.vertexAttribPointer(where, 2, gl.FLOAT, false, 0, 0)
    parts.texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, parts.texture)
    for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value)
    for (const name of names) uniform[name] = gl.getUniformLocation(parts.prog, name)
  } catch (error) {
    console.warn('Muro de imágenes sin WebGL, queda la versión estática.', error)
    gl = null
    return release
  }
  measure()
  Promise.all(rows.flat().map(image => picture(image.currentSrc || image.src))).then(images => {
    if (closed || !box.cw) return
    const packed = packAtlas(images, box.cw / box.ch, Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)))
    // Una imagen de otro origen sin CORS contamina el lienzo y esta subida falla.
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, packed.canvas)
    atlas = {cols: packed.cols, rows: packed.rows}
    wake()
  }).catch(error => console.warn('Muro de imágenes en versión estática.', error))

  io.observe(root)
  ro.observe(root)
  calm.addEventListener('change', wake)
  document.addEventListener('visibilitychange', wake)
  button?.addEventListener('click', toggle)
  button?.setAttribute('aria-pressed', 'false')
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  canvas.addEventListener('webglcontextlost', lost)
  return release
}
