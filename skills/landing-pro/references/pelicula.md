# Rodar una película con el scroll

Un único movimiento de cámara que avanza con la página. Qué contar y cómo repartir lectura y viaje está en [composición y movimiento](movimiento.md). El montaje base con bindFilm está en [recetas](recetas.md). Aquí va lo que convierte ese montaje en una pieza terminada.

## Conseguir la toma

1. Pedir o producir un solo plano continuo de 10 a 20 segundos a 24 cuadros por segundo, sin cortes y con exposición estable. Puede ser una filmación, un render de Blender o vídeo generado, siempre con derechos de uso.
2. Planear las paradas antes de rodar. Cada una necesita una zona tranquila del encuadre, como cielo, pared o suelo, donde quepa su texto.
3. Exportar el primer y el último cuadro como imágenes. Sirven de póster y de versión sin movimiento.
4. Codificar para búsqueda con el comando de [profundidad](profundidad.md). Para retrato, preparar un montaje propio con la franja que un teléfono llega a ver, por ejemplo `-vf "crop=1152:1080:560:0"` sobre una fuente de 1920 × 1080, con `-g 4 -bf 0`. Pesa menos y cada búsqueda decodifica como mucho tres cuadros.
5. Medir sobre la toma lo que el código va a necesitar. El segundo de cada parada, el borde de los objetos que taparán texto y si la esquina de los controles es clara u oscura en cada tramo.

## Conducir el tiempo

- Suavizar el progreso por tiempo transcurrido, con una constante cercana a 0.12 s, para que se sienta igual a 60 y a 120 Hz.
- Mantener vivo el cuadro final. Dejar la imagen un 2 % ampliada durante el recorrido y llevarla a su tamaño durante la retención, en el mismo sentido del movimiento de cámara.
- Usar un solo bucle para toda la página. Cada sección animada se registra en él. En cada cuadro primero se lee toda la geometría y después se escriben todos los estilos, así ninguna escritura obliga a recalcular el diseño para la lectura siguiente.
- Escribir cada estilo solo cuando su valor cambia. El bucle duerme cuando ninguna sección pide otro cuadro y despierta con el scroll, el cambio de tamaño o el final de una búsqueda.
- En iOS el vídeo no se descarga hasta que se intenta reproducir. Llamar a play en silencio y pausar de inmediato al montar, y repetirlo en el primer toque si el sistema lo rechaza. Poner muted y playsinline también como atributos.

## Poner el texto dentro del plano

- Colocar cada texto en coordenadas del vídeo y no de la ventana. Definir la caja que cubre el encuadre, --w: max(100vw, 177.78svh) y --h: max(100svh, 56.25vw) para 16:9, y situar con calc((100vw − var(--w)) / 2 + x × var(--w)). El rótulo queda sobre el mismo techo o la misma pared en cualquier proporción. Acotar con clamp para que un recorte fuerte lo empuje hacia dentro.
- Elegir tinta oscura o clara según la zona vacía del plano donde cae el texto. Donde ninguna aguanta, oscurecer el plano entero con una capa de opacidad en rampas largas. Una rampa corta que coincide con una búsqueda se percibe como un salto. Sobre cielo claro, una sombra ancha y tenue da borde a las letras blancas.
- Elegir una entrada por película. Las líneas suben desde una máscara con relleno suficiente para acentos y descendentes, o las palabras llegan enfocándose, de borrosas y separadas a nítidas, con las etiquetas letra a letra. En ambos casos la salida es breve y solo desvanece o desenfoca, sin desplazar.
- Dejar tramos largos sin texto. El paso por una puerta, una nube o un giro lo cuenta la imagen.
- Para que un titular salga de detrás de un objeto, medir el borde superior del objeto en varias columnas cada octavo de segundo. Interpolar entre mediciones y recortar el bloque con clip-path polygon siguiendo ese borde, dos píxeles por encima. Quitar el recorte cuando la línea llega a su sitio. Para un borde recto basta una altura por instante.
- Cambiar el color de los controles fijos según el tramo, con los segundos medidos en la toma. Leer los píxeles del vídeo en vivo cuesta más y da la misma respuesta.
- Si el texto se parte en palabras o letras, dejar una copia íntegra para lectores de pantalla y ocultar a estos la versión partida.

## Recortar para pantallas estrechas

Un teléfono ve cerca de un cuarto del ancho. Definir una curva de segundo de la toma a foco horizontal y desplazar el recorte para que siga la acción, primero la ventana y luego el objeto. Mover los textos a la franja estable del recorte, acortar el recorrido a unas 4.5 pantallas y ocultar las líneas secundarias.

## Entregar el plano a la página

- Fundir el pie del último encuadre con el color de la sección siguiente usando un degradado en curva suave, calculado desde la geometría del scroll y no desde el valor suavizado.
- O soltar los bordes. Tras la retención, un clip-path inset crece con el scroll y el encuadre a sangre pasa a ser una imagen dentro de la página, que retrocede un 3 %. El último texto se va con ese gesto.
- Extender un grano fino y fijo, generado una vez a la densidad de la pantalla y sin modo de mezcla, por el plano y la sección siguiente para que se lean como una sola superficie.

## Sonorizar

- El sonido empieza apagado y nada se descarga ni se construye hasta que el visitante lo pide.
- Usar Web Audio con bucles en búfer, cada uno arrancando en un punto distinto, mezclados por el segundo de la toma. La distancia se oye como menos nivel y menos agudos. Un filtro paso bajo común apaga el exterior mientras hay vidrio entre la cámara y el paisaje.
- Sin grabaciones, sintetizar las capas con ruido filtrado. Ruido marrón con paso bajo para un interior o un motor, ruido rosa con paso banda y un oscilador lento para viento. Fundir la cola del búfer con su inicio para que el bucle no tenga costura.
- Los sonidos puntuales se disparan al cruzar su instante hacia delante y se rearman al retroceder. Bajar el volumen fuera de pantalla y con la pestaña oculta, y suspender el contexto al quedar en silencio.

## Sin movimiento

Con movimiento reducido mostrar dos secciones quietas, el primer y el último cuadro, cada una con su texto completo y su texto alternativo. No cargar el vídeo.

## Comprobar

- Un desplazamiento rápido de ida y vuelta termina en el cuadro correcto, sin quedarse en uno anterior.
- Cada texto se lee en su parada en 16:9, 16:10 y retrato, y ningún rótulo cae sobre el sujeto.
- En un iPhone con ahorro de batería la película arranca tras el primer toque.
- Con la pestaña oculta no suena ni se dibuja nada.
