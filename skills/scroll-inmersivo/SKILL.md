---
name: scroll-inmersivo
description: Crear o corregir scrollytelling, desplazamiento cinematográfico reversible, animación web como vídeo al hacer scroll, zoom hacia un producto, túneles de perspectiva, parallax, escenas sticky, vídeo por scroll, secuencias de imágenes, cámara 3D o GSAP ScrollTrigger. Usar al pedir inmersión o movimiento ligado al progreso de una página o sección.
---

# Vincular una escena al desplazamiento

1. Determinar si se busca controlar un clip real, atravesar un espacio o revelar una interfaz. Examinar medios disponibles, framework, librerías existentes y presupuesto de carga. Conservar la navegación nativa, el botón Atrás, las anclas y la lectura con teclado.
2. Dibujar mentalmente una secuencia de tres a cinco estados. Definir sujeto, punto de fuga, capas, mensaje, porcentaje y destino. Ejemplo para una bandeja de chats, 0–15 % mostrar una pregunta, 15–45 % acercar el hilo entre capas, 45–75 % revelar la agenda, 75–90 % mostrar la cita y 90–100 % estabilizar antes de liberar la sección. Eliminar esperas donde no se lee ni cambia nada.
3. Elegir la técnica más sencilla que reproduzca el movimiento necesario. Aplicar las [recetas](references/recetas.md) según el medio.

| Necesidad | Implementación |
| --- | --- |
| Entrada puntual | IntersectionObserver o animación CSS según visibilidad. Reservar el progreso continuo para acciones reversibles. |
| Interfaz que emerge o túnel entre elementos | Escenario sticky, planos originales, perspectiva CSS y progreso local. Usar Motion o GSAP si ya forman parte del proyecto. |
| Toma cinematográfica existente | Vídeo controlado por tiempo si la búsqueda es rápida. Usar secuencia en canvas para control preciso por fotograma. |
| Cámara con oclusión, rotación o iluminación real | Escena 3D real o prerenderizada. Evitar simular una órbita deformando una sola imagen plana. |

4. Construir primero la versión en flujo normal con función, contenido y acción accesibles. Para scroll nativo, adaptar [scene.mjs](assets/scene.mjs) y [scene.css](assets/scene.css) en el cliente. Calcular el progreso local entre el inicio y el final útil de la sección. Derivar cada estado del progreso actual para que al subir, recargar o saltar a una ancla se recupere la imagen correcta. No capturar la rueda, secuestrar gestos ni obligar a ver la secuencia completa.
5. Usar una sola fuente de progreso. Evitar duplicar pin y sticky, iniciar bucles permanentes de render o actualizar el árbol React por fotograma. Agrupar lecturas antes de escrituras. Evitar ancestros con overflow que cambien el contenedor de desplazamiento. Si hay una cabecera fija, ajustar top, altura, fórmula de inicio y anclas de forma coherente.
6. Proteger la legibilidad. Mantener texto y acciones en HTML, fuera de capas recortadas si pueden recibir foco. Incluir una ruta para saltar el recorrido. Si el contenido no cabe, pasar a flujo normal. Reducir recorrido y capas en móviles, así como ante ahorro de datos. Con movimiento reducido, quitar fijación y espacio extra, conservar el resultado y evitar cargas decorativas.
7. Probar inicio, 25 %, mitad, 75 %, final, regreso, recarga intermedia, cambio de orientación y desmontaje. Probar desplazamiento rápido, teclado, pantalla baja, cambios de preferencia, medios ausentes y fallo de decodificación. Verificar que no queden zonas vacías, controles invisibles o listeners duplicados. Informar qué se comprobó realmente y si un vídeo, modelo, dispositivo o navegador quedó pendiente.
