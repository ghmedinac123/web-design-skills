# Composición y movimiento

## Elegir la escena

El visitante debe poder explicar qué ofrece la página y qué puede hacer desde el primer encuadre. Partir de un boceto quieto. Reservar un área de lectura limpia en cada encuadre y validar recortes antes de animar. Anotar para cada intervalo el elemento que permanece, el que entra y la acción disponible. Si dos efectos piden atención al mismo tiempo, quitar el menos informativo.

### Un recorrido por un espacio

Usar [Stone House](../assets/react/components/ui/stone-house-scroll-hero.tsx) y su [demo](../assets/react/stone/demo.tsx) cuando importa el orden del descubrimiento. Conservar la continuidad de la mirada entre planos. En otro clip sustituir el mapa de tiempos, fotogramas por segundo, posiciones, textos y medios. El montaje de ejemplo contiene tramos interpolados a densidad variable.

- Identificar primero los momentos de lectura y los de viaje. Dibujar una curva monótona de progreso a tiempo con tangentes continuas. Mantener desplazamientos cortos al leer. Acelerar al atravesar espacios vacíos. Reservar una salida estable que conecte con la siguiente sección. Evitar pausas largas en blanco y duraciones universales.
- Elegir fotogramas enteros, una búsqueda a la vez. Al recibir seeked aplicar el destino más reciente, incluso si el usuario ya dejó de desplazar. Detener antes del último fotograma. Comprobar soporte de rangos HTTP, códec, keyframes, póster inicial y estado final. Si el decodificador se atrasa, reducir resolución o distancia entre fotogramas clave.
- Para object-fit cover centrado calcular escala = max(anchoVisible/anchoFuente, altoVisible/altoFuente). Situar un punto horizontal u en (anchoVisible − anchoEscalado)/2 + u × anchoEscalado. Repetir para Y. Ejemplo de oclusión, medir el borde de la piscina por fotograma, interpolar Y y recortar la línea en ese límite. No recortar un control enfocable.
- En retrato, si se pierden los paneles laterales, juntar las líneas en una columna con contraste estable. En movimiento reducido ofrecer un póster, texto completo y galería estática. Si hay sonido, descargar tras una acción, cruzar ganancias por escena, pausar fuera de vista y al ocultar la pestaña. Los sonidos puntuales solo se disparan al cruzar hacia delante. Rearmarlos al retroceder claramente.
- Para conseguir la toma, colocar el texto dentro del plano, recortar para móvil, sonorizar y entregar el último encuadre a la página, seguir [película](pelicula.md).
- Aplicación distinta, para un fabricante seguir una sola pieza desde la materia prima al acabado y terminar en una comparación de variantes. Con pocas fotos, usar cortes por capas en vez de inventar una toma de vídeo.

### Un sujeto y sus relaciones

Usar [Orbit Hero](../assets/react/components/ui/orbit-cards-hero.tsx) y su [demo](../assets/react/orbit/demo.tsx) cuando el sujeto reúne varias capacidades. En una página de logística podría ser un paquete entre origen, transporte y entrega. La primera línea afirma el resultado y la segunda puede cambiar de registro tipográfico. Mantener el subtítulo y los botones estables, ajenos a la perspectiva. Las tarjetas satélite deben explicar relaciones claras.

- Construir una perspectiva común con preserve-3d, profundidad real, inclinación leve y una máscara por tira si hace falta curvatura. Para radio R y arco A en radianes dividir en n tiras. Usar paso d = A/n, ancho de cuerda 2R·sin(d/2), profundidad R·cos(d/2). Añadir un solape pequeño contra las costuras. Mostrar reversos neutros. Limitar tiras y capas en móvil.
- Dar entrada escalonada al título, explicación, acción y sujeto. Pausar al salir de pantalla y ofrecer pausa manual para movimiento continuo. Mantener información equivalente en HTML accesible, sin duplicarla por tira. Para interacción, colocar controles en zonas estables. Evitar perseguir objetivos en movimiento.
- Si la marca tiene selector de tema, derivar acento, superficies, sombras, foco y tinte de sus variables. Mantener los colores oficiales de terceros. Probar el selector real en ambos modos, verificar contraste y que la personalización conserve el estado de la demo.

### Una colección que pasa

Usar el muro de imágenes de [profundidad](profundidad.md) cuando la prueba es la cantidad y variedad del trabajo, como obras entregadas, productos de un catálogo o fotos de un lugar. El titular afirma qué une a la colección y la acción lleva a verla ordenada. Elegir imágenes con el mismo tratamiento de luz y color para que el conjunto se lea como una marca. Si el visitante debe comparar o elegir una pieza, preferir la demo que responde.

### Un mecanismo que se repite

Usarla cuando el producto actúa solo y lo que convence es ver la causa y el efecto, como una alerta que dispara una acción, un pedido que se enruta o un mensaje que recibe respuesta. Una simulación en bucle cuenta ese ciclo en cinco a ocho segundos sin pedir nada al visitante.

- Escribir el ciclo como una línea de tiempo de cuatro a seis hechos con su segundo. Por ejemplo aparece la señal, se redacta la respuesta, sale el envío, llega y vuelve la contestación. Una máquina de estados por ciclo avanza según el tiempo transcurrido. Permitir dos o tres ciclos a la vez, escalonados, y apartar sus rótulos para que no se tapen.
- Enlazar el titular con los hechos. La palabra que nombra un paso se subraya en el instante en que ese paso ocurre en la escena.
- Dar profundidad con tamaño, desenfoque y contraste. Lo que no participa queda atenuado. El elemento elegido pasa a nítido y al frente mientras dura su ciclo y conserva una marca al terminar.
- Mover los actores en HTML con transform y dibujar hilos, arcos y destellos en un único canvas 2D superpuesto. Una curva de Bézier cuadrática entre origen y destino sirve de trayectoria para lo que viaja. Leer el color de acento de la variable CSS de la marca.
- Usar un generador aleatorio con semilla para que la escena sea reproducible. Avanzar con el tiempo real transcurrido y un tope por cuadro, así una pestaña lenta no acelera ni congela la historia.
- Con movimiento reducido, simular el ciclo sin dibujar hasta un instante representativo y mostrar ese cuadro quieto. Ofrecer pausa. Marcar la escena como decorativa y contar el mismo ciclo en el texto de la página.
- Usar datos de ejemplo verosímiles e identificados como ejemplo. Evitar nombres de empresas reales presentadas como clientes o casos.

### Una demo que responde

Preferir esta vía si el visitante tiene que tomar una decisión. Ejemplo de máquina de estados para una reserva o un cotizador.

| Estado | Acción y resultado | Si se interrumpe |
| --- | --- | --- |
| Contexto | Una notificación, miniatura o fila abre el mismo objeto en la vista de detalle. | Seleccionar otra opción cancela la transición anterior. |
| Elección | Mostrar dos opciones significativas y una alternativa humana o manual cuando corresponda. | Permitir volver, conservar los datos que sigan siendo válidos. |
| Respuesta | Mostrar inmediatamente lo elegido, luego una espera breve solo si comunica proceso. | Cancelar peticiones o temporizadores al cambiar, reiniciar o desmontar. Ignorar respuestas antiguas. |
| Resultado | Actualizar un comprobante o vista previa, permitir corregir y repetir. | Mantener un destino claro para el foco y anunciar solo el cambio útil. |

En React, separar datos del estado de la interacción. Usar Motion con claves por identidad, layoutId único para la selección y entradas de 6–14 px durante unos 180–300 ms como punto de partida. Respetar useReducedMotion también en las esperas. Mantener acciones nativas. Un ejemplo conversacional debe permitir decidir antes de su primer efecto automático. Evitar controles simulados que parecen operables y formularios ficticios que capturen datos personales.

## Plantilla de prompt adaptable

> Diseña e implementa [alcance] para [público] que necesita [resultado]. Sigue el stack de [proyecto], sus idiomas y temas. Usa [sujeto propio] como centro. En el primer encuadre muestra [promesa comprobable], [mecanismo] y [acción con destino]. Inspírate en [principio observado] y compón con los medios de [marca]. Al [gesto] conserva [elemento de continuidad] mientras [cambio visible]. Deja elegir [alternativas] y muestra [resultado y recuperación]. En móvil [recomposición], con movimiento reducido [alternativa]. Si falla [medio o servicio], conserva [acción]. Entrega código integrado y prueba [rutas, estados, tamaños y errores].

Eliminar campos inaplicables. Para una auditoría, sustituir la implementación por una lista priorizada de diferencias observables. Para un producto transaccional, reemplazar el relato de portada por la tarea principal y sus estados.
