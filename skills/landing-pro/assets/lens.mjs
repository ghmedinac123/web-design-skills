// Mapa RG para el borde de un rectángulo redondeado. El centro queda neutro.
export function fillMap(pixels, w, h, radius, rim) {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2))
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x + .5 - w / 2, v = y + .5 - h / 2
    const dx = Math.abs(u) - w / 2 + r, dy = Math.abs(v) - h / 2 + r
    const length = Math.hypot(Math.max(dx, 0), Math.max(dy, 0))
    const depth = r - length - Math.min(Math.max(dx, dy), 0)
    const weight = depth > 0 && depth < rim ? Math.sin(Math.PI * depth / rim) : 0
    const nx = length ? Math.max(dx, 0) / length : Number(dx >= dy)
    const ny = length ? Math.max(dy, 0) / length : Number(dy > dx)
    const i = 4 * (y * w + x)
    pixels[i] = 128 - Math.round(126 * weight * nx * Math.sign(u))
    pixels[i+1] = 128 - Math.round(126 * weight * ny * Math.sign(v))
    pixels[i+2] = 128
    pixels[i+3] = 255
  }
}

// Activar explícitamente tras verificar la composición en los navegadores objetivo.
export function attachLens(el) {
  if (!window.CSS?.supports('backdrop-filter','url("#lens") blur(1px)') ||
      !window.ResizeObserver || !window.crypto?.randomUUID) return () => {}
  const ns = 'http://www.w3.org/2000/svg'
  function node(name, attributes) {
    const n = document.createElementNS(ns, name)
    for (const [k,v] of Object.entries(attributes)) n.setAttribute(k,v)
    return n
  }
  const id = 'lens-' + window.crypto.randomUUID()
  const svg = node('svg', {width:0,height:0,'aria-hidden':'true',style:'position:absolute;pointer-events:none'})
  const defs = node('defs',{})
  const filter = node('filter',{id,x:0,y:0,width:'100%',height:'100%','color-interpolation-filters':'sRGB'})
  const map = node('feImage',{width:'100%',height:'100%',preserveAspectRatio:'none',result:'map'})
  filter.append(map,node('feDisplacementMap',{in:'SourceGraphic',in2:'map',scale:12,xChannelSelector:'R',yChannelSelector:'G'}))
  defs.append(filter)
  svg.append(defs)
  document.body.append(svg)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  function clear() {
    el.removeAttribute('data-lens')
    el.style.removeProperty('--optic-lens')
  }
  function resize() {
    const w=el.clientWidth, h=el.clientHeight
    if (!w || !h || !ctx || w*h > 180000) return clear()
    canvas.width=w
    canvas.height=h
    const img = ctx.createImageData(w,h)
    fillMap(img.data,w,h,parseFloat(getComputedStyle(el).borderTopLeftRadius)||0,Math.min(14,h/3,w/3))
    ctx.putImageData(img,0,0)
    map.setAttribute('href',canvas.toDataURL())
    el.style.setProperty('--optic-lens','url("#'+id+'")')
    el.setAttribute('data-lens','')
  }
  const ro = new ResizeObserver(resize)
  ro.observe(el)
  return () => { ro.disconnect(); clear(); svg.remove() }
}
