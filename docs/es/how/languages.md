# Los idiomas

El juego se puede jugar en 27 idiomas, y cambia todo: los menús, la historia, los carteles y los nombres de las cosas.
Eliges el tuyo al empezar y puedes cambiarlo cuando quieras, sin cerrar el juego.

## Lo que nota el jugador

- La primera vez, el juego empieza en el idioma de tu computadora, si lo tiene, y te pregunta.
- Después está en **Opciones → Interfaz → Idioma**. El cambio es inmediato.
- Los carteles pintados en los mapas también se leen en tu idioma. Una opción los deja como estaban.
- Las criaturas conservan su nombre en inglés, menos en japonés y coreano, que los escriben a su manera.
- Si falta un texto, sale en inglés. Nunca queda en blanco.

## Las reglas que no se mueven

- **Ningún texto se escribe en el código.** Cada pantalla pide una clave, y el idioma dice qué va ahí.
- **Un texto nuevo entra con todos sus idiomas.** Si falta en uno solo, la comprobación se detiene.
- **Los valores entre llaves se quedan.** `{name}` o `{count}` tienen que ser los mismos en todos los idiomas, en el orden
  que cada uno necesite.
- **No hay palabras pintadas en las imágenes.** Un cartel es una tabla vacía con su texto encima.
- **Los textos del original no se regalan.** El inglés sale del disco de cada jugador; las traducciones son nuestras.
- **Un mod puede cambiar una sola palabra.** Trae solo los textos que cambia, y los demás se quedan.

## Cómo está hecho

```mermaid
flowchart TB
  disc["tu disco:<br/>la historia en inglés"] --> catalog["el catálogo<br/>de un idioma"]
  ours["nuestros textos:<br/>menús, opciones, cartas"] --> catalog
  translation["el paquete de traducción:<br/>historia, nombres, carteles"] --> catalog
  mods["mods"] --> catalog
  catalog --> screens["pantallas, diálogos, carteles"]
```

Cada texto es una línea de un archivo: una clave y lo que dice. El catálogo, en
[`packages/engine/localization`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/engine/localization),
junta los del idioma elegido y tiene el inglés detrás para lo que falte. También sabe cómo cuenta cada idioma: algunos
tienen una sola forma de «día», otros dos, y otros hasta seis.

Las letras cubren el alfabeto latino, el griego y el cirílico, y también el chino, el japonés y el coreano.

## Dónde viven los textos

Todos están en [dw-languages](https://github.com/Indie-Modding-Games/dw-languages), un repositorio solo para textos. La
mudanza sigue en marcha: dw-engine lleva su propia copia, así que una corrección llega al juego cuando se copia allí.

El launcher es otro programa y tiene sus propios textos, en 29 idiomas.

## Por qué es así

- Los textos tienen su repositorio para que corregir una palabra pida solo un editor de texto, y no un motor con sus
  comprobaciones ([ADR 0033](../adr/0033-texts-in-their-own-repository.md)).
- Si falta un idioma, la comprobación se detiene, en vez de mostrar el inglés sin decir nada, porque así nadie notaría que
  falta ([la misma decisión](../adr/0033-texts-in-their-own-repository.md)).
- El inglés del disco nunca se publica porque es de sus dueños ([ADR 0011](../adr/0011-asset-legal-policy.md)).

## Dónde cambiarlo

| Para cambiar | Ve a |
|---|---|
| Una palabra de un menú | `packs/game_texts/localization/<idioma>` en dw-languages |
| La historia, un nombre o un cartel | `packs/<idioma>-translation` en dw-languages |
| Un texto para una pantalla nueva | Los mismos archivos, en todos los idiomas y primero en inglés |
| Cómo cuenta un idioma | `LocalizationPlurals.cpp`, en `packages/engine/localization` |

Compruébalo con `python3 checks/texts.py` en dw-languages: tarda segundos y dice qué texto falta y dónde. Para verlo en el
juego, inícialo con `--lang` y el idioma, como `--lang fr`.

**Las páginas largas:** [cómo funcionan los textos](../architecture/localization.md), [cómo
traducir](../guides/translate.md) y [los carteles](../modules/engine/signs.md).
