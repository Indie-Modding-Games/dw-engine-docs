# Packs, and how the files reach the player

Everything the game shows or plays comes from **packs**: folders, or single `.pak` files, with pictures, sounds, texts
and rules. They are stacked, and the one on top wins. That is how the original, our improvements and a player's mods live
together without any of them breaking another.

## What the player notices

- The first time, the launcher asks for your own disc and reads it on your computer. After that the disc is not needed.
- The game updates by itself. If a version goes wrong, the launcher can go back to the one before.
- The new places, species and redrawn maps come as add-ons. The launcher brings them, and they can be turned off or
  removed.
- You can add mods made by others. They start turned off, and what they bring wins over ours.
- If a mod is broken, the game opens without it and says which one it was.

## The rules that do not move

- **Nothing from the original is given away.** Not in the game, not in the repositories, not in an add-on. It comes from
  each player's disc.
- **The game never opens the disc.** Only `dwx`, the extractor, knows the original's formats.
- **Nothing is replaced, only covered.** Take a pack away and what was under it shows again.
- **A thing keeps its name.** A picture or a rule is called the same in every pack; that is how one covers another.
- **What is optional never stops the game.** If it is missing or broken, the game goes on without it and the save is
  still good.
- **Everything is checked before it is used.** The launcher compares each download with what was published, and
  throws it away if it does not match.

## The stack

```mermaid
flowchart BT
  base["base: your disc, already read"] --> remaster["remaster: the game's own packs"]
  remaster --> mods["mods: expansions"]
  mods --> user["user: what you change yourself"]
```

Inside one layer, the pack with more priority wins, and a pack always goes over the ones it needs.

## From our side to yours

1. A change is merged into dw-engine. If it changes the game, it is a new version, for everybody.
2. The packages are built once, before the merge ends, and published with the list of what they hold.
3. The launcher sees the new version, downloads it, checks it and unpacks it beside the one you have.
4. Then it swaps them in one step, and keeps the old one in case you want to go back.

Phones are different: the game comes inside the launcher, so it arrives with each new launcher.

## How it is built

| Part | Where |
|---|---|
| Stacking the packs and finding a file | `packages/engine/assets` in dw-engine |
| The game's own packs | `packages/content/packs` in dw-engine |
| Reading the disc and packing | `dwx`, in [dw-extractor](https://github.com/Indie-Modding-Games/dw-extractor) |
| Downloading, checking, going back | [dw-launcher](https://github.com/Indie-Modding-Games/dw-launcher) |

## Why it is so

- The original belongs to its owners. Each player brings their own copy, and the project gives away only what it made
  ([ADR 0011](../adr/0011-asset-legal-policy.md)).
- The disc is read once and not every time, so that the game only needs to know modern formats and a mod can change any
  of them ([ADR 0005](../adr/0005-asset-pipeline.md)).
- There is a single channel because two meant two versions to look after, and a repair that was ready had to wait
  ([ADR 0032](../adr/0032-one-release-channel.md)).

## Where to change it

To make a pack, read [packs and ids](../modding/packs.md), and [expansions](../modding/expansions.md) to share it. Check
it with `dwx validate`, which says what is missing or does not fit. If the game leaves it out, the reason is in the log.

**The long pages:** [the stack in detail](../architecture/vfs.md), [from the disc to the
game](../architecture/assets-pipeline.md), [publishing a version](../modules/apps/launcher.md#publishing-a-release) and
[what is optional](../architecture/optional-content.md).
