// Superficie líquida en GLSL para un plano. Con map distorsiona una imagen propia.
// Sin map pinta un degradado fluido con tres colores de la marca.
import * as THREE from 'three'

const vertex = /* glsl */`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const fragment = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D uMap;
uniform float uHasMap, uTime, uAmount, uSplit, uPlane, uImage;
uniform vec2 uPointer;
uniform vec3 uA, uB, uC;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
  return v;
}
// Recorte tipo object-fit: cover para que la imagen conserve su proporción.
vec2 cover(vec2 uv) {
  float r = uPlane / uImage;
  vec2 s = r > 1.0 ? vec2(1.0, 1.0 / r) : vec2(r, 1.0);
  return (uv - 0.5) * s + 0.5;
}
void main() {
  vec2 p = vec2(vUv.x * uPlane, vUv.y);
  // Deformación de dominio: el ruido desplaza la coordenada con la que se vuelve a leer el ruido.
  vec2 q = vec2(fbm(p * 1.6 + uTime * 0.05), fbm(p * 1.6 - uTime * 0.04 + 5.2));
  vec2 flow = (vec2(fbm(p * 2.1 + q * 1.8), fbm(p * 2.1 + q * 1.8 + 9.1)) - 0.5) * uAmount;
  // Lente bajo el puntero: empuja las coordenadas hacia fuera y se apaga con la distancia.
  vec2 d = p - vec2(uPointer.x * uPlane, uPointer.y);
  flow += d * exp(-dot(d, d) * 14.0) * uAmount * 2.5;

  vec3 color;
  if (uHasMap > 0.5) {
    vec2 uv = cover(vUv);
    // Refracción: cada canal se lee un poco más lejos, como en el borde de un vidrio.
    color.r = texture2D(uMap, uv + flow * (1.0 + uSplit)).r;
    color.g = texture2D(uMap, uv + flow).g;
    color.b = texture2D(uMap, uv + flow * (1.0 - uSplit)).b;
  } else {
    float t = fbm(p * 1.3 + q * 2.2 + flow * 3.0);
    color = mix(uA, uB, smoothstep(0.2, 0.62, t));
    color = mix(color, uC, smoothstep(0.52, 0.9, t + 0.25 * q.x));
  }
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

// amount  intensidad de la distorsión en fracción de la altura (0.02 sutil, 0.08 marcado)
// split   separación de canales en la refracción (0 la desactiva)
// colors  tres colores cuando no hay imagen
// aspect  ancho / alto del plano donde se aplica. Actualizar con material.resize(ancho, alto)
export function liquidMaterial({map = null, amount = .04, split = .35, aspect = 16 / 9, colors = ['#0b1f3a', '#1f6feb', '#9be7ff']} = {}) {
  if (map) map.colorSpace = THREE.SRGBColorSpace
  const [a, b, c] = colors.map(color => new THREE.Color(color))
  const material = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uMap: {value: map}, uHasMap: {value: map ? 1 : 0}, uTime: {value: 0}, uAmount: {value: amount}, uSplit: {value: split},
      uPlane: {value: aspect}, uImage: {value: map?.image ? map.image.width / map.image.height : aspect},
      uPointer: {value: new THREE.Vector2(.5, .5)}, uA: {value: a}, uB: {value: b}, uC: {value: c},
    },
  })
  material.resize = (width, height) => { material.uniforms.uPlane.value = width / height }
  material.tick = seconds => { material.uniforms.uTime.value = seconds }
  // x, y entre 0 y 1 dentro del plano, con y = 0 abajo.
  material.point = (x, y) => material.uniforms.uPointer.value.set(x, y)
  return material
}
