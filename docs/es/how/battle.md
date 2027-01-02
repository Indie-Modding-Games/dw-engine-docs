# Los dos sistemas de combate

El juego tiene dos formas de pelear. **Clásico** es la del original: el compañero elige qué hacer según el estilo que le
pides, y lo bien que obedece depende de cómo lo criaste. En **Folder** las órdenes las das tú: eliges la técnica y el
objetivo, y el compañero la cumple a su manera, desde el lugar que le marca su postura.

## Lo que nota el jugador

| | Clásico | Folder |
|---|---|---|
| Quién elige la técnica | El compañero, según el comando | Tú |
| Quién elige el objetivo | El compañero; puedes pedirle que cambie | Tú |
| Sin órdenes | Sigue peleando solo | Se mueve según su postura y nunca ataca |
| Qué más decides | El estilo de comando | Una postura: Agresiva, Mantener, Alejarse o Protegerse |
| Defensa | El bloqueo del original | Cobertura, y una barra de defensa que se puede romper |

Clásico Mejorado siempre juega con Clásico. El Modo Folder empieza con Folder y deja cambiar con la opción **Sistema de
batalla**; el cambio empieza en el siguiente combate.

## Las reglas que no se mueven

- **Una partida conserva su combate.** El sistema queda escrito en el guardado. Una partida de antes de que hubiera dos
  es Clásica.
- **En Folder el compañero nunca cambia tu orden.** No elige otra técnica ni otro objetivo. Si algo la interrumpe, lo
  intenta otra vez; no se pierde.
- **Pueden esperar dos órdenes.** Una tercera reemplaza a la última que espera, nunca a la que se está cumpliendo.
- **Los enemigos piensan igual en los dos.** Folder les cambia el daño y la defensa, no la forma de decidir.
- **Algunas peleas son siempre Clásicas:** las de versus, los duelos amistosos y las que el compañero pelea solo.
- **En cooperativo manda la partida del anfitrión:** todos juegan con su sistema.
- **El mismo combate con las mismas tiradas da el mismo resultado.** Avanza en pasos fijos, 20 por segundo, y no depende
  de nada de fuera.

## Cómo está hecho

```mermaid
flowchart TB
  core["core: el reloj del combate,<br/>los luchadores, los golpes"] --> classic["classic"]
  core --> folder["folder"]
  save["el modo de la partida"] --> choose["makeBattleSystem"]
  choose --> classic
  choose --> folder
```

Todo está en [`packages/game/battle`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/game/battle).
`core` tiene lo que necesita cualquier pelea. `classic` y `folder` tienen lo que es distinto, y ninguno incluye al otro.
`makeBattleSystem` es el único lugar que decide cuál se crea; nadie más lo pregunta.

Los números son datos: `rules/original/battle.yaml`, en el paquete del juego. Los de Folder están en el grupo `folder:` y
todavía se están ajustando.

## Por qué es así

- Quien quiere el combate del original tiene que encontrarlo intacto, y el nuevo necesita espacio para cambiar. Por eso
  son dos sistemas y no uno lleno de excepciones ([ADR 0026](../adr/0026-game-variants-as-modes.md)).
- Folder existe para que lo que decides en una pelea importe: tú mandas, y el compañero sigue siendo una criatura con
  cuerpo, que tarda en prepararse y a la que se puede interrumpir ([el diseño](../architecture/combat-design.md)).
- Los números son datos para que un mod, o nosotros, los cambie sin tocar el código
  ([ADR 0010](../adr/0010-own-rules-with-rulesets.md)).

## Dónde cambiarlo

| Para cambiar | Ve a |
|---|---|
| Un número de Folder | `folder:` en `rules/original/battle.yaml` |
| Cómo se cumple una orden | `packages/game/battle/src/folder` |
| Lo que hace el original | `packages/game/battle/src/classic` |

Compruébalo con las pruebas de `packages/game/battle/tests`. `folder/balance_probe_tests.cpp` no es una prueba sino una
medida: se lanza a propósito, juega las mismas peleas con varios números y escribe cómo terminan. Para probarlo a mano,
inicia el juego con `--battle classic` o `--battle folder`.

**Las páginas largas:** [cómo está hecho Folder](../architecture/folder-battle.md), [todas las reglas del
combate](../modules/game/battle.md) y [cuánto cuesta una técnica](../architecture/costo-mp.md).
