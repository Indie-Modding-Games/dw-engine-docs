# Empieza a contribuir

Esta página es para quien llega de fuera y quiere ayudar. No necesitas permiso ni que nadie te presente: elige algo que
sepas hacer, sigue los pasos y abre un pull request.

## Qué es esto

dwe es un motor nativo, escrito desde cero en C++26, que corre un RPG clásico de crianza en los computadores y teléfonos
de hoy. Tú pones tu propia copia del disco; el motor la lee y la juega. Encima de eso, el proyecto añade lo que hace por
su cuenta: lugares nuevos, un juego de cartas, partidas en línea, 27 idiomas y mods.

Aquí se encuentran tres tipos de personas:

| Quién | Qué hace | Qué necesita |
|---|---|---|
| **Jugadores** | Instalan el launcher, juegan y cuentan qué falla | La [guía del jugador](../player/index.md) |
| **Contribuidores** | Cambian algo y lo envían en un pull request | Esta página |
| **Dueños del proyecto** | Deciden qué entra, lo integran y publican | Las [decisiones](../adr/index.md), que también los obligan a ellos |

Un contribuidor y un dueño trabajan igual: las mismas reglas, las mismas pruebas y los mismos pull requests. Lo único que
cambia es quién aprieta el último botón.

## ¿Qué puedes hacer?

Cada parte tiene su propio repositorio, así que solo descargas el que necesitas.

| Si sabes… | Empieza en | Primer paso |
|---|---|---|
| Jugar con atención | [dw-engine](https://github.com/Indie-Modding-Games/dw-engine/issues) | Abre un issue: qué hiciste, qué pasó, qué esperabas y tu versión |
| Un idioma | [dw-languages](https://github.com/Indie-Modding-Games/dw-languages) | Corrige un texto en su archivo y corre `python3 checks/texts.py`. No hay que compilar nada |
| Escribir | [dw-engine-docs](https://github.com/Indie-Modding-Games/dw-engine-docs) | Arregla una página que te confundió. Esta también cuenta |
| TypeScript, React o CSS | [dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern) | Mira las pantallas en el navegador, [sin el juego](https://github.com/Indie-Modding-Games/dw-ui-modern/blob/main/docs/es/preview.md) |
| Lua o CSS | [dw-ui-classic](https://github.com/Indie-Modding-Games/dw-ui-classic) | [Editar pantallas](https://github.com/Indie-Modding-Games/dw-ui-classic/blob/main/docs/es/editing-screens.md) |
| Rust | [dw-launcher](https://github.com/Indie-Modding-Games/dw-launcher) o [dw-mapper](https://github.com/Indie-Modding-Games/dw-mapper) | Su README dice cómo compilarlos y correrlos |
| C++ | [dw-engine](https://github.com/Indie-Modding-Games/dw-engine) | [Prepara el entorno](setup.md): todo se compila dentro de un contenedor |
| Modelar, hacer mapas o historia | Un mod tuyo | [Tu primer mod](../modding/first-mod.md): no hace falta tocar el motor |

Si no sabes en qué repositorio está lo que quieres cambiar, el [mapa de los repositorios](../architecture/repositories.md)
dice qué hace cada uno y quién lo usa.

## El camino de un cambio

Todo cambio, grande o pequeño, sigue los mismos cuatro pasos. Saltarse los dos primeros es la razón habitual por la que un
buen cambio hay que hacerlo dos veces.

```mermaid
flowchart LR
  A["1 · Reglas<br/>por qué es así"] --> B["2 · Mapa<br/>qué repositorios toca"]
  B --> C["3 · Código<br/>quién usa lo que cambias"]
  C --> D["4 · Cierre<br/>pruebas, docs, decisión"]
  D -. "aquí empieza quien sigue" .-> A
```

1. **Reglas.** Lee la primera página de la parte ([juego](../parts/game.md), [interfaz](../parts/interface.md),
   [motor](../parts/engine.md), [contenido](../parts/content.md), [launcher](../parts/launcher.md)) y las
   [decisiones](../adr/index.md) que nombra. Dicen *por qué* algo es como es. Eso el código no te lo puede contar. Algunos
   temas tienen una página corta para empezar: [el compañero](../how/partner.md), [combate](../how/battle.md),
   [cooperativo](../how/co-op.md), [mapas](../how/maps.md), [partidas](../how/saves.md), [clima](../how/weather.md), [el
   juego de cartas](../how/card-game.md), [interfaces](../how/interfaces.md), [idiomas](../how/languages.md),
   [paquetes](../how/packs.md) y [el launcher](../how/launcher.md).
2. **Mapa.** Busca en el [mapa de los repositorios](../architecture/repositories.md) hasta dónde llega tu cambio. Un
   archivo que leen dos repositorios es una promesa entre ellos: se cambia en los dos lados o no se cambia.
3. **Código.** Antes de editar una función, mira quién la llama. Dentro de un repositorio basta con el «buscar
   referencias» de tu editor.
4. **Cierre.** Trae una prueba de lo que cambiaste, corre las comprobaciones, actualiza la página que contaba lo de antes
   y escribe una [decisión](../adr/index.md#cómo-se-propone-uno) si cambiaste cómo encajan las partes.

Dónde va cada cosa:

| Si es… | Vive en |
|---|---|
| Por qué se decidió algo | Una [decisión](../adr/index.md) (ADR) |
| Una regla del juego, cómo se comporta un sistema | La página de ese sistema, aquí |
| Cómo funciona un archivo o una función | El propio código y sus pruebas |
| Cómo se compila o se prueba un repositorio | El README de ese repositorio |

Nadie escribe a mano listas de archivos o de funciones: a la semana siguiente ya están mal.

## Tu primer pull request

1. Elige algo pequeño: un texto, una página, un fallo que puedas repetir. Si es algo grande, abre antes un issue y cuenta
   qué quieres hacer, para no trabajar en balde.
2. Haz un fork del repositorio y una rama desde `main`.
3. Haz el cambio, con su prueba. Corre lo que pida el README de ese repositorio.
4. Escribe el título como un commit, en inglés: `fix(shop): keep the price on two digits`
   ([commits](../conventions/commits.md)). En la descripción, una o dos frases con lo que cambia y cómo lo comprobaste. Si
   se puede ver, añade una imagen.
5. Las comprobaciones corren solas. Si una sale en rojo y no ves por qué, pregunta en el pull request.
6. Alguien del proyecto lo revisa y lo integra. En dw-engine cada integración es una versión que
   [le llega a todos los jugadores](../adr/0032-one-release-channel.md), así que lo que entra tiene que estar terminado.

## Cuatro reglas que no se mueven

- **Nada del disco original entra en un repositorio.** Ni una imagen, ni un sonido, ni un texto
  ([política legal](../legal/assets.md)). Un solo archivo pone en riesgo todo el proyecto.
- **Nada que ya funciona se quita.** Un cambio añade o arregla; lo que se reemplaza se queda como opción.
- **Todo lo que lee el jugador va en todos los idiomas.** Un texto nuevo entra primero en inglés y luego en los demás.
- **Una regla del juego es un dato, no código.** Si un número se puede ajustar, vive en un
  [ruleset](../architecture/rulesets.md).

## Dónde preguntar

- El [Discord](https://discord.gg/MyJ2tMvZym) del proyecto, para dudas e ideas.
- Un issue en el repositorio, para un fallo o para algo en lo que quieras trabajar.
- El [glosario](../glossary.md), para una palabra que no conozcas.

## Lo siguiente

[Preparar el entorno](setup.md) · [Cómo contribuir](../contributing.md) · [Mapa de los repositorios](../architecture/repositories.md) · [Decisiones](../adr/index.md)
