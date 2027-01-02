# 0035. Mapas renovados dibujados por nosotros, con los originales como opción

- **Estado:** Aceptada
- **Fecha:** 2026-12-26

## Contexto

Los mapas del disco son imágenes pequeñas hechas para un televisor. El motor las agranda lo mejor que puede
([ADR 0025](0025-high-definition-in-the-engine.md)), pero no puede añadir un detalle que no está, y una sola imagen plana
no se puede mover. Además, lo que sale del disco no se puede distribuir, así que tampoco una copia mejorada de ello.

## Decisión

**Los mapas de la isla se dibujan de nuevo, por nosotros, y son lo que ve el jugador si no cambia nada.** Los originales
están a una opción de distancia y salen del disco del propio jugador.

- Son imágenes nuevas, no retocadas, así que se pueden distribuir. Conservan las salidas, los objetos y los caminos que
  pide la historia, y los lugares que todos recuerdan.
- Se dibujan en 2K real y vienen **en capas**: el suelo, lo que se mueve, lo que tapa al personaje, las luces y el fondo
  lejano ([capas de un mapa](../formats/map-layers.md)). Por eso pueden moverse las hojas, el agua y las nubes, y por eso la
  luz sigue al reloj.
- Vienen en paquetes que el launcher instala solo, aparte del juego.
- El motor gana un formato y no un caso especial: cualquier mod puede traer un mapa en capas.

## Consecuencias

- Un mapa da más trabajo: hay que dibujarlo, separarlo, caminarlo de punta a punta y verlo moverse.
- Pesan más, en la descarga y en la memoria. Se acepta: no se baja la calidad de la imagen por eso.
- Las dos versiones de un mapa tienen que funcionar: una salida o un disparador se comprueba en ambas.

## Alternativas descartadas

- **Agrandar las imágenes originales con un modelo:** el resultado es una obra derivada, que la
  [política legal](../legal/assets.md) no nos deja distribuir.
- **Reemplazar los mapas originales sin opción:** hay jugadores que quieren verlos como eran.
