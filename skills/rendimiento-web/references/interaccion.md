# Corregir según el síntoma

## Carga y primera acción

- Si domina TTFB, separar redirecciones, conexión, espera del servidor y caché con la cascada y, si existen, métricas del servidor. No atribuir al frontend el tiempo del backend sin evidencia.
- Identificar el [elemento LCP](https://web.dev/articles/optimize-lcp) en cada tamaño. Separar descubrimiento, espera, transferencia y demora hasta pintar. Hacer detectable el recurso crítico desde HTML, con dimensiones reservadas y variantes responsivas. Evitar carga diferida del LCP. Probar prioridad alta o precarga solo si se descubre tarde, verificando que se solicita la variante correcta una sola vez.
- Diferir imágenes y módulos opcionales bajo el primer encuadre. Precargar cerca de la entrada según velocidad del gesto y coste medido. Evitar que la primera pulsación coincida con descarga, análisis y montaje costosos. Probar un visitante que llega de inmediato por enlace interno.
- Reducir JS inicial con división por ruta o función y revisar duplicados, hidratación y scripts de terceros. Comparar el coste del primer uso tras dividir. En fuentes usar WOFF2 cuando proceda, comprobar glifos, pesos, idioma y saltos al cambiar de fuente. Evitar cadenas base64 extensas en el JS crítico.

## Respuesta y desplazamiento

- Identificar con el perfilador qué componente se vuelve a dibujar y por qué. Mantener el estado de negocio en la interfaz declarativa. Usar referencias o valores de movimiento para progreso continuo. Actualizar el estado semántico solo al cruzar un límite. Evitar propagar por todo un árbol una variable CSS heredada que cambia por cuadro.
- Si el perfil muestra recálculos, agrupar lecturas antes de escrituras. Guardar las medidas estables e invalidarlas ante cambios de contenedor, contenido previo, fuentes, orientación o restauración. Evitar alternar escritura y getBoundingClientRect en bucles. No desactualizar la posición cuando crezca contenido superior.
- Conservar desplazamiento nativo. Para movimiento ligado al scroll probar CSS scroll/view timelines con detección de capacidad y comprobar la traza. Si se requiere JS, usar eventos pasivos cuando no se cancelan, agrupar en una única solicitud pendiente de requestAnimationFrame y escribir solo los cambios. Un reloj por efecto. Evitar duplicar el trabajo entre CSS, Motion, GSAP, Lenis y bucles propios.
- Animar transform y opacity cuando resulte adecuado. Validar pintura y memoria de capas. Reducir el área de filtros, sombras y vidrio móvil. Evitar desenfoque detrás de zonas opacas y will-change permanente. No forzar aceleración con translateZ indiscriminado.
- En Safari comprobar sticky, ancestros con overflow o transform, áreas seguras, teclado y barra dinámica. Usar svh si la escena necesita una altura estable y dvh si debe seguir la ventana visible. Probar el ajuste con pantalla baja. Si el contenido desborda, devolverlo al flujo normal y mantener todos los controles accesibles.
- Pausar trabajo fuera de vista y con la pestaña oculta. Cancelar suscripciones, observadores, temporizadores, solicitudes obsoletas y callbacks al desmontar. Al regresar, sincronizar con la posición actual y reiniciar el reloj. Probar cambios de preferencias en ejecución.

## Comprobar la experiencia

Para un chat, probar otro canal durante una respuesta, selección rápida, doble toque, reinicio y lectura de mensajes anteriores. Evitar robar foco o desplazar al usuario mientras lee. Para listas grandes medir primero el coste de montaje y validar búsqueda, teclado y lector de pantalla si se virtualizan. Dar respuesta visual inmediata a acciones largas, permitir recuperación y evitar duplicados. Comprobar que la optimización no introduce esperas artificiales ni vuelve inaccesibles los estados de error.
