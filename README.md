# Diseño y rendimiento web

Dos skills en español para proyectos nuevos y existentes.

- **Landing Pro** diseña e implementa sitios, componentes y demos. Reúne los flujos anteriores de componentes y scroll inmersivo.
- **Rendimiento web** mide carga, interacción, estabilidad y fluidez, diagnostica cuellos de botella y comprueba el coste de 3D, vídeo y efectos. Puede trabajar sobre una interfaz existente sin rediseñarla.

Para un cambio visual con impacto en rendimiento, capturar primero una referencia, implementar la experiencia y repetir el mismo recorrido. En una página nueva usar una primera versión funcional equivalente. Distinguir laboratorio, emulación, dispositivo físico y datos de campo.

## Instalar o actualizar

Con Git y Node.js 18 o posterior, ejecuta estos comandos en el equipo donde trabajas con el asistente.

```sh
git clone https://github.com/ghmedinac123/web-design-skills.git
cd web-design-skills
node install.mjs both --global
```

Si ya tienes el clon, entra en él y ejecuta lo siguiente. La opción de migración mueve las versiones anteriores, incluidas las modificaciones locales, a carpetas web-design-backup-* junto a cada directorio skills. Revisa las rutas impresas para recuperar personalizaciones. Con copias idénticas el instalador omite la escritura.

```sh
git pull --ff-only
node install.mjs both --global --migrate
```

Elige un único ámbito por cliente. Añade --migrate al final del comando elegido únicamente si quieres actualizar versiones distintas o retirar las instalaciones anteriores.

| Cliente | Usuario | Proyecto existente |
| --- | --- | --- |
| Codex | `node install.mjs codex --global` | `node install.mjs codex --project "../mi-proyecto"` |
| Claude Code | `node install.mjs claude --global` | `node install.mjs claude --project "../mi-proyecto"` |
| Antigravity | `node install.mjs antigravity --global` | `node install.mjs antigravity --project "../mi-proyecto"` |
| Codex y Claude Code | `node install.mjs both --global` | `node install.mjs both --project "../mi-proyecto"` |
| Los tres | `node install.mjs all --global` | `node install.mjs all --project "../mi-proyecto"` |

Codex usa .agents/skills y Claude Code usa .claude/skills. Antigravity usa .agents/skills en el proyecto y ~/.gemini/config/skills para el usuario. Para otra carpeta de skills usa `node install.mjs --dest "../ruta/skills"`. El instalador funciona sin paquetes externos y instala ambas skills sin modificar la aplicación. Inicia una sesión nueva en el cliente.

## Pedidos de ejemplo

En Codex invoca `$landing-pro` o `$rendimiento-web`. En Claude Code y Antigravity usa `/landing-pro` o `/rendimiento-web`.

- Diseña la página de un hotel rural con fotos propias. Conserva las fechas mientras comparo habitaciones y resuelve qué pasa si falla la consulta.
- Integra este componente en el frontend existente. Respeta el tema, los cinco idiomas y el teclado. Prueba el flujo en móvil y escritorio.
- Crea una demo de agenda simulada. Permite cambiar de canal, elegir una hora, transferir a una persona y volver a empezar sin enviar mensajes.
- Crea la portada de un producto con una escena 3D que la cámara recorre al bajar, fondo líquido con los colores de la marca y un póster para quien no tenga WebGL.
- Redacta un prompt para mostrar la fabricación de una pieza con vídeo y scroll reversible. Incluye una alternativa con imágenes estáticas.
- Mide el tiempo hasta poder reservar y las pausas al deslizar en móvil. Compara las dos versiones con la misma red y conserva la selección y los colores.
- Revisa la escena 3D al cambiar de ruta, volver y rotar el teléfono. Identifica el trabajo de CPU, GPU y memoria antes de elegir qué ajustar.

## Recursos de rendimiento

- [Flujo de diagnóstico](skills/rendimiento-web/SKILL.md) y [protocolo de medición](skills/rendimiento-web/references/medicion.md).
- [Carga e interacción](skills/rendimiento-web/references/interaccion.md) y [renderizado, vídeo y 3D](skills/rendimiento-web/references/renderizado.md).
- [Sonda local opcional](skills/rendimiento-web/scripts/medir.mjs) y [comparador de muestras JSONL](skills/rendimiento-web/scripts/comparar.py) con Python 3.9 o posterior. El instalador solo copia estos archivos.

## Recursos de diseño

- [Flujo principal](skills/landing-pro/SKILL.md) y [dirección visual](skills/landing-pro/references/direccion.md).
- [Componentes y vidrio](skills/landing-pro/references/patrones.md) con CSS y filtro SVG opcional.
- [Scroll inmersivo](skills/landing-pro/references/recetas.md) con controlador de progreso y CSS.
- [Profundidad 3D](skills/landing-pro/references/profundidad.md) con Three.js, React Three Fiber, shader líquido, muro de imágenes con bordes fundidos, secuencia de imágenes, GSAP ScrollTrigger, Lenis, modelos de Blender y WebGPU.
- [Composición, movimiento y prompts](skills/landing-pro/references/movimiento.md).
- [Integración de React, TypeScript, Tailwind y shadcn](skills/landing-pro/references/integracion.md).
- [Orbit](skills/landing-pro/assets/react/orbit/demo.tsx) y [Stone House](skills/landing-pro/assets/react/stone/demo.tsx) como adaptaciones independientes, y [Depth](skills/landing-pro/assets/react/depth/demo.tsx) como escena 3D propia sin medios externos. Copia el TSX y el CSS correspondientes desde [components/ui](skills/landing-pro/assets/react/components/ui). Ajusta los medios remotos, las fuentes y los destinos antes de publicar.
