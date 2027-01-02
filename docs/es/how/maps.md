# Los mapas

Cada lugar de la isla es una **imagen** sobre la que caminan personajes en 3D, como en el original. Lo que cambió es la
imagen: los mapas se dibujaron de nuevo, y ahora el agua corre, las hojas se mueven y la luz sigue la hora. Las imágenes
originales siguen ahí, a una opción de distancia.

## Lo que nota el jugador

- **Opciones → Juego → Mapas de la isla** elige entre los mapas renovados (Retail) y los originales (Clásico). El cambio
  se ve al entrar en el siguiente lugar. Lo normal es Retail; una partida nueva de Clásico Mejorado empieza con Clásico.
- En los renovados, el día se vuelve tarde poco a poco, las lámparas se encienden una a una y la luna crece y mengua. En
  los originales los colores cambian a horas fijas, como siempre.
- La historia es la misma en los dos: las mismas entradas y salidas, la misma gente. A algunos
  [lugares nuevos](../player/new-places.md) solo se llega con los mapas renovados.

## Las reglas que no se mueven

- **Un mapa son dos cosas separadas: el lugar y la imagen.** El lugar dice por dónde se camina, dónde están las salidas
  y quién está ahí. Sale del disco del propio jugador.
- **Un mapa renovado cambia solo la imagen.** Un paquete que intente cambiar así un camino, una salida o un personaje de
  la historia se rechaza.
- **La luz es solo para los ojos.** Las tiendas abren, los compañeros duermen y las criaturas aparecen a las mismas
  horas, muestre lo que muestre la imagen.
- **Un mapa se renueva entero o no se renueva.** Si sus capas no se pueden leer, el juego muestra una versión más
  sencilla y sigue.
- **Nada pisa los originales.** Quedan como salieron del disco.

## Cómo cobra vida una imagen

Un mapa renovado no es una imagen sino varias, una encima de otra:

```mermaid
flowchart TB
  far["muy lejos: cielo, nubes"] --> ground["el suelo, y su luz a cada hora"]
  ground --> who["los personajes"]
  who --> cover["lo que los tapa: árboles, techos"]
  cover --> front["muy cerca: niebla, hojas"]
```

Entre ellas van las piezas que se mueven, el agua y las lámparas. Un archivo, `layers.yaml`, dice dónde va cada una y cómo
se mueve. Cualquier mod puede traer un mapa hecho así: es un formato, no un caso especial para los nuestros.

Con **Mapas con vida** activado, la luz se calcula con el reloj del juego. También cae sobre los personajes, para que
nadie brille en la oscuridad.

| Parte | Dónde |
|---|---|
| El lugar: caminos, salidas, gente | `packages/game/field` |
| Leer las capas | `packages/engine/assets/src/MapLayerImages.hpp` |
| Dibujarlas | `packages/engine/render/src/map` |
| La luz de la hora y la luna | `packages/engine/render/src/MapDayLight.hpp` |
| Entrar en un mapa con la imagen elegida | `packages/field_scene/src/map` |

## Por qué es así

- Las imágenes originales se hicieron para un televisor pequeño. Se pueden ampliar, pero no se les puede dar un detalle
  que no tienen, y una imagen plana no se puede mover.
- Una copia mejorada de algo del disco no se puede repartir. Un dibujo nuevo, sí. Por eso se dibujaron de nuevo y no se
  retocaron.
- Hay quien quiere la isla como la recuerda, así que el original es una opción y los dos tienen que funcionar
  ([ADR 0035](../adr/0035-renewed-maps-with-the-original-as-option.md)).
- La cámara de cada mapa nunca gira, porque la imagen se hizo desde ese único punto
  ([ADR 0020](../adr/0020-map-camera-and-depth-layers.md)).

## Dónde cambiarlo

Para dibujar un mapa propio, empieza por [mapas nuevos](../modding/new-maps.md). Para darle otro aspecto a uno que ya
existe, mira [los paquetes](../modding/packs.md). `dwx validate` lee el paquete y dice qué no encaja. Después recórrelo en
el juego de punta a punta, de día y de noche, y con las dos imágenes si las tiene.

El código lo comprueban `packages/engine/assets/tests/MapLayersTests.cpp` y, para la luz y cada cosa que se mueve, las
pruebas `MapLayered…` y `MapDayLight` de `packages/engine/render/tests`.

**Las páginas largas:** [las capas, clave por clave](../formats/map-layers.md),
[Clásico o Retail](../architecture/game-variants.md#clásico-o-retail) y [el módulo del mundo](../modules/game/field.md).
