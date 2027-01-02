# Las partidas y el estado de la historia

Una partida guardada es un archivo de texto con una aventura: tu compañero, tu bolsa, la ciudad y hasta dónde llegó la
historia. Hay quince lugares para ellas, y el juego también guarda solo.

## Lo que nota el jugador

- El **Autoguardado** está activado. Guarda al cambiar de mapa, después de pelear, cuando tu compañero duerme, al empezar
  un día y en algunos momentos más como esos. Escribe en tu propia aventura y nunca en otra.
- Una partida de una versión vieja se abre en la nueva. Una de una versión más nueva no se abre en una vieja, y el juego
  lo dice.
- Si se va la luz mientras guarda, la partida de antes sigue bien.
- Quitar un mod no rompe la partida. Si lo vuelves a poner, lo que tenía guardado sigue ahí.

## Las reglas que no se mueven

- **Una partida siempre se abre.** Cuando cambia el formato, el mismo cambio trae el paso que convierte una partida vieja
  en una nueva. Ninguna versión se queda atrás.
- **No se tira nada.** Una parte que el juego no conoce, de un mod que falta, se conserva y se vuelve a escribir igual.
- **O se lee entera o no se lee.** Todo se pone al día antes de usar nada, así que no hay partidas cargadas a medias.
- **Un archivo nunca queda a medio escribir.** El nuevo se escribe al lado y luego ocupa el lugar del viejo, que queda
  como copia `.bak`.
- **Una partida conserva su forma de jugar.** Una aventura de Clásico Mejorado no se convierte en una de Modo Folder.
- **Cada parte guarda lo suyo.** El guardado no sabe qué es un compañero; la parte del compañero, sí.

## El estado de la historia

El original recuerda la historia con 800 interruptores (un cofre abierto, un amigo que llegó a la ciudad) y 256 números.
Nosotros también, con los mismos números y en el mismo orden. Gracias a eso funcionan los guiones del propio original,
traducidos a Lua, y cualquiera puede comparar nuestro juego con él.

Se guardan todos los interruptores. De los números, solo los 35 primeros, como en el original: el resto son apuntes que
una escena toma mientras dura. Las expansiones añaden los suyos detrás de los del original, y esos se guardan todos.

## Cómo está hecho

```mermaid
flowchart TB
  parts["cada parte del juego:<br/>compañero, bolsa, historia…"] --> sections["una sección cada una,<br/>con su propia versión"]
  sections --> file["slot_01.yaml"]
  file --> steps["los pasos de<br/>viejo a nuevo"] --> parts
```

| Parte | Dónde |
|---|---|
| El archivo, sus ranuras y los pasos de viejo a nuevo | `packages/game/save/src` |
| Cuándo guarda solo | `SaveAutosave.hpp`, ahí mismo; qué cuenta está en `rules/original/save.yaml` |
| Lo que escribe cada parte | las clases que cumplen `SectionSerializer` |
| Los interruptores y números de la historia | `packages/game/story/src/StoryState.hpp` |

## Por qué es así

- El original solo guardaba cuando se lo pedías. El autoguardado es un añadido, hecho para que no se pierda ningún
  avance; cada uno de sus momentos se puede apagar en las reglas.
- Nadie debe perder lo que tiene cuando el juego cambia: las partidas de antes de que hubiera dos formas de jugar se abren
  como Modo Folder, la que trae todo lo que ya tenían ([ADR 0026](../adr/0026-game-variants-as-modes.md)).

## Dónde cambiarlo

Para guardar algo nuevo, añádelo a la sección de la parte a la que pertenece. Si eso cambia lo que ya se escribía, sube la
versión de la sección y añade su paso. Nunca cambies un paso que los jugadores ya tienen.

Compruébalo con `packages/game/save/tests`. Después abre una partida de antes de tu cambio: esa es la prueba que importa.

**Las páginas largas:** [el formato, sección por sección](../architecture/save.md), [qué se guarda y
cuándo](../architecture/save-and-load.md) y [cómo corre la historia](../architecture/story-interpreter.md).
