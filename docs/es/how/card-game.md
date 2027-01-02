# El juego de cartas

Dentro de la aventura hay un juego de cartas entero: armas un mazo de treinta cartas y te enfrentas a la computadora en
una mesa. También se puede jugar solo, sin empezar una aventura.

## Lo que nota el jugador

- Necesita tu propio disco del juego de cartas. El launcher lo lee, igual que el de la aventura
  ([dónde está cada cosa](../player/whats-new.md#juego-de-cartas-y-sobres)).
- Por separado, se abre desde el launcher con todas las cartas disponibles. Dentro de la aventura las ganas y las compras
  poco a poco.
- Una lección te enseña a jugar, y hay tres niveles de rival.
- Las tiendas venden sobres por los bits que ganas en el juego. Nunca por dinero de verdad.

## Las reglas que no se mueven

- **El juego no trae ninguna carta.** Sin el disco, las pantallas dicen qué falta y todo lo demás funciona igual.
- **Las probabilidades están en pantalla** antes de pagar, sacadas de los mismos números que abren el sobre.
- **La suerte tiene un límite.** Las mejores cartas salen, como muy tarde, tras un número de sobres que se conoce, y la
  cuenta se guarda.
- **La computadora no puede saltarse las reglas.** Hace las mismas jugadas que tú; si una no vale, se rechaza. Eso sí, mira
  tu mano para pensar, como en el original.
- **El mismo duelo con las mismas jugadas termina igual.** Toda su suerte sale de un número que se sortea al empezar.
- **Nadie se lleva tu última copia.** Las tiendas y los coleccionistas solo aceptan las que te sobran.
- **Al pagar un sobre, sus cartas ya son tuyas.** Saltarte el momento de darles la vuelta no te quita nada.

## Cómo está hecho

```mermaid
flowchart TB
  disc["tu disco de cartas"] -->|"lo lee dwx"| pack["el paquete de cartas"]
  pack --> duel["card_duel: turnos,<br/>combate, computadora"]
  pack --> market["card_market: sobres,<br/>probabilidades, sobrantes"]
  duel --> session["la sesión: tus cartas,<br/>mazos y sobres, guardados"]
  market --> session
  session --> screens["mesa, constructor de mazos, tienda"]
```

[`packages/game/card_duel`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/game/card_duel) sabe jugar
y nada más. Le das una jugada y responde con todo lo que pasó, en orden; la mesa lo muestra a su ritmo.
[`packages/game/card_market`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/game/card_market) sabe qué
hay en un sobre y cuánto vale una carta que sobra.

Las cartas salen del disco. Lo que decidimos nosotros está en archivos nuestros: precios, probabilidades, tiendas, niveles
y premios.

## Con sobres y sin ellos

Los sobres son una opción, **Sobres de cartas**. Apagada, las tiendas venden las cartas del original como antes, y lo que ya
ganaste se queda en tu partida. Clásico Mejorado siempre la tiene apagada.

En cooperativo cada jugador tiene sus cartas, sus mazos y sus estantes, y se los lleva a casa.

## Por qué es así

- Las cartas son de sus dueños, así que cada jugador las trae de su disco y el proyecto reparte solo su propio trabajo
  ([ADR 0011](../adr/0011-asset-legal-policy.md)).
- Dos de los personajes que piden cartas esperan unos días antes de aceptar más, porque lo que dan vale más que las cartas:
  sin esa espera sería dinero sin fin ([los coleccionistas](../modules/game/card_market.md#los-coleccionistas)).
- Los fallos del duelo original se repararon, no se copiaron
  ([ADR 0034](../adr/0034-original-as-minimum-reference.md)).

## Lo que falta

Dos partes del duelo original todavía no están: el compañero que cambia a una armadura al ponerlo en la mesa, y los premios
por una buena mano y por experiencia. La [página del módulo](../modules/game/card_duel.md#pendiente) tiene la lista.

## Dónde cambiarlo

| Para cambiar | Ve a |
|---|---|
| Qué puede llevar un mazo | `rules/original/card_deck.yaml` |
| Los rivales y lo que paga ganar | `rules/original/card_duel.yaml` |
| Sobres, probabilidades, tiendas y precios | `rules/original/card_market.yaml` |
| Cómo piensa la computadora | `packages/game/card_duel/src/ai` |

Compruébalo con las pruebas de la carpeta `tests` de cada módulo. Para probarlo a mano, inicia el juego con `--mode cards`.

**Las páginas largas:** [todas las reglas del duelo](../modules/game/card_duel.md), [sobres y
tiendas](../modules/game/card_market.md) y [los archivos que salen del disco](../formats/card-duel.md).
