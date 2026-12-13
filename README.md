# Web Design Skills

Tres skills en español para diseñar, implementar y revisar sitios web nuevos o existentes. Cada carpeta es autónoma. Las instrucciones se adaptan al stack del proyecto y los recursos de ejemplo funcionan en el navegador con CSS y módulos de JavaScript.

| Skill | Cuándo usarla | Recursos incluidos |
| --- | --- | --- |
| [landing-pro](skills/landing-pro/SKILL.md) | Definir el mensaje, la dirección visual y las acciones de una página completa | Ejemplos para software, servicios, hoteles, productos y portafolios |
| [scroll-inmersivo](skills/scroll-inmersivo/SKILL.md) | Sincronizar la interfaz, una cámara o un vídeo con el desplazamiento | Controlador de progreso reversible, CSS sticky y recetas de integración |
| [componentes-pro](skills/componentes-pro/SKILL.md) | Crear controles accesibles y aplicar vidrio líquido cuando aporte claridad | CSS para superficies y barra de navegación, filtro SVG opcional y patrones de interacción |

## Instalar en Codex

Descarga el repositorio en la máquina donde ejecutas Codex. El instalador requiere Node.js 18 o posterior. No descarga dependencias.

```sh
git clone https://github.com/ghmedinac123/web-design-skills.git
cd web-design-skills
```

**Para todos los proyectos de tu usuario**, ejecuta lo siguiente. Instala las tres carpetas en `~/.agents/skills/`.

```sh
node install.mjs --global
```

**Para un único proyecto**, elige esta modalidad en lugar de la global. Sustituye la ruta por el directorio del proyecto. Se copian en `.agents/skills/` dentro del proyecto.

```sh
node install.mjs --project "../mi-proyecto"
```

Si ya existe una carpeta con el mismo nombre, el instalador se detiene antes de copiar. Si ya tienes estas skills mediante otra instalación en el mismo entorno, evita duplicarlas.

## Usar con otros asistentes

Para herramientas compatibles con SKILL.md, copia la carpeta completa de cada skill al directorio que indique tu herramienta. Puedes usar `node install.mjs --dest "ruta/a/skills"` para copiar las tres. Si la herramienta solo admite instrucciones de texto, comparte el SKILL.md y adjunta los recursos que este menciona. La detección automática depende de cada cliente.

## Probar

Solicita una skill por su nombre o combínalas. Por ejemplo, en Codex puedes escribir lo siguiente.

> Usa $landing-pro, $scroll-inmersivo y $componentes-pro para rediseñar mi sitio de reservas. Conserva el framework y la identidad. Al bajar, pasa de la vista del lugar a una habitación y termina en el selector de fechas. Incluye navegación de vidrio, vista móvil y una alternativa con movimiento reducido. Prueba el flujo sin enviar reservas.

> Usa $componentes-pro para revisar solo el selector de precios. Conserva los enlaces y prueba teclado, pantallas estrechas y estados de error.

Las skills orientan al asistente. El instalador no cambia el código de tu aplicación ni incluye plantillas de clientes. Al implementar, revisa el comportamiento en los navegadores objetivo, en especial la refracción SVG y el avance de vídeo.

## Actualizar y retirar

Ejecuta `git pull --ff-only` en esta copia para recibir cambios. Las carpetas instaladas son copias independientes. Compara tu versión con la nueva, respalda y mueve las tres carpetas anteriores fuera del directorio de skills y vuelve a ejecutar el instalador. Para retirar una, mueve únicamente su carpeta fuera del directorio de skills. Los cambios locales no se publican automáticamente.

[Documentación de skills de Codex](https://developers.openai.com/codex/skills/)
