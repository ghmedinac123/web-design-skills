# Web Design Skills

Tres skills en español para diseñar, implementar y revisar sitios web nuevos o existentes. Cada carpeta es autónoma. Las instrucciones se adaptan al stack del proyecto y los recursos de ejemplo funcionan en el navegador con CSS y módulos de JavaScript.

| Skill | Cuándo usarla | Recursos incluidos |
| --- | --- | --- |
| [landing-pro](skills/landing-pro/SKILL.md) | Definir el mensaje, la dirección visual y las acciones de una página completa | Ejemplos para software, servicios, hoteles, productos y portafolios |
| [scroll-inmersivo](skills/scroll-inmersivo/SKILL.md) | Sincronizar la interfaz, una cámara o un vídeo con el desplazamiento | Controlador de progreso reversible, CSS sticky y recetas de integración |
| [componentes-pro](skills/componentes-pro/SKILL.md) | Crear controles accesibles y aplicar vidrio líquido cuando aporte claridad | CSS para superficies y barra de navegación, filtro SVG opcional y patrones de interacción |

## Instalación rápida para Codex y Claude Code

Necesitas Git y Node.js 18 o posterior en el equipo donde ejecutas tu asistente. Puedes usar PowerShell, macOS, Linux o WSL. Si trabajas por SSH, ejecuta los comandos en el servidor de desarrollo con el usuario que ejecuta el asistente.

```sh
git clone https://github.com/ghmedinac123/web-design-skills.git
cd web-design-skills
node install.mjs both --global
```

Eso instala las tres skills para tu usuario en ambos programas. Funciona con proyectos nuevos y existentes. Si prefieres un solo cliente o una instalación por proyecto, usa **una** de las opciones siguientes en lugar de la última línea. Cambia la ruta por el directorio existente de tu proyecto.

| Destino | Todos tus proyectos | Un proyecto |
| --- | --- | --- |
| Codex | `node install.mjs codex --global` | `node install.mjs codex --project "../mi-proyecto"` |
| Claude Code | `node install.mjs claude --global` | `node install.mjs claude --project "../mi-proyecto"` |
| Ambos | `node install.mjs both --global` | `node install.mjs both --project "../mi-proyecto"` |

Codex usa `~/.agents/skills/` o `.agents/skills/` en el proyecto. Claude Code usa `~/.claude/skills/` o `.claude/skills/` en el proyecto. El modo global es local al usuario y al equipo. Para compartir las skills con un equipo, instala en el proyecto y revisa las carpetas antes de incluirlas en el control de versiones.

El instalador no requiere npm install. Omite copias idénticas y se detiene antes de escribir si encuentra versiones diferentes. Evita instalar la misma skill en varios niveles en el mismo cliente.

## Activar las skills

Abre una sesión en el proyecto. En Codex escribe `$` y selecciona el nombre. En Claude Code empieza el mensaje con `/` y el nombre. También puedes describir la tarea para que el asistente decida cuándo usar cada skill.

| Qué quieres hacer | Codex | Claude Code |
| --- | --- | --- |
| Diseñar una landing | `$landing-pro` | `/landing-pro` |
| Animar el recorrido | `$scroll-inmersivo` | `/scroll-inmersivo` |
| Crear una sección o control | `$componentes-pro` | `/componentes-pro` |

Ejemplo para Claude Code en un proyecto existente.

> /landing-pro Rediseña la portada de mi plataforma sin cambiar el registro ni el inicio de sesión. Combina scroll-inmersivo para el recorrido y componentes-pro para la navegación. Respeta mi marca y verifica la versión móvil.

Para comprobar la instalación, abre el selector del cliente y busca los tres nombres. Si no aparecen, verifica que ejecutaste el instalador con el mismo usuario y en el mismo entorno que tu asistente. En proyectos compartidos revisa los permisos y ajustes de confianza antes de habilitar las instrucciones.

## Usar con otros asistentes

Para herramientas compatibles con SKILL.md, copia la carpeta completa de cada skill al directorio que indique tu herramienta. Puedes usar `node install.mjs --dest "ruta/a/skills"` para copiar las tres. Si la herramienta solo admite instrucciones de texto, comparte el SKILL.md y adjunta los recursos que este menciona. La detección automática depende de cada cliente.

## Ejemplos para Codex

Solicita una skill por su nombre o combínalas. Por ejemplo, en Codex puedes escribir lo siguiente.

> Usa $landing-pro, $scroll-inmersivo y $componentes-pro para rediseñar mi sitio de reservas. Conserva el framework y la identidad. Al bajar, pasa de la vista del lugar a una habitación y termina en el selector de fechas. Incluye navegación de vidrio, vista móvil y una alternativa con movimiento reducido. Prueba el flujo sin enviar reservas.

> Usa $componentes-pro para revisar solo el selector de precios. Conserva los enlaces y prueba teclado, pantallas estrechas y estados de error.

Las skills orientan al asistente. El instalador no cambia el código de tu aplicación ni incluye plantillas de clientes. Al implementar, revisa el comportamiento en los navegadores objetivo, en especial la refracción SVG y el avance de vídeo.

## Actualizar y retirar

Ejecuta `git pull --ff-only` en esta copia para recibir cambios. Las carpetas instaladas son copias independientes. Compara tu versión con la nueva, respalda y mueve las tres carpetas anteriores fuera del directorio de skills y vuelve a ejecutar el instalador. Para retirar una, mueve únicamente su carpeta fuera del directorio de skills. Los cambios locales no se publican automáticamente.

[Documentación de Codex](https://developers.openai.com/codex/skills/) · [Documentación de Claude Code](https://code.claude.com/docs/en/skills)
