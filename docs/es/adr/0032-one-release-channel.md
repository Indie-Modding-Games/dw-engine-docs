# 0032. Un solo canal: lo que se integra le llega a todos

- **Estado:** Aceptada
- **Fecha:** 2026-12-26

## Contexto

Había dos canales, uno para probar y otro para todos, de cuando el juego no se podía jugar completo. Ahora sí se puede, y
la etapa de pruebas terminó: dos canales eran dos versiones que cuidar y que explicar, y un arreglo que ya estaba listo
tenía que esperar a que lo pasaran de uno al otro.

## Decisión

**Hay un solo canal. Cada integración a `main` de dw-engine que cambia el juego publica una versión, y todos los jugadores
la reciben.** Las comprobaciones que antes se hacían entre un canal y otro se hacen antes de integrar.

- Lo que no está terminado solo se puede integrar si queda **bloqueado**: el jugador no puede llegar a ello.
- Una versión mala se retira a mano y el arreglo sale por el mismo camino, como la versión siguiente.
- La documentación y la versión del propio launcher siguen su camino
  ([publicar](../modules/apps/launcher.md#publicar-una-versión)).

## Consecuencias

- Un arreglo le llega a quien reportó el fallo en cuanto se integra.
- `main` tiene que estar bien siempre: un pull request es una versión, así que entra terminado y probado.
- Un pull request agrupa varios cambios: una versión por cada arreglo pequeño cansaría a los jugadores.
- En los teléfonos el juego va dentro del launcher, así que lo reciben con el siguiente launcher y no con cada
  integración.

## Alternativas descartadas

- **Mantener el canal de pruebas:** el juego ya no es una prueba, y el trabajo terminado espera dos veces.
