# El cooperativo

Hasta **cuatro jugadores** comparten una isla en línea, cada uno con su compañero. Uno de ellos, el anfitrión, abre su
partida a los demás; el resto entra con un código o desde la lista de salas públicas, y vuelve a casa con lo que ganó su
compañero.

## Lo que nota el jugador

- Pueden recorrer la isla juntos o cada uno en su mapa. Eso es la **exploración libre**, lo normal; el anfitrión puede
  elegir **Juntos**, y entonces el grupo va adonde va él.
- Cuando empieza una pelea, entran los compañeros libres de ese mapa. Cada jugador da órdenes solo al suyo. Se pierde
  solo cuando no queda ningún compañero en pie.
- Los enemigos se hacen más fuertes con cada compañero que pelea, para que ayudarse no lo vuelva todo fácil.
- Abrir un menú te detiene solo a ti. El mundo sigue.

## Las reglas que no se mueven

- **Hay un solo mundo y un solo reloj: los del anfitrión.** La historia, los cofres, lo que hay en el suelo, las
  puertas, el clima y la hora se deciden en su juego.
- **Tu compañero es tuyo.** Lo que aprende y crece, tu bolsa, tu dinero y tus cartas vuelven a tu propia partida. La
  historia, el mapa y la hora del anfitrión, nunca.
- **La partida del anfitrión es una partida normal.** Al día siguiente la puede jugar solo.
- **Un jugador solo juega el juego normal.** La fuerza extra de los enemigos empieza con el segundo compañero.
- **Las reglas del mundo son las del anfitrión** (qué combate, qué dificultad, si cuenta el clima). Cómo se ve lo elige
  cada uno.
- **La mazmorra final y el final esperan al anfitrión.**
- **Todos necesitan la misma versión del juego**, aunque el último número puede ser distinto. Tener instaladas especies
  distintas no importa.

## Cuánto crecen los enemigos

Con la **Dificultad cooperativa** en Estándar, sobre el 100 % de un compañero solo:

| Compañeros en la pelea | 2 | 3 | 4 |
|---|---|---|---|
| Vida del enemigo | 180 % | 250 % | 320 % |
| Ataque del enemigo | 100 % | 105 % | 110 % |

Los jefes de la historia tienen un poco más. **Difícil** le suma y **Desactivada** deja los números del original.

## Cómo está hecho

```mermaid
flowchart TB
  signal["dw-signal:<br/>los presenta"] -.-> host
  signal -.-> guest
  guest["el juego de un invitado:<br/>su jugador, su compañero"] <-->|"conexión directa"| host["el juego del anfitrión:<br/>el mundo"]
```

Los juegos hablan directamente entre sí por WebRTC. El servidor,
[dw-signal](https://github.com/Indie-Modding-Games/dw-signal), solo los presenta. Un invitado mueve a su jugador al
instante, sin esperar respuesta, y el anfitrión lo comprueba.

En exploración libre, cada mapa lo llevan los juegos que están en él. Donde está el anfitrión, él lleva a los personajes
y los combates. Si está en otra parte y varios invitados comparten un mapa, uno de ellos lo lleva de la misma manera.

| Parte | Dónde |
|---|---|
| Las reglas del cooperativo | `packages/game/coop` |
| Lo que los juegos se dicen | `packages/protocol/netplay.yaml`; el código que lo lee se genera |
| Salas, mundo, combates, exploración libre, intercambios | `apps/game/src/coop` |
| La conexión | `packages/engine/net` |

## Por qué es así

- Decide un solo juego porque dos copias de este mundo, calculadas por separado, dejarían de coincidir poco a poco: el
  campo cuenta con decimales, y una diferencia pequeña crece. Además, así nadie tiene que pagar un servidor que haga
  correr el juego ([ADR 0024](../adr/0024-co-op-with-authoritative-host.md)).
- La exploración libre llegó después, porque los jugadores querían separarse y avanzar la misma historia desde varios
  lugares a la vez ([ADR 0028](../adr/0028-co-op-free-roam.md)).

## Dónde cambiarlo

Cuánto crecen los enemigos está en `coop_scaling`, en `rules/original/battle.yaml`. Un mensaje nuevo empieza en
`netplay.yaml` y sube la versión del protocolo. Comprueba las reglas con `packages/game/coop/tests`, y dos o más juegos
hablando entre sí con las pruebas de cooperativo de `apps/game/tests`, que no necesitan red.

**Las páginas largas:** [el diseño completo](../architecture/multiplayer.md),
[exploración libre](../architecture/coop-free-roam.md), [combates](../architecture/coop-combat.md),
[dificultad](../architecture/coop-difficulty.md) y [entrenamiento](../architecture/coop-training.md).
