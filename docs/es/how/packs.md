# Los paquetes, y cómo llegan los archivos al jugador

Todo lo que el juego muestra o toca sale de **paquetes**: carpetas, o archivos `.pak` sueltos, con imágenes, sonidos,
textos y reglas. Se apilan, y gana el de arriba. Así conviven el original, nuestras mejoras y los mods de un jugador sin
que ninguno rompa a otro.

## Lo que nota el jugador

- La primera vez, el launcher te pide tu propio disco y lo lee en tu computadora. Después el disco ya no hace falta.
- El juego se actualiza solo. Si una versión sale mal, el launcher puede volver a la anterior.
- Los lugares nuevos, las especies y los mapas dibujados de nuevo vienen como añadidos. El launcher los trae, y se pueden
  apagar o quitar.
- Puedes añadir mods hechos por otros. Empiezan apagados, y lo que traen gana sobre lo nuestro.
- Si un mod está roto, el juego se abre sin él y dice cuál fue.

## Las reglas que no se mueven

- **No se reparte nada del original.** Ni en el juego, ni en los repositorios, ni en un añadido. Sale del disco de cada
  jugador.
- **El juego nunca abre el disco.** Solo `dwx`, el extractor, conoce los formatos del original.
- **Nada se reemplaza, solo se tapa.** Quita un paquete y vuelve a verse lo que había debajo.
- **Cada cosa conserva su nombre.** Una imagen o una regla se llama igual en todos los paquetes; así uno tapa a otro.
- **Lo opcional nunca detiene el juego.** Si falta o está roto, el juego sigue sin eso y la partida sigue bien.
- **Todo se comprueba antes de usarse.** El launcher compara cada descarga con lo que se publicó, y la tira si no
  coincide.

## La pila

```mermaid
flowchart BT
  base["base: tu disco, ya leído"] --> remaster["remaster: los paquetes del juego"]
  remaster --> mods["mods: expansiones"]
  mods --> user["user: lo que cambias tú"]
```

Dentro de una capa gana el paquete con más prioridad, y un paquete siempre va encima de los que necesita.

## De nuestro lado al tuyo

1. Un cambio se une a dw-engine. Si cambia el juego, es una versión nueva, para todos.
2. Los paquetes se construyen una sola vez, antes de que termine la unión, y se publican con la lista de lo que traen.
3. El launcher ve la versión nueva, la descarga, la comprueba y la desempaqueta al lado de la que tienes.
4. Después las cambia en un solo paso, y guarda la vieja por si quieres volver.

Los teléfonos son distintos: el juego viene dentro del launcher, así que llega con cada launcher nuevo.

## Cómo está hecho

| Parte | Dónde |
|---|---|
| Apilar los paquetes y encontrar un archivo | `packages/engine/assets`, en dw-engine |
| Los paquetes del propio juego | `packages/content/packs`, en dw-engine |
| Leer el disco y empaquetar | `dwx`, en [dw-extractor](https://github.com/Indie-Modding-Games/dw-extractor) |
| Descargar, comprobar y volver atrás | [dw-launcher](https://github.com/Indie-Modding-Games/dw-launcher) |

## Por qué es así

- El original es de sus dueños. Cada jugador trae su copia, y el proyecto reparte solo lo que hizo
  ([ADR 0011](../adr/0011-asset-legal-policy.md)).
- El disco se lee una vez y no cada vez, para que el juego solo tenga que conocer formatos modernos y un mod pueda cambiar
  cualquiera ([ADR 0005](../adr/0005-asset-pipeline.md)).
- Hay un solo canal porque dos eran dos versiones que cuidar, y un arreglo que ya estaba listo tenía que esperar
  ([ADR 0032](../adr/0032-one-release-channel.md)).

## Dónde cambiarlo

Para hacer un paquete, lee [paquetes e ids](../modding/packs.md), y [expansiones](../modding/expansions.md) para
compartirlo. Compruébalo con `dwx validate`, que dice qué falta o qué no encaja. Si el juego lo deja fuera, el motivo está
en el registro.

**Las páginas largas:** [la pila en detalle](../architecture/vfs.md), [del disco al
juego](../architecture/assets-pipeline.md), [publicar una versión](../modules/apps/launcher.md#publicar-una-versión) y
[lo que es opcional](../architecture/optional-content.md).
