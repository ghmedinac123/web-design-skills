# Integración en proyectos existentes y nuevos

## Antes de tocar archivos

Localizar el paquete que sirve la ruta. Leer instrucciones del repositorio, manifiesto, lockfile, imports, configuración de TypeScript, bundler, CSS de entrada, tokens, biblioteca de iconos y pruebas. Resolver cinco preguntas con evidencia del proyecto.

| Decisión | Qué comprobar |
| --- | --- |
| Datos | Props mínimas, tipos, valores por defecto, acciones y fuente real o ficticia. |
| Estado | Propietario de la selección, carga, error, reinicio, persistencia y cancelación. Mantener estado efímero local. |
| Recursos | Rutas, pesos, formatos, dimensiones, licencias, políticas de origen, alt y respaldo. |
| Adaptación | Ancho disponible, textos largos, zoom, teclado, tacto, orientación y movimiento reducido. |
| Ubicación | Página, componente padre, destino del CTA, dependencias, hooks y proveedores ya montados. |

Para Vue, Angular, Astro, HTML u otros entornos, aplicar las mismas decisiones usando las primitivas locales. Evitar añadir React para un efecto visual. Si el requisito es usar el componente React en un entorno incompatible, explicar el límite y elegir una isla compatible o una implementación nativa según el encargo.

## React y shadcn

Resolver aliases.ui y tailwind.css en components.json contra tsconfig y el bundler. Si @ apunta a src, @/components/ui corresponde a src/components/ui. Si apunta a la raíz, suele ser components/ui. Crear la carpeta bajo la raíz real cuando falte para que el CLI, los ejemplos y las importaciones compartan un destino. Respetar un alias personalizado existente, ajustar imports o usar una reexportación si se exige compatibilidad. Evitar dos copias de la misma pieza. Separar la UI reutilizable de las reglas de negocio y de la ruta de demostración.

Comprobar versiones antes de instalar. Usar el gestor y el workspace del proyecto. Si falta configuración, explicar solo las partes ausentes. Para un proyecto nuevo con Vite, elegir TypeScript en el asistente de `npx shadcn@latest init -t vite`. Para un React con Vite ya existente, estos son pasos condicionales con npm.

- TypeScript. `npm install -D typescript @types/react @types/react-dom @types/node`. Si falta tsconfig, crear uno compatible con Vite, JSX react-jsx, módulos ESNext y resolución Bundler. En una migración gradual conservar JS con allowJs. Comprobar con `npx tsc --noEmit -p tsconfig.app.json` o el archivo de la aplicación.
- Tailwind 4. `npm install tailwindcss @tailwindcss/vite`. Añadir el plugin tailwindcss() junto a react() y `@import "tailwindcss";` al CSS global ya importado por la entrada, por ejemplo src/index.css. Conservar la configuración si el proyecto usa Tailwind 3 o PostCSS. En otros frameworks consultar su guía correspondiente.
- Alinear `"paths": {"@/*":["./src/*"]}` en los tsconfig pertinentes con `resolve.alias` de Vite, por ejemplo `"@": fileURLToPath(new URL("./src", import.meta.url))` usando node:url. Ejecutar `npx shadcn@latest init` solo si falta inicialización. Revisar el diff de tokens y estilos.
- [Guía de Vite para shadcn](https://ui.shadcn.com/docs/installation/vite) y [guía de Tailwind para Vite](https://tailwindcss.com/docs/installation/using-vite).

## Adaptar un fragmento

1. Separar archivos, reparar saltos de línea sin escapar, bloques truncados, rutas y exports. Validar URLs de imágenes y vídeo aunque el comentario diga que son locales. Evitar insertar base64 masivo en el JS. Mover medios permitidos a archivos optimizados, respetar sus licencias y reservar dimensiones. Cargar fuentes una vez.
2. Usar componentes tipados, identificadores por instancia con useId, claves estables y texto escapado por React. Evitar innerHTML con contenido externo. En SSR, acceder al DOM al montar y limitar «use client» a la frontera interactiva. Limpiar listeners, temporizadores, observers, audio y requestAnimationFrame.
3. Instalar solo imports ausentes. Orbit y Stone House usan React y lucide-react. Stone House añade framer-motion. Si faltan ambos paquetes en npm usar `npm install lucide-react framer-motion`. Si ya existe motion/react, adaptar los imports compatibles. DepthScrollScene requiere three y @react-three/fiber, ver [profundidad](profundidad.md). Ningún ejemplo necesita un proveedor extra. Usar Lucide para símbolos e iconos y los originales autorizados para marcas.
4. Copiar desde assets/react/components/ui el TSX elegido y su CSS adyacente a la carpeta resuelta. Usar assets/react/orbit/demo.tsx o assets/react/stone/demo.tsx en rutas de ejemplo distintas. Ajustar alias, textos y destinos. La instalación de la skill deja intacto el proyecto.

## Alcance de los ejemplos

Las dos adaptaciones son independientes. Conservan los patrones de la referencia y corrigen los saltos de línea, los destinos sin acción y la miniaturización del texto en móvil. El retrato, los paisajes y el vídeo son remotos. Verificar disponibilidad y permisos antes de usarlos. Para uso sin conexión, sustituir las URLs por recursos locales y cargar las fuentes autorizadas en la aplicación.

- Orbit usa un retrato reemplazable, tarjetas curvadas, fotos de Unsplash y controles de pausa. Ajustar primaryHref y secondaryHref a destinos reales. Usar Inter y Newsreader si están disponibles. Actualizar los textos también en las tarjetas y en la alternativa accesible. La demo omite las cifras de clientes ficticias.
- Stone House usa las tomas proporcionadas y una pista ambiental opcional. Simplifica la mezcla de sonido, las máscaras y la galería. Admite Albert Sans e Instrument Serif. Colocar la sección a ancho completo fuera de ancestros con overflow que impidan sticky.
