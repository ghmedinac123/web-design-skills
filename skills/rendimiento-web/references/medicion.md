# Medir antes y después

## Preparar el par

1. Guardar revisión A y B, ruta, gesto y final comprobable. Mantener iguales los datos, recursos de prueba, idiomas, acciones, navegador y versión, ventana, DPR, potencia, frecuencia, red, CPU y caché. Distinguir compilación local, demo simulada y URL pública. Describir las diferencias inevitables. No mezclar cifras de distintas fuentes.
2. Medir por separado móvil y escritorio, primera carga con caché fría y visita repetida. Priorizar el dispositivo reportado. En móvil reproducir desplazamiento táctil lento, impulso rápido, reversa y cambio de barra del navegador. Distinguir emulación, WebKit de escritorio y Safari en un iPhone físico. Anotar ahorro de energía, temperatura y si hay grabación activa.
3. Acordar el presupuesto del proyecto o partir de la referencia existente. Hacer una pasada de preparación fuera de las muestras. Por defecto alternar A y B, con al menos cinco corridas válidas por versión y condición cuando sea viable. Para caché fría crear un contexto limpio por corrida. Para caliente precargar igual cada versión. No combinar perfiles. Si varían mucho, invertir el orden y ampliar la muestra.
4. Mantener visibles las pestañas, igualar instrumentación y verificar que el efecto se ejecuta. Excluir solo fallos de protocolo documentados, por ejemplo interrupción por otra pestaña. Contar aparte fallos reales, no descartar las corridas lentas. Tomar perfiles pesados por separado.

## Distinguir los tiempos

| Pregunta | Medición | Cuidado |
| --- | --- | --- |
| ¿Cuándo hay respuesta y algo visible? | Navigation Timing desde la navegación hasta responseStart para TTFB y loadEventEnd para load una vez completado. Registrar FCP y LCP con su elemento. | Esperar a que el elemento principal se estabilice antes de interactuar. load no garantiza contenido visible o interactivo. En navegación interna de una SPA medir marcas de ruta y contenido listo por separado. |
| ¿Cuándo se puede usar? | Cronometrar la acción principal hasta que el resultado se pinte y comprobar su estado. Medir entrada, procesamiento y presentación con Event Timing o traza. | Una interacción simulada es una muestra local. Para INP recurrir a medición de campo con web-vitals o equivalente. |
| ¿Salta el contenido? | Registrar CLS con ventanas de sesión y nodos responsables. | Usar una implementación validada. Un desplazamiento mediante transform puede molestar sin alterar el CLS. |
| ¿Qué se descarga? | Contar solicitudes, bytes transferidos por tipo, caché, dependencias y cascada de carga. | Separar bytes de red, tamaño comprimido estimado y memoria decodificada. Un cero por caché o permisos de origen no demuestra coste nulo. |
| ¿Qué bloquea el hilo principal? | Buscar tareas de más de 50 ms y separar script, estilos, layout, pintura, rasterización y composición. | Usar diferencias de contadores en el tramo exacto, normalizar las unidades y evitar sumar categorías solapadas. |

Referencias de campo para [Core Web Vitals](https://web.dev/articles/vitals) al percentil 75 por dispositivo. LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1. Distinguir estos umbrales de la mediana local. En una URL pública, comprobar si hay datos de campo de esa URL o solo del origen. Registrar período y versión cuando estén disponibles.

## Repetir el movimiento

- Definir posiciones inicial y final respecto de la escena, dirección y duración. Hacer una corrida de primer uso con compilación y decodificación incluidas y otra ya preparada. Para comparar la misma velocidad, calcular progreso por tiempo transcurrido. Para trabajo por paso, usar por ejemplo 120 posiciones y reportar la duración variable. Confirmar que llega al mismo estado, incluyendo el regreso.
- Registrar los timestamps de requestAnimationFrame sin actualizar la interfaz en cada cuadro. Comparar p50 y p95 de los intervalos por corrida, máximo, proporción y cantidad de intervalos sobre 1,5 veces el período de referencia. Para 60, 90 y 120 Hz los períodos son 16,67, 11,11 y 8,33 ms. Verificar la cadencia real en reposo, con la misma política de energía. Si se desconoce, declarar el umbral usado. No ocultar lentitud recalibrando en el tramo congestionado.
- Esos intervalos describen oportunidades de ejecución en el hilo principal. Para confirmar cuadros presentados o perdidos revisar la traza del navegador o del dispositivo y el gesto real. Un scroll programado no reproduce la inercia táctil ni la barra de Safari. Probar también con la sonda apagada.
- Si el síntoma aparece tarde, repetir navegación, montaje y desmontaje al menos tres veces. Comparar períodos equivalentes de reposo, memoria retenida, recursos gráficos y actividad fuera de vista. Buscar crecimiento sostenido después del calentamiento.

## Instrumentar una prueba local opcional

Usar primero el instrumental del proyecto. Como alternativa, importar temporalmente scripts/medir.mjs en el banco de pruebas de una página propia. Inicializar al cargar, dejar estabilizar el LCP y usar una instancia por navegación. Ejemplo dentro del test, adaptando ejecutarGestoYVerificarResultado al recorrido real.

```js
import { iniciarMedicion } from './medir.mjs'
const prueba = iniciarMedicion({ dir: 'before', profile: 'movil-fria-60', hz: 60 })
try {
  await document.fonts.ready
  await esperarPantallaLista()
  prueba.empezar()
  await ejecutarGestoYVerificarResultado()
  console.log(JSON.stringify(prueba.terminar()))
} finally {
  prueba.cancelar()
}
```

Para medir solo navegación, omitir empezar y el gesto. El LCP es el último candidato observado, provisional si aún cambia. No usar las cifras de navegación para rutas internas. La sonda no genera gestos, INP, CLS ni tiempos GPU. Usar trazas para completar el diagnóstico. Asegurar que el tramo cubra suficientes intervalos para el p95, idealmente 100 o más, sin esperas ociosas. Guardar la salida JSON localmente. Retirar la instrumentación de la aplicación final.

## Resumir las muestras

Usar un archivo JSONL por escenario homogéneo. Cada fila representa una corrida. Usar dir con before o after, profile con la misma etiqueta de entorno y caché para ambas versiones. Mantener métricas en ms salvo cls, kb en kB decimales y contadores. Omitir las no disponibles. Ejemplo de formato con datos ficticios, insuficiente para concluir.

```json
{"dir":"before","profile":"movil-fria-60","load":900,"lcp":1850,"p95":33.3,"slow":14,"intervals":120,"threshold":25}
{"dir":"after","profile":"movil-fria-60","load":905,"lcp":1810,"p95":16.7,"slow":2,"intervals":120,"threshold":25}
```

Ejecutar desde la carpeta de la guía `python3 scripts/comparar.py mediciones.jsonl`. El script resume datos existentes, sin abrir el navegador. Formar una mediana de cada métrica por versión y mostrar mínimo y máximo. Si se solapan los rangos, revisar pares y repetir antes de atribuir causalidad. Los rangos no son intervalos de confianza. Una diferencia pequeña con ruido comparable se declara inconclusa. No calcular porcentajes desde cero.
