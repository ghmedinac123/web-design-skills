# Construir componentes por tarea

## Navegación de vidrio

Partir de [Liquid Glass Dock](https://es.profitizebuild.com/componentes/liquid-glass-dock) como referencia pública de profundidad y respuesta al puntero. Conservar la jerarquía de la marca. Adaptar la forma y el contraste al fondo. Copiar optic.css y, si se necesita refracción, lens.mjs. Integrar en un contenedor que gestione la posición y el área segura del dispositivo.

~~~html
<nav class="optic" aria-label="Producto">
  <div class="optic-row">
    <a href="#bandeja">Bandeja</a>
    <a href="#agenda">Agenda</a>
    <a href="#demo">Probar la demo</a>
  </div>
</nav>
~~~

Crear los destinos y ajustar scroll-margin-block-start si la barra se queda fija. Aplicar aria-current="location" solo a la sección vigente. Para tono claro agregar data-tone="light" a nav. Si se usan solo iconos, dar un nombre comprensible a cada control y ofrecer texto visible donde no sea evidente.

- **Superficie.** Usar una capa translúcida sobre un fondo con suficiente variación espacial, desenfoque y reflejo de borde. Mantener textos en otro plano. Usar un tono sólido si el fondo es plano o el contraste varía demasiado.
- **Lente opcional.** Importar attachLens y ejecutar `const release = attachLens(nav)` tras montar. Llamar a `release()` al desmontar. En React colocar el ref en nav y usar `useEffect(() => ref.current ? attachLens(ref.current) : undefined, [])`. El filtro SVG usa un mapa RG calculado para el tamaño de la barra. Los bordes desplazan el fondo y el centro queda neutro. Usar radio uniforme en px, sin borde ni padding en el nodo exterior. Mantener el espaciado en optic-row.
- **Compatibilidad.** Una prueba de sintaxis con CSS.supports no garantiza refracción visible. Verificar sobre una trama contrastada que las líneas se curvan junto al borde y el texto sigue nítido. Si el navegador, la política de imágenes data: o el entorno impide el efecto, omitir attachLens y conservar el CSS básico. No relajar la seguridad del sitio. En pantallas con muchas superficies, aplicar la lente a una sola. Para WebGL con escena propia, muestrear la textura dentro de la escena y superponer el HTML accesible.
- **Pruebas.** Cambiar el fondo de blanco a negro, desplazar la imagen, alternar tema, probar zoom y foco. Comprobar que el pseudo-elemento queda detrás del texto, que no hay un ancestro que aísle el fondo y que el teclado virtual no tape el formulario. Evitar animar el tamaño de la lente continuamente.

## Elegir una interacción

| Componente | Decisión de diseño y comportamiento verificable |
| --- | --- |
| Hero de producto | Mostrar el resultado de una acción real. Reservar espacio estable para vista previa, mantener H1 y llamada a la acción fuera de cualquier máscara y ofrecer una vista móvil legible. |
| Selector de funciones | Usar enlaces para destinos, radio para una opción de formulario o pestañas para paneles excluyentes. En pestañas usar tablist, tab, tabpanel, aria-selected, aria-controls y aria-labelledby con IDs únicos. Mantener un solo tab en el orden de tabulación. Soportar flechas, Inicio, Fin y activación manual por Intro o Espacio si cargar es costoso. |
| Carrusel o galería | Usar lista, scroll-snap y botones anterior y siguiente con nombre. Mantener gesto nativo y límites claros. Al seleccionar, actualizar la imagen grande y el pie. Evitar reproducción automática y anuncios continuos de cambios por scroll. |
| Planes y configurador | Conservar moneda, periodo e impuestos conocidos. Agrupar radios con leyenda, recalcular el total a partir de una sola fuente de datos y mantener la selección al ir al contacto. En móvil mantener los atributos comparables junto a su plan. |
| Acordeón de dudas | Preferir details y summary. Permitir varias respuestas abiertas al comparar condiciones. Asegurar enlaces internos alcanzables y títulos específicos. |
| Formulario y CTA | Mostrar etiquetas, ayuda y error vinculados al campo. Mantener los valores cuando falle. Indicar progreso, evitar doble envío y confirmar solo con respuesta real. Para WhatsApp, diferenciar abrir el chat de enviar el mensaje. |
| Menú móvil y diálogo | Preferir una lista desplegable sencilla para pocos enlaces. Usar aria-expanded y cerrar con Escape. Para un diálogo modal, gestionar foco inicial, contenido de fondo inerte y devolución de foco al cerrar. |
| Demostración de chat | Usar mensajes de ejemplo y acciones rápidas con botón para reiniciar. Reservar el área de respuesta para evitar saltos. El cambio de canal debe afectar la demostración. Evitar cualquier envío externo durante la simulación. |
