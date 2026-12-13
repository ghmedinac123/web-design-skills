# Construir profundidad real con 3D

## Elegir la técnica por lo que debe verse

Partir del efecto y llegar a la herramienta. Una página usa una o dos filas de esta tabla. Cada fila exige un póster que funcione solo.

| Lo que el visitante debe ver | Técnica y recurso | Preferir otra vía cuando |
| --- | --- | --- |
| Un objeto que se rodea, se abre o se recorre con cámara libre | Three.js con [depth.mjs](../assets/depth.mjs). En React, [DepthScrollScene](../assets/react/components/ui/depth-scroll-scene.tsx) sobre React Three Fiber | Basta un ángulo. Un render con capas en CSS pesa menos |
| Una toma fotorrealista ya filmada o renderizada, reversible | Vídeo por scroll con bindFilm de [scene.mjs](../assets/scene.mjs). Si el retroceso salta, secuencia con [frames.mjs](../assets/frames.mjs) | El plano no tiene recorrido. Usar una foto |
| Fondo vivo, vidrio, líquido o imagen que se deforma | Shader GLSL con [liquid.mjs](../assets/liquid.mjs) sobre un plano | Hay texto largo encima. Darle una superficie estable |
| Una colección de imágenes que deriva sola y se puede arrastrar | Muro en WebGL con [melt.mjs](../assets/melt.mjs) y [melt.css](../assets/melt.css) | Hay menos de seis imágenes propias o cada una pide lectura detenida. Usar una cuadrícula |
| Varios elementos coordinados en una sección fijada | GSAP ScrollTrigger con pinStory de [smooth.mjs](../assets/smooth.mjs) | Cambia una sola propiedad. Usar mountScene |
| Inercia uniforme entre ratón, trackpad y rueda | Lenis con mountSmooth de [smooth.mjs](../assets/smooth.mjs) | Paneles, formularios largos y productos internos |
| Entradas, cambios de estado y de disposición de componentes | Motion, ver [composición y movimiento](movimiento.md) | La cámara o la escena. Eso lo mueve el progreso |
| Un modelo propio de producto, edificio o pieza | Blender exportado a GLB comprimido | Solo se verá de frente. Usar el render |
| Miles de instancias, partículas o cómputo en GPU | WebGPURenderer de three/webgpu con materiales TSL | El efecto cabe en WebGL. Tiene más alcance |

## Dirigir la escena antes de programarla

1. Elegir un sujeto y tres distancias. Un primer plano que lo tapa en parte, el sujeto y un fondo. La profundidad se lee cuando algo pasa por delante.
2. Escribir el recorrido como tres o cuatro paradas. Cada una responde una pregunta del visitante, por ejemplo qué es, de qué está hecho y cómo se usa. Una parada sin pregunta se quita.
3. Hacer que la mirada llegue antes que la cámara. Los puntos de aim van un tramo por delante de los de rail, así el giro anuncia a dónde se va.
4. Iluminar con tres fuentes. Una luz principal lateral y alta, un relleno hemisférico con el color del fondo y un contraluz que separa la silueta.
5. Usar la niebla con el color exacto del fondo de la página. Los objetos lejanos se funden y el borde del lienzo desaparece.
6. Limitar la paleta a fondo, sujeto y un acento de la marca. Dar al sujeto el material más definido y al resto materiales mates.
7. Reservar en cada parada una zona tranquila del encuadre para el texto. El titular, la explicación y la acción viven en HTML sobre el lienzo.
8. Terminar mirando hacia el color de la sección siguiente. El póster es un render del primer encuadre con la misma luz.

## Mantener un solo progreso y un solo reloj

- El progreso de cada sección sale de su posición en el documento. mountScene, mountDepth, bindFrames, bindFilm y pinStory leen el scroll real. Lenis solo cambia cómo se llega a esa posición, así que todos siguen sincronizados.
- Con GSAP presente, su ticker es el reloj y mueve también a Lenis. mountSmooth lo configura. Sin GSAP, Lenis usa su propio requestAnimationFrame con autoRaf.
- Una sección tiene un único dueño del pin. O sticky con scene.css, o pin de ScrollTrigger.
- La escena se dibuja cuando cambia el progreso. Solo un shader con tiempo declara live y aun así se detiene fuera de pantalla y con la pestaña oculta.
- El suavizado de cámara se calcula por tiempo transcurrido, así se siente igual a 60 y a 120 Hz. depth.mjs y DepthScrollScene ya lo hacen.
- Lenis toma la rueda. El tacto conserva su inercia nativa y con movimiento reducido el scroll sigue al dispositivo. Marcar con data-lenis-prevent los contenedores con scroll propio, como mapas, modales y listas.

## Escena con Three.js y scroll

Copiar scene.css, scene.mjs y depth.mjs. Instalar three. El póster queda visible hasta el primer cuadro y vuelve si WebGL falla.

~~~html
<section class="story-scene" aria-label="La pieza por dentro" style="--travel: 320svh">
  <div data-stage>
    <img src="/pieza-poster.webp" width="1920" height="1080" alt="Vista frontal de la pieza">
    <canvas data-depth aria-hidden="true"></canvas>
    <div class="copy"><h1>…</h1><a href="#medidas">Ver medidas</a></div>
  </div>
</section>
~~~

~~~js
import * as THREE from 'three'
import {mountDepth} from './depth.mjs'

const v = (x, y, z) => new THREE.Vector3(x, y, z)
export const showPiece = root => mountDepth(root, ({scene}) => {
  scene.fog = new THREE.Fog('#05070c', 8, 30)
  scene.add(new THREE.HemisphereLight('#9be7ff', '#05070c', 1.1))
  const key = new THREE.DirectionalLight('#fff', 2.6)
  key.position.set(4, 6, 3)
  const rim = new THREE.DirectionalLight('#9be7ff', 1.8)
  rim.position.set(-3, 2, -5)
  const piece = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1, .34, 200, 32),
    new THREE.MeshStandardMaterial({color: '#1f6feb', roughness: .25, metalness: .6}))
  scene.add(key, rim, piece)
  return {
    rail: [v(0, .6, 7), v(3.2, 1.4, 3), v(-1.5, 1, -2)],
    aim: [v(0, 0, 0), v(0, 0, -1), v(0, 0, -6)],
    update: p => { piece.rotation.y = p * Math.PI * 1.5 },
  }
})
~~~

Sustituir la geometría de ejemplo por el modelo del producto. Colocar `.copy` con position absolute dentro de data-stage y contraste comprobado en todo el recorrido. Ejecutar la función devuelta al desmontar.

## Shader líquido

liquidMaterial devuelve un ShaderMaterial. Con map deforma una imagen propia y separa los canales como un vidrio. Sin map pinta un degradado fluido con tres colores de la marca.

~~~js
import {liquidMaterial} from './liquid.mjs'

const liquid = liquidMaterial({colors: ['#05070c', '#123a7a', '#2bd4ff'], amount: .04, aspect: 2})
const back = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), liquid)
back.position.z = -22
scene.add(back)
// En el objeto que devuelve setup
//   live: true, update: (p, seconds) => liquid.tick(seconds)
~~~

Para la lente bajo el puntero, convertir la posición a coordenadas del plano entre 0 y 1 y llamar a liquid.point(x, y) con y = 0 abajo. En pantallas táctiles dejar el puntero en el centro. Para una imagen, cargarla con TextureLoader, pasarla como map y llamar a liquid.resize(ancho, alto) con el tamaño del plano. Empezar con amount entre 0.02 y 0.05. Por encima de 0.08 la imagen deja de reconocerse.

## Muro de imágenes con bordes fundidos

Para portafolios, catálogos y galerías de clientes. Filas de imágenes derivan en sentidos alternos. El centro queda nítido para leer el titular y hacia los lados las tarjetas se hunden, se estiran y se separan en color. Copiar melt.mjs y melt.css. No requiere bibliotecas.

~~~html
<section class="melt" aria-label="Proyectos recientes">
  <canvas data-melt aria-hidden="true"></canvas>
  <ul data-melt-row>
    <li><img src="/obras/casa-rio.webp" width="800" height="600" alt="Casa de madera junto al río"></li>
    <!-- cinco o más por fila -->
  </ul>
  <ul data-melt-row>…</ul>
  <ul data-melt-row>…</ul>
  <div class="melt-copy">
    <div>
      <h1>Casas que nacen del terreno</h1>
      <a href="#obras">Ver las obras</a>
      <button type="button" data-melt-pause>Pausar el movimiento</button>
    </div>
  </div>
</section>
~~~

~~~js
import {mountMelt} from './melt.mjs'
const release = mountMelt(document.querySelector('.melt'), {speed: 30, sharp: .5, melt: 1, split: .7})
~~~

- Las listas son el contenido y el respaldo. De ellas salen las imágenes, sus textos alternativos y las medidas. Sin WebGL, si una imagen falla o si su servidor no permite CORS, esas mismas listas quedan a la vista como una composición estática.
- Ajustar tamaño, separación, radio y fondo con las variables --melt-card, --melt-gap, --melt-radius y --melt-surface. El lienzo las lee del HTML ya maquetado, también al cambiar el ancho.
- Usar imágenes propias servidas desde el mismo origen o desde un CDN que envíe Access-Control-Allow-Origin. Hasta cuatro filas. Con pocas imágenes repartirlas en dos filas.
- El botón data-melt-pause es obligatorio mientras haya deriva. Cada fila se arrastra en horizontal y conserva el impulso al soltar. El desplazamiento vertical de la página sigue siendo nativo.
- Con movimiento reducido el muro queda quieto y se puede arrastrar. Fuera de pantalla y con la pestaña oculta no se dibuja.
- Bajar melt a 0.5 y split a 0.3 para marcas sobrias. Subir sharp a 0.65 si el titular es largo. El panel de `.melt-copy` da contraste al texto sobre imágenes que cambian.

La técnica sirve para otros efectos de pantalla completa. Dibujar todo en un solo pase, calculando para cada píxel a qué punto de la disposición plana corresponde. Pagar las muestras extra solo donde el efecto se ve. Reunir las imágenes en una textura. Guardar posición y velocidad fuera del estado de React para no volver a renderizar por cuadro.

## Secuencia de imágenes

Usarla cuando el vídeo no retrocede con precisión o el navegador tarda en buscar. Generar los cuadros con el tamaño al que se mostrarán.

~~~sh
ffmpeg -i toma.mp4 -vf "fps=24,scale=1600:-2" -c:v libwebp -quality 78 public/cuadros/%04d.webp
~~~

~~~js
import {bindFrames} from './frames.mjs'
const release = bindFrames(root, root.querySelector('canvas[data-frames]'), {
  count: 240,
  src: i => '/cuadros/' + String(i + 1).padStart(4, '0') + '.webp',
})
~~~

Usar el mismo marcado de la escena con `<canvas data-frames aria-hidden="true">`. El primer cuadro sirve de póster. Ajustar keep según la memoria, cada cuadro decodificado ocupa ancho × alto × 4 bytes. Con 240 cuadros de 1600 px conviene ofrecer una serie de 960 px para móvil.

Si se mantiene el vídeo, codificarlo para búsqueda. Una imagen completa cada cuarto de segundo y sin cuadros que dependan de uno posterior.

~~~sh
ffmpeg -i toma.mov -an -c:v libx264 -g 6 -bf 0 -pix_fmt yuv420p -movflags +faststart recorrido.mp4
~~~

## Lenis y GSAP ScrollTrigger

Instalar gsap y lenis. Importar `lenis/dist/lenis.css` una vez. Montar mountSmooth una sola vez por página y cada pinStory por sección.

~~~js
import 'lenis/dist/lenis.css'
import {mountSmooth, pinStory} from './smooth.mjs'

const stopSmooth = mountSmooth()
const stopStory = pinStory(document.querySelector('#proceso'), (timeline, section) => {
  timeline
    .from(section.querySelector('[data-step="1"]'), {yPercent: 40, autoAlpha: 0})
    .to(section.querySelector('[data-rail]'), {scaleX: 1}, '<')
    .from(section.querySelector('[data-step="2"]'), {yPercent: 40, autoAlpha: 0})
}, {distance: '+=220%'})
~~~

El CSS de la sección describe su estado final. La timeline anima desde antes, así sin JavaScript y con movimiento reducido el contenido completo queda a la vista. En React llamar a ambas funciones dentro de un efecto y devolver su limpieza. Si el proyecto ya usa el hook useGSAP o ReactLenis, seguir esa convención en lugar de añadir smooth.mjs.

## React Three Fiber

Instalar three y @react-three/fiber, y @types/three en desarrollo. La versión 9 de fiber acompaña a React 19 y la 8 a React 18. Copiar depth-scroll-scene.tsx y su CSS a la carpeta de componentes. Ver el [ejemplo](../assets/react/depth/demo.tsx).

- El contenido 3D entra como children. El titular y las acciones entran por overlay y quedan en HTML.
- El lienzo solo se monta donde hay recorrido. Con movimiento reducido no se crea contexto de WebGL y queda el póster.
- El progreso vive en un ref y pide un cuadro con invalidate. Evitar setState por scroll.
- Cargar modelos con useLoader dentro de Suspense y dejar el póster como respaldo. En Next.js importar el componente con dynamic y ssr false, o mantenerlo tras «use client».

## Modelos de Blender

1. Modelar a escala real en metros y aplicar transformaciones antes de exportar. Nombrar los objetos que se animarán por separado.
2. Para luz fija, hornear iluminación y oclusión en texturas y usar materiales sin luces en la web. Para luz que cambia, mantener PBR con un mapa de entorno pequeño.
3. Exportar glTF binario con +Y arriba, modificadores aplicados y solo lo visible. Incluir cámaras y animación si el recorrido se anima en Blender.
4. Comprimir. `npx @gltf-transform/cli optimize pieza.glb pieza.web.glb --compress meshopt --texture-compress webp --texture-size 2048`
5. Cargar con GLTFLoader de three/addons/loaders/GLTFLoader.js y setMeshoptDecoder con MeshoptDecoder de three/addons/libs/meshopt_decoder.module.js. Mostrar el póster hasta que el modelo esté en escena.

Para un recorrido animado en Blender, omitir rail y aim y mover la cámara desde update.

~~~js
const mixer = new THREE.AnimationMixer(gltf.scene)
const clip = gltf.animations[0]
mixer.clipAction(clip).play()
const shot = gltf.cameras[0]
// En el objeto que devuelve setup
update: p => {
  mixer.setTime(p * clip.duration)
  shot.getWorldPosition(camera.position)
  shot.getWorldQuaternion(camera.quaternion)
}
~~~

## WebGPU

Importar desde three/webgpu, crear WebGPURenderer y esperar `await renderer.init()` antes del primer dibujo. Si el navegador no ofrece WebGPU, ese renderer usa WebGL 2 por su cuenta. Sus materiales se escriben con nodos TSL. Un ShaderMaterial en GLSL como liquid.mjs solo funciona con WebGLRenderer, así que una escena elige uno de los dos caminos. Elegir WebGPU cuando el efecto lo exige y probar en los navegadores del público.

## Presupuesto y pruebas

Puntos de partida para una portada pública. Medir en un teléfono de gama media y ajustar.

| Recurso | Objetivo inicial |
| --- | --- |
| Modelo GLB comprimido | Hasta 3 MB, cargado después del primer encuadre |
| Triángulos en pantalla | Hasta 150 000 en móvil |
| Texturas | 2048 px en escritorio, 1024 px en móvil |
| Llamadas de dibujo | Menos de 100. Unir mallas que comparten material |
| Densidad de píxeles | Tope de 2, y 1.5 si el shader llena la pantalla |
| Lienzos activos | Uno a la vista |

Recorrer inicio, mitad, final y regreso. Comprobar además estos casos y corregir el que falle.

- Sin WebGL y con el contexto perdido se ve el póster y la acción principal sigue disponible.
- Con movimiento reducido no hay lienzo, recorrido ni descarga del modelo.
- Con la pestaña oculta y con la sección fuera de pantalla no se dibuja ningún cuadro.
- Al desmontar y volver a montar no crece renderer.info.memory.
- El texto mantiene contraste en todas las paradas y ningún control queda bajo el lienzo.
- En retrato el sujeto sigue dentro del encuadre.

## Skills oficiales de las bibliotecas

GSAP publica [gsap-skills](https://github.com/greensock/gsap-skills) y Lenis incluye una [skill en su repositorio](https://github.com/darkroomengineering/lenis/tree/main/skills/lenis). Si están instaladas, usarlas para la API exacta de cada biblioteca. Esta guía decide qué técnica elegir y cómo combinarlas.
