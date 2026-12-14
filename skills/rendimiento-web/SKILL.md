---
name: rendimiento-web
description: Medir, diagnosticar y optimizar el rendimiento de sitios y aplicaciones web. Usar al pedir tiempos de carga, Core Web Vitals, experiencia de uso lenta, toques con retraso, scroll con cortes, animaciones, consumo de CPU o GPU, memoria, lazy loading o fluidez en Safari, móvil y escritorio. Aplicar también al implementar cambios visuales con riesgo de regresión, demos, vídeo, vidrio, canvas, Three.js, React Three Fiber, WebGL o WebGPU. Comparar antes y después conservando la funcionalidad y el diseño.
---

# Rendimiento web y fluidez

## Delimitar la tarea

- Identificar la ruta, el dispositivo y el gesto que falla. Separar carga inicial, primera interacción, movimiento sostenido y degradación tras varios minutos. Preguntar solo por datos que cambien el diagnóstico y que no aparezcan en el proyecto.
- Para una auditoría, medir y recomendar. Para una mejora solicitada, medir, implementar y volver a medir. Para un prompt, entregar el protocolo y criterios, sin atribuirle resultados. Respetar el alcance. Mantener intactos CI/CD, variables, despliegues y producción salvo petición expresa.
- Si también se crea o rediseña, coordinar con $landing-pro. Capturar el punto de partida **antes de editar**. Compartir un único recorrido y una única verificación. Para rendimiento solamente, conservar la identidad visual, la tarea y los controles. Si falta la otra guía, continuar de forma autónoma.
- En una página nueva, guardar una primera versión funcional con el mismo contenido, medios y acciones. Medir el coste incremental del efecto. Si falta una base equivalente, informar una sola versión y sus límites.

## Trabajar con evidencia

1. Leer [protocolo de medición](references/medicion.md). Registrar versión, ruta, configuración, resultado esperado y un indicador principal. Comparar versiones equivalentes compiladas para producción en un entorno de prueba. Aislar los problemas de red, servidor, navegador y GPU.
2. Reproducir el síntoma. Localizarlo en la traza y contrastar una hipótesis por vez. Diferenciar observación, inferencia y causa confirmada. Desactivar una capa solo para diagnosticar. Restituir la experiencia antes de comparar.
3. Aplicar la corrección más pequeña que quite trabajo medido. Consultar [carga, interacciones y scroll](references/interaccion.md) y, si corresponde, [3D, efectos y vídeo](references/renderizado.md). Aprovechar el motor existente. Justificar cualquier dependencia o nueva precarga con su coste y beneficio.
4. Repetir el recorrido en las mismas condiciones. Para una prueba local de la propia aplicación, se puede instrumentar con [medir.mjs](scripts/medir.mjs). Usar [comparar.py](scripts/comparar.py) para resumir muestras JSONL compatibles. Si faltan herramientas, obtener la evidencia disponible, dejar un procedimiento reproducible e identificar la medición pendiente. No inventar puntuaciones, FPS, tiempos ni datos de usuarios.
5. Comprobar que el resultado siga siendo correcto. Comparar capturas en inicio, mitad, final y regreso. Verificar tacto, teclado, zoom, lector de pantalla cuando sea posible, tema y colores, idiomas, estados, acciones interrumpidas, navegación atrás, recarga, rotación y movimiento reducido. Probar red lenta, fallo de recursos y desmontaje. Ejecutar los controles del proyecto pertinentes.

## Decidir y comunicar

- Corregir y repetir si aparece un salto visible, se pierde una acción, aumenta la memoria sostenidamente o empeora de forma repetible un presupuesto acordado. Si una ganancia penaliza otra métrica, cuantificar ambas y ajustar. Conservar una alternativa funcional para dispositivos limitados.
- Entregar una tabla breve con métrica, unidad, antes, después, variación y dispersión. Identificar el escenario, las corridas válidas, la causa respaldada, el cambio realizado y su efecto para quien usa la página. Separar laboratorio, dispositivo físico y datos de campo.
- Explicar qué falta probar, el riesgo residual y cómo reproducirlo. Mantener las sondas locales fuera de producción, sin telemetría, cookies o mensajes reales añadidos. Omitir datos personales, secretos y parámetros privados en trazas e informes.
