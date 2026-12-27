---
layout: home

hero:
  name: dwe
  text: Documentación técnica
  tagline: Motor nativo en C++26 que reimplementa un clásico RPG de crianza y sirve de base para mods.
  actions:
    - theme: brand
      text: Guía del jugador
      link: /es/player/
    - theme: alt
      text: Preparar el entorno
      link: /es/getting-started/setup
    - theme: alt
      text: Descargas
      link: /es/downloads
    - theme: alt
      text: Visión general
      link: /es/architecture/overview
    - theme: alt
      text: Cómo contribuir
      link: /es/contributing

features:
  - title: Todo el proyecto
    details: Las decisiones generales, el estado de hoy, cómo trabajamos y qué se puede publicar.
    link: /es/roadmap
  - title: Juego
    details: Combate, compañero, mundo e historia, cartas y juego en línea, en Clásico y en Folder.
    link: /es/parts/game
  - title: Interfaz
    details: Los menús, las skins, los controles y los idiomas. La Clásica y Orion.
    link: /es/parts/interface
  - title: Motor
    details: Gráficos, sonido, entrada, red y archivos.
    link: /es/parts/engine
  - title: Disco y contenido
    details: Del disco del jugador a los archivos del juego, y sus formatos.
    link: /es/parts/content
  - title: Mods
    details: Tu primer mod, especies, mapas, historia y las API.
    link: /es/modding/
---

## Cómo está ordenada

Primero va lo que vale para **todo el proyecto**: las decisiones, el estado y la forma de trabajar. Después, cada **parte**
con sus datos: juego, interfaz, motor, disco y contenido, mods, launcher, Android y pruebas. La página de entrada de cada
parte dice qué es, dónde está su código y **qué página responde cada pregunta**.

Encima del título, unas etiquetas dicen de qué se está hablando:

| Etiqueta | Qué dice |
|---|---|
| La parte (**Juego**, **Interfaz**, **Motor**…) | A quién pertenece lo que lees. **Todo el proyecto** es una regla general |
| **Decisión** | Por qué se hizo así. No cambia: se reemplaza por otra |
| **Clásico**, **Modo Folder**, **Cooperativo**, **Versus** | Solo vale para esa forma de jugar. Sin etiqueta, vale para todas |
| **Propuesta: sin programar**, **Programado en parte** | Todavía no está, o no del todo, en el juego |
| **Histórico** | Se guarda por sus razones; ya no describe el juego |

## Por dónde empezar

| Si… | Lee |
|---|---|
| juegas | [Guía del jugador](player/index.md) |
| llegas al equipo | [Estado del proyecto](roadmap.md), [Visión general](architecture/overview.md) y [Glosario](glossary.md) |
| vas a programar | [Preparar el entorno](getting-started/setup.md), [Cómo contribuir](contributing.md) y la entrada de tu parte |
| diseñas o escribes | [Juego](parts/game.md), [Ciclo de diseño](conventions/design-cycle.md) y las [fichas del original](reference/index.md) |
| haces arte o música | [Disco y contenido](parts/content.md) y la [política legal](legal/assets.md) |
| haces mods | [Tu primer mod](modding/first-mod.md) |
| quieres proponer un cambio grande | [Cómo funcionan las decisiones](adr/index.md) |

## Normas

- La documentación tiene su propio repositorio, [dw-engine-docs](https://github.com/Indie-Modding-Games/dw-engine-docs): las páginas de su carpeta `docs/`
  forman este sitio (VitePress). Cada módulo tiene su página en
  [`modules/`](modules/index.md); el README junto a su código es corto y enlaza a ella. Las herramientas que no son
  parte del motor viven en sus propios repositorios, con su propia documentación: [dw-mapper](https://github.com/Indie-Modding-Games/dw-mapper),
  [dw-launcher](https://github.com/Indie-Modding-Games/dw-launcher), [dw-signal](https://github.com/Indie-Modding-Games/dw-signal) y [dw-studio](https://github.com/Indie-Modding-Games/dw-studio) (archivado).
- Markdown, una idea por sección y frases cortas, en inglés. `docs/es/` tiene la traducción al español, con los mismos
  nombres de fichero y títulos.
- Los diagramas van en [Mermaid](https://mermaid.js.org/), como texto: el sitio y GitHub los dibujan y se revisan en
  los PR.
- Un ADR aceptado no se reescribe: se sustituye con otro nuevo.
- `npm run dev` sirve el sitio mientras escribes, y `npm run build` con `npm run links` lo construye y falla con un enlace
  roto; cada pull request del repositorio de la documentación pasa los dos.
- Cuatro páginas las escriben los tests y generadores del propio motor y se editan en dw-engine, no aquí:
  [API de Lua](modding/lua-api.md), [API de interfaz](modding/ui-api.md), [cobertura del port](reference/port-coverage.md) y
  [animaciones de especies extra](modules/content/extra-species-animations.md). El sitio las trae solo.
- `local/…` en una página nombra una captura o una traza guardada fuera de los repositorios, porque sale del disco original.
