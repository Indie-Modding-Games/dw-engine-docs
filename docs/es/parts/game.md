# Juego

Las reglas y lo que vive el jugador: criar al compañero, los combates, la isla, su historia, los objetos, las cartas y el juego en línea. El juego se puede jugar de dos maneras, **Clásico Mejorado** y **Modo Folder**; la página que habla de una sola lo dice encima del título.

**Código:** [`packages/game`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/game) (una librería por sistema), `packages/session` y `apps/game`.

## Una fuente de verdad

| Pregunta | La página que la responde |
|---|---|
| Qué cambia entre Clásico y Folder | [Variantes del juego](../architecture/game-variants.md) |
| Cómo funciona un combate | [Módulo de combate](../modules/game/battle.md) |
| Qué hace distinto el combate Folder | [Sistemas de combate: Clásico y Folder](../architecture/folder-battle.md) dice qué está programado; el [diseño](../architecture/combat-design.md), qué se quiere |
| Cuánto cuesta una técnica en Folder | [Costo de MP](../architecture/costo-mp.md) |
| Cómo era el combate del original | [Ficha: combate](../reference/battle.md) |
| Cuidados, vida y entrenamiento | [Módulo del compañero](../modules/game/partner.md) |
| Cómo evoluciona un compañero | [Cómo funcionan las evoluciones](../guides/evolutions.md) |
| Mapas, movimiento y eventos | [Módulo del mundo](../modules/game/field.md) e [Intérprete de la historia](../architecture/story-interpreter.md) |
| El juego de cartas | [Módulo del duelo de cartas](../modules/game/card_duel.md) |
| Jugar con otros | [Cooperativo en línea](../architecture/multiplayer.md) y [Módulo de versus](../modules/game/versus.md) |
| Dónde vive un número de las reglas | [Rulesets](../architecture/rulesets.md) |

Cuando dos páginas no coinciden, manda la de esta tabla y se corrige la otra.

**Decisiones detrás:** [Reglas propias con rulesets](../adr/0010-own-rules-with-rulesets.md), [un primer ruleset fiel al original](../adr/0022-first-ruleset-faithful-to-the-original.md), [las variantes como modos](../adr/0026-game-variants-as-modes.md), [en cooperativo decide el anfitrión](../adr/0024-co-op-with-authoritative-host.md) y [exploración libre](../adr/0028-co-op-free-roam.md).
