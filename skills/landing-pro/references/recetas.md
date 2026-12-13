# Implementar un recorrido reversible

## Escena en el flujo del documento

Copiar los archivos scene.css y scene.mjs al proyecto y ajustar rutas. Mantener el escenario como hijo directo y los controles reales fuera del recorte. Añadir un enlace visible para saltar a la sección siguiente. Mantener la ilustración sin JS en su encuadre final. Cuidar el contraste en todo el trayecto.

~~~html
<a href="#resultado">Saltar demostración</a>
<section class="story-scene" aria-label="Recorrido del producto">
  <div data-stage>
    <img data-product src="/producto.webp" width="1280" height="800"
         style="width:min(94%,68rem);height:auto" alt="Detalle del producto">
  </div>
</section>
<h2 id="resultado" tabindex="-1">El resultado</h2>
~~~

Reemplazar imagen y alt por contenido propio. Para una interfaz real, usar el componente del producto. El ejemplo ilustra la entrada de un plano. Para profundidad real separar sujeto, primer plano que lo oculta y fondo, o usar geometría tridimensional.

~~~js
import {mountScene, phase} from './scene.mjs'
export function showProduct(root) {
  const panel = root.querySelector('[data-product]')
  const initial = panel.style.transform
  return mountScene(root, p => {
    const t = phase(p, 0.08, 0.78)
    const k = t * t * (3 - 2 * t)
    panel.style.transform =
      `translate3d(0,${(1-k)*22}%,${(k-1)*680}px) rotateX(${(1-k)*15}deg)`
  }, () => { panel.style.transform = initial })
}
~~~

Montar una vez por sección y ejecutar el retorno al desmontar. En React usar un ref local y un efecto con limpieza, por ejemplo `useEffect(() => showProduct(ref.current), [])` si la sección siempre se monta. En SSR, acceder a window solo en cliente. En TypeScript tipar la raíz, comprobar los nodos nulos y aportar tipos al módulo o migrarlo.

Para un túnel, situar capas a distintas distancias del centro en un padre con perspectiva. Para cada capa i, desfasar su progreso con phase(p, inicio[i], fin[i]), interpolar Z desde -1500px hasta 720px para una perspectiva de 950px y desvanecer antes de cruzar la cámara. Solapar la entrada siguiente con la salida actual. Conservar un punto de fuga y espacio libre para el texto. Reducir desplazamientos laterales en móvil. Conservar el scroll del documento como única fuente de progreso. Si se quiere inercia en la rueda, usar Lenis como indica [profundidad](profundidad.md).

## Vídeo gobernado por el scroll

Dentro de data-stage, conservar una imagen de respaldo con ancho y alto y superponer `<video data-film muted playsinline preload="metadata" poster="/portada.webp" src="/recorrido.mp4" aria-hidden="true"></video>`. Llamar a `bindFilm(root, root.querySelector('[data-film]'), 30)` con la frecuencia real y conservar su función de limpieza. Usar un solo controlador por raíz. Si se necesita evitar incluso la descarga de metadatos en modo reducido, asignar el src solo al activar el recorrido. Si es contenido informativo, incluir su equivalente textual y acceso al vídeo con controles fuera de la escena.

- Usar fuente corta, con fotogramas clave frecuentes, inicio rápido y servidor compatible con solicitudes por rango. Comparar tamaño y latencia de búsqueda en móvil real. No descargar varias versiones completas al inicio.
- La función conserva el último destino mientras hay una búsqueda en curso. Evitar llamar a play en cada avance. Si la precisión o el retroceso son deficientes, cambiar a secuencia con caché acotada.
- En canvas, partir de [frames.mjs](../assets/frames.mjs) con el marcado de [profundidad](profundidad.md). Usar round(p × (N − 1)). Cargar primero el fotograma visible y sus vecinos, limitar decodificaciones simultáneas, descartar respuestas antiguas y liberar ImageBitmap al expulsarlo. Preservar el último cuadro válido. Calcular memoria decodificada como ancho × alto × 4 por cuadro RGBA. Ajustar resolución interna al tamaño de presentación, limitar DPR y redibujar al redimensionar.

## Alternativas para proyectos existentes

- GSAP con ScrollTrigger. Usar una timeline con trigger en la sección, start 'top top', end calculado según el recorrido, pin para fijar, scrub true para sincronía directa y ease 'none' para la pista de vídeo. Usar gsap.matchMedia y revert al desmontar. Actualizar medidas al cargar fuentes y medios. Desactivar el sticky y el alto extra de la receta nativa si GSAP administra el pin.
- Motion para React. Mapear useScroll con target y offset ['start start', 'end end'] a useTransform. Aplicar MotionValues directamente, sin setState por fotograma. Ajustar si el escenario mide menos que el viewport.
- Three.js. Seguir [profundidad](profundidad.md) y partir de [depth.mjs](../assets/depth.mjs). Interpolar cámara y punto de mira por trayectoria, separar oclusiones y luz. Cargar modelos comprimidos solo al acercarse. Renderizar cuando cambie el progreso, conservar un póster ante fallo de WebGL y liberar geometrías, texturas y renderer en la limpieza.
