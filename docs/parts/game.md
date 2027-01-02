# Game

The rules and what the player lives: raising the partner, battles, the island, its story, items, cards and online play. The game has two ways to play it, **Classic Enhanced** and **Folder Mode**; a page that talks about only one of them says so over its title.

**Code:** [`packages/game`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/game) (one library per system), `packages/session` and `apps/game`.

## One source of truth

| Question | The page that answers it |
|---|---|
| What changes between Classic and Folder | [Game variants](../architecture/game-variants.md) |
| How a battle works, in short | [The two battle systems](../how/battle.md) |
| Every rule of a battle | [Battle module](../modules/game/battle.md) |
| What the Folder battle does differently | [Battle systems: Classic and Folder](../architecture/folder-battle.md) says what is built; the [design](../architecture/combat-design.md), what is wanted |
| What a Folder technique costs | [MP cost](../architecture/costo-mp.md) |
| How the original's battle was | [Reference sheet: battle](../reference/battle.md) |
| Raising the partner and its evolution, in short | [The partner](../how/partner.md) |
| Every rule of care, life and training | [Partner module](../modules/game/partner.md) |
| How a partner evolves | [How evolutions work](../guides/evolutions.md) |
| What a map is and why they were redrawn | [The maps](../how/maps.md) |
| Maps, movement and events | [Field module](../modules/game/field.md) and [Story interpreter](../architecture/story-interpreter.md) |
| The card game | [The card game](../how/card-game.md) in short, [every rule of the duel](../modules/game/card_duel.md) and [packs and shops](../modules/game/card_market.md) |
| The weather and the seasons | [The weather](../how/weather.md) in short and [every number](../modules/game/weather.md) |
| What a save keeps, and the story's state | [Saves](../how/saves.md) |
| Playing with others | [Co-op](../how/co-op.md), its [long design](../architecture/multiplayer.md) and [Versus module](../modules/game/versus.md) |
| Where a number of the rules lives | [Rulesets](../architecture/rulesets.md) |

When two pages disagree, the one in this table wins and the other one is fixed.

**Decisions behind it:** [Own rules with rulesets](../adr/0010-own-rules-with-rulesets.md), [the original as the minimum reference](../adr/0034-original-as-minimum-reference.md), [variants as modes](../adr/0026-game-variants-as-modes.md), [the host decides in co-op](../adr/0024-co-op-with-authoritative-host.md) and [free roam](../adr/0028-co-op-free-roam.md).
