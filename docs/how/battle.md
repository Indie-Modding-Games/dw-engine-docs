# The two battle systems

The game has two ways to fight. **Classic** is the original's: the partner chooses what to do from the style you give
it, and how well it obeys depends on how you raised it. In **Folder** you give the orders: you choose the technique and
the target, and the partner carries it out its own way, from the place its stance tells it to keep.

## What the player notices

| | Classic | Folder |
|---|---|---|
| Who picks the technique | The partner, following the command | You |
| Who picks the target | The partner; you can ask it to change | You |
| With no orders | It keeps fighting by itself | It moves by its stance and never attacks |
| What you set besides | The command style | A stance: Aggressive, Hold, Distance or Guard |
| Defense | The original's block | Cover, and a defense bar that can break |

Classic Enhanced always plays Classic. Folder Mode starts with Folder and lets you change with the **Battle system**
option; the change starts with the next battle.

## The rules that do not move

- **A save keeps its battle.** The system is written in the save. A save from before there were two is a Classic one.
- **In Folder the partner never changes your order.** It does not pick another technique or another target. An order that
  is interrupted is tried again; it is not lost.
- **Two orders can wait.** A third one replaces the last one waiting, never the one being carried out.
- **The enemies think the same in both.** Folder changes how damage and defense work for them, not how they decide.
- **Some fights are always Classic:** versus matches, friendly duels and the fights the partner has alone.
- **In co-op the host's save decides** which system everybody plays.
- **The same battle with the same rolls gives the same result.** It runs in fixed steps, 20 a second, and depends on
  nothing outside it.

## How it is built

```mermaid
flowchart TB
  core["core: the battle's clock,<br/>fighters, hits"] --> classic["classic"]
  core --> folder["folder"]
  save["the save's mode"] --> choose["makeBattleSystem"]
  choose --> classic
  choose --> folder
```

Everything lives in [`packages/game/battle`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/game/battle).
`core` holds what every fight needs. `classic` and `folder` hold what is different, and neither one includes the other.
`makeBattleSystem` is the only place that decides which one is made; nothing else asks.

The numbers are data: `rules/original/battle.yaml`, in the game's pack. Folder's are in the group `folder:` and are
still being tuned.

## Why it is so

- People who want the original's battle must find it untouched, and the new one needs room to change. So they are two
  systems and not one full of exceptions ([ADR 0026](../adr/0026-game-variants-as-modes.md)).
- Folder exists so that what you decide in a fight matters: you command, and the partner is still a creature with a
  body, which takes time to prepare and can be interrupted ([the design](../architecture/combat-design.md)).
- The numbers are data so that a mod, or we, can change them without touching the code
  ([ADR 0010](../adr/0010-own-rules-with-rulesets.md)).

## Where to change it

| To change | Go to |
|---|---|
| A number of Folder | `folder:` in `rules/original/battle.yaml` |
| How an order is carried out | `packages/game/battle/src/folder` |
| What the original does | `packages/game/battle/src/classic` |

Check it with the tests in `packages/game/battle/tests`. Its `folder/balance_probe_tests.cpp` is not a test but a
measure: run on purpose, it plays the same fights with several numbers and prints how they end. To try it by hand, start
the game with `--battle classic` or `--battle folder`.

**The long pages:** [how Folder is built](../architecture/folder-battle.md), [every rule of the
battle](../modules/game/battle.md) and [what a technique costs](../architecture/costo-mp.md).
