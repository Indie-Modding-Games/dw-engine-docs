# The two interfaces

The interface is everything drawn over the game: menus, health bars, dialogue, the small map. It is a piece that can be
changed without touching the game, and there are two: **Classic**, which keeps the original's spirit, and **Orion**, with
a look of its own.

## What the player notices

- **Options → Interface → Interface** chooses between them. Classic is the one you start with. Orion appears the next
  time you open the game.
- Orion comes inside the game on Linux and Windows. On the other systems there is only Classic for now.
- Classic has four **skins**: original, ribbon, pixel and devvago. They change the look, not what the menus do.
- Players can also make whole interfaces of their own and install them as a mod.
- If an interface fails, the game still opens, with Classic.

## The rules that do not move

- **The game doesn't know which interface is drawn.** It offers every one the same list: what can be read, what can be
  asked for and what can happen.
- **That list only grows.** What an interface already uses is never taken away, so an old one keeps working.
- **No rule of the game lives in an interface.** It shows and it asks; the game decides. A menu can't give you an item
  by itself.
- **A new screen comes out in both.**
- **There is always an interface.** No failure of one may leave the player without menus.

## When one fails

| What happens | What the game does |
|---|---|
| Orion's file is missing, damaged or from another version | It opens with Classic and writes a line in the log |
| A player's interface does not load, or fails three times | It changes to Classic and says so; your choice stays saved |
| Nothing can be seen and you can't get to the options | Open the game holding `Shift`, or with `--safe-ui`: it uses Classic |

## How it is built

```mermaid
flowchart TB
  game["the game"] <--> contract["the contract:<br/>read, ask, hear"]
  contract <--> classic["Classic<br/>RmlUi and Lua"]
  contract <--> orion["Orion<br/>TypeScript and React"]
```

Each interface lives in its own repository: [dw-ui-classic](https://github.com/Indie-Modding-Games/dw-ui-classic) and
[dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern), which is Orion's.

| Part | Where, in dw-engine |
|---|---|
| The contract: every setting, order and event | `packages/content/packs/ui/contract.yaml` and its `contract` folder |
| The same in C, for an interface that brings its own code | `packages/ui_backend/include` |
| Choosing one at the start, and what to do if it fails | `packages/engine/ui/src/UiBackendChoice.cpp` |

The contract gives each thing a number, in `contract.ids`. A script writes that file, and a number is never used twice.

## Why it is so

- Classic was first and players like it. But the game called its library directly, so nobody could write another
  interface without changing the engine ([ADR 0031](../adr/0031-two-interfaces-behind-one-contract.md)).
- Orion is written with the tools that most people who make interfaces already know.
- Interfaces receive actions ("accept", "go back") and never keys. That is why a keyboard, a gamepad and a finger work in
  all of them ([ADR 0014](../adr/0014-gamepads-and-input.md)).

## Where to change it

| You want to | Start at |
|---|---|
| Change a menu of Classic | [Edit the menus](../guides/edit-menus.md) |
| Make a skin | [Skins](../modding/skins.md) |
| Make a whole interface | [Community interfaces](../modding/ui-addons.md) and [what they can use](../modding/ui-api.md) |
| Add something to the contract | The contract's folder; then `python3 packages/tooling/codegen/ui_contract.py ids` gives it its number |

Each interface has its tests in its own repository. When something new goes into the contract, look at it in both.

**The long page:** [UI](../architecture/ui.md), with each screen and each skin of Classic.
