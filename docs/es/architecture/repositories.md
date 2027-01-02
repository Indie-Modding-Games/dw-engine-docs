# Mapa de los repositorios

El proyecto está dividido en partes, cada una en su repositorio ([por qué](../adr/0030-one-repository-per-part.md)). Esta
página dice qué hace cada una, quién la usa y qué más se mueve cuando cambias algo que los demás leen.

## Quién usa a quién

Una flecha quiere decir «lo necesita para compilarse o para funcionar».

```mermaid
flowchart TB
  subgraph players["Lo que tiene un jugador"]
    launcher["dw-launcher<br/>instala y actualiza"]
    android["dw-android<br/>el juego en teléfonos"]
  end
  subgraph game["El juego"]
    engine["dw-engine<br/>motor, reglas y juego"]
    classic["dw-ui-classic<br/>interfaz Clásica"]
    modern["dw-ui-modern<br/>interfaz Orion"]
    extractor["dw-extractor<br/>lee tu disco"]
  end
  subgraph around["Alrededor"]
    signal["dw-signal<br/>presenta a dos jugadores en línea"]
    mapper["dw-mapper<br/>editor de mapas"]
    languages["dw-languages<br/>textos en 27 idiomas"]
    docs["dw-engine-docs<br/>este sitio"]
  end
  orion["orion<br/>runtime de interfaces"]

  launcher -->|instala| engine
  launcher -->|lleva dentro| android
  android -->|compila| engine
  engine -->|incluye| classic
  engine -->|incluye| extractor
  engine -->|lleva dentro| modern
  modern -->|la dibuja| orion
  engine -->|se conecta a| signal
  mapper -->|abre sus mapas| engine
  engine -. "textos" .-> languages
  docs -. "lee las listas de su API" .-> engine
```

## Qué tiene cada uno

| Repositorio | Qué hace | Lenguaje |
|---|---|---|
| [dw-engine](https://github.com/Indie-Modding-Games/dw-engine) | El motor, las reglas del juego, el propio juego y el simulador | C++, Slang, YAML |
| [dw-extractor](https://github.com/Indie-Modding-Games/dw-extractor) | `dwx`: lee el disco del jugador y revisa y empaqueta el contenido de los mods | C++ |
| [dw-ui-classic](https://github.com/Indie-Modding-Games/dw-ui-classic) | La interfaz Clásica y sus cuatro skins, y las pruebas de todas las pantallas | Lua, RML, C++ |
| [dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern) | La interfaz Orion y sus skins | TypeScript, C++ |
| [orion](https://github.com/adoriona/orion) | El runtime que dibuja las pantallas de Orion. No sabe nada del juego | Rust |
| [dw-launcher](https://github.com/Indie-Modding-Games/dw-launcher) | Instala, actualiza e inicia el juego; también el gateway de las descargas | Rust, JavaScript |
| [dw-android](https://github.com/Indie-Modding-Games/dw-android) | Compila el juego para teléfonos | Shell, Java, CMake |
| [dw-signal](https://github.com/Indie-Modding-Games/dw-signal) | El servidor que presenta a dos jugadores. Después la partida va directa entre ellos | TypeScript |
| [dw-mapper](https://github.com/Indie-Modding-Games/dw-mapper) | El editor de mapas | Rust |
| [dw-languages](https://github.com/Indie-Modding-Games/dw-languages) | Todos los textos, en 27 idiomas | YAML |
| [dw-engine-docs](https://github.com/Indie-Modding-Games/dw-engine-docs) | Esta documentación | Markdown |
| [dw-studio](https://github.com/Indie-Modding-Games/dw-studio) | Un banco de trabajo antiguo, archivado | — |

El diseño del juego y el arte fuente van aparte del código, en los repositorios propios del equipo.

## Cómo están unidos

Hay tres formas, y cada una cambia en su momento:

- **Código fijado.** El repositorio guarda el commit exacto del otro (un submódulo de Git). Nada cambia hasta que alguien
  mueve ese punto en un pull request. dw-engine fija `packages/ui_classic` y `packages/extractor`; el launcher, el mapper,
  el servidor de señalización y la compilación de teléfonos fijan dw-engine en `engine/`.
- **Archivo publicado.** El repositorio descarga algo que el otro publicó y comprueba su huella: la interfaz Orion
  (`packages/tooling/package/ui_modern.sha256`), la versión del launcher (`packages/tooling/package/launcher-version`) y
  el juego para teléfonos.
- **Contrato compartido.** Dos repositorios se ponen de acuerdo en un formato o una interfaz. Este es el que se rompe sin
  avisar.

## Los contratos

Si cambias uno de estos archivos, mira quién lo lee antes de terminar.

| Contrato | Dónde está | Quién lo lee |
|---|---|---|
| Interfaz en C para los backends de la UI | dw-engine, `packages/ui_backend/include/dwe_ui_host.h` | dw-ui-classic, dw-ui-modern |
| Lo que el juego les cuenta a las pantallas y lo que recibe de ellas | dw-engine, `packages/content/packs/ui/contract.yaml` | dw-ui-classic, dw-ui-modern |
| Lista de archivos de una versión | dw-engine, `packages/tooling/package/release_manifest.py` | dw-launcher y su gateway |
| Protocolo en línea | dw-engine, `packages/protocol/netplay.yaml` | dw-signal, cuyo código se genera de ahí |
| API de Lua y API de interfaz | dw-engine, `packages/content/schemas/lua_api` y `ui_api` | Los mods y las tablas de este sitio |
| Formatos de los paquetes | dw-engine, `packages/content/schemas` | dw-extractor, dw-mapper y los mods |

## Si cambias…

| Si cambias… | También tienes que |
|---|---|
| Una pantalla de la interfaz Clásica | Integrarla en dw-ui-classic y luego mover su punto en dw-engine |
| Una pantalla de Orion | Integrarla en dw-ui-modern, que publica sus archivos; luego mover las huellas en dw-engine |
| Cómo se lee el disco | Integrarlo en dw-extractor y luego mover su punto en dw-engine |
| El contrato de la interfaz | Añadir, nunca quitar, y llevar las dos interfaces a la vez |
| El juego, cuando también tiene que llegar a los teléfonos | Mover el punto en dw-android y publicar un launcher: en los teléfonos el juego va dentro de él |
| Un texto | Ponerlo en todos los idiomas, primero en inglés |

Un cambio que cruza repositorios va en un pull request para cada uno, enlazados entre sí, empezando por aquel del que
dependen los demás.
