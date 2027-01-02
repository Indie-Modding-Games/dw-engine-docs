# Estado del proyecto

Qué se puede jugar hoy, parte por parte, y qué sigue. Los números tienen su propia página: la
[cobertura del port](reference/port-coverage.md) para las funciones del original y las
[versiones publicadas](https://github.com/Indie-Modding-Games/dw-engine/releases) para lo que trajo cada una.

## Hoy

La versión publicada es la **0.9.0**, una vista previa: el juego original está completo, del título a los créditos, y lo
que se le añade sigue creciendo. El número se queda así hasta el lanzamiento, que será la 1.0.0. Hay un solo canal: cada
cambio del juego que entra a `main` le llega a todos ([publicar](modules/apps/launcher.md#publicar-una-versión)).

| Parte | Hoy | En qué se trabaja |
|---|---|---|
| [Juego](parts/game.md) | Toda la historia original · Clásico Mejorado y Modo Folder · todas las especies como compañero · cooperativo de hasta cuatro y versus en línea · el juego de cartas · el clima | Fase 5: mods, modos y mejoras |
| [Interfaz](parts/interface.md) | La interfaz Clásica con cuatro skins, y Orion en Linux y Windows · teclado, mando y pantalla táctil | Lo que aún le falta a Orion |
| [Motor](parts/engine.md) | Vulkan en Linux, Windows, macOS y Android, con un modo software para equipos sin tarjeta gráfica | Arreglos de los reportes de los jugadores |
| [Disco y contenido](parts/content.md) | El disco US se lee completo; los mapas de la isla tienen una versión nueva, y la original es una opción | Más lugares |
| [Mods](modding/index.md) | Paquetes por id, Lua, especies, mapas, skins e interfaces completas | La API de mods completa |
| [Launcher](parts/launcher.md) | Instala, actualiza e inicia el juego en Linux, Windows, macOS y Android | — |

## Repositorios

Cada parte que se puede compilar sola tiene su repositorio, con la documentación de cómo funciona adentro. Quién
usa a quién está en el [mapa de los repositorios](architecture/repositories.md).

| Repositorio | Qué contiene |
|---|---|
| [dw-engine](https://github.com/Indie-Modding-Games/dw-engine) | El motor, el juego y el simulador |
| [dw-extractor](https://github.com/Indie-Modding-Games/dw-extractor) | `dwx`: lee el disco y empaqueta el contenido |
| [dw-ui-classic](https://github.com/Indie-Modding-Games/dw-ui-classic) | La interfaz Clásica y sus skins |
| [dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern) | La interfaz Orion |
| [dw-languages](https://github.com/Indie-Modding-Games/dw-languages) | Todos los textos, en 27 idiomas |
| [dw-launcher](https://github.com/Indie-Modding-Games/dw-launcher) | El launcher y el gateway de las descargas |
| [dw-android](https://github.com/Indie-Modding-Games/dw-android) | El juego para teléfonos |
| [dw-mapper](https://github.com/Indie-Modding-Games/dw-mapper) | El editor de mapas |
| [dw-signal](https://github.com/Indie-Modding-Games/dw-signal) | El servidor que presenta a dos jugadores que quieren jugar en línea |
| [dw-engine-docs](https://github.com/Indie-Modding-Games/dw-engine-docs) | Esta documentación |
| [dw-studio](https://github.com/Indie-Modding-Games/dw-studio) | Un banco de trabajo de desarrollo, archivado |

## Fases

| Fase | Qué fue | Estado |
|---|---|---|
| 0 | Base: la compilación, una ventana, la entrada y Lua | Cerrada, 2026-10-20 |
| 1 | [Pipeline de assets](architecture/assets-pipeline.md): el disco se lee completo | Cerrada, 2026-10-20 |
| 2 | [Vertical slice](guides/vertical-slice.md): un mapa que se juega | Cerrada, 2026-10-20 |
| 3 | Núcleo jugable: criar, entrenar, pelear y evolucionar | Cerrada, 2026-10-21 |
| 4 | Todo el juego original | Cerrada, 2026-11-17 |
| 5 | Mods, modos y mejoras | Abierta |

Cada fase tiene un criterio de cierre que se puede comprobar. La fase 5 se cierra con la primera versión del mod, y en
ella queda lo que sigue: la historia reescrita, los árboles de diálogo y la afinidad, la API de mods completa, y más
especies y mapas.

## Riesgos

| Riesgo | Cómo se mitiga |
|---|---|
| Alcance enorme | Prueba vertical pronto, criterios de cierre por fase y mejoras visibles desde la fase 2 |
| Perder la identidad del juego sin querer | Pilares de diseño escritos y fichas de referencia antes de cada sistema |
| Un diseño distinto en la cabeza de cada persona | El GDD es la especificación, y una persona responsable de diseño tiene la última palabra |
| El balance | Rulesets editables, ajuste en vivo, simulaciones y pruebas de juego frecuentes |
| Digimon de otros juegos | Importador desde el disco del usuario, o modelos propios del equipo |
| Riesgo legal | [Política legal de assets](legal/assets.md) |
