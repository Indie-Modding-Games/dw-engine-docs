# Saves and the story's state

A save is a text file that holds one adventure: your partner, your bag, the city, and how far the story has gone. There
are fifteen places for them, and the game also saves by itself.

## What the player notices

- **Autosave** is on. It saves when you change maps, after a battle, when your partner sleeps, on a new day and at a few
  more moments like these. It writes on your own adventure and never on another one.
- A save from an old version opens in the new one. A save from a newer version does not open in an old one, and the game
  says so.
- If the power goes out while the game saves, the save from before is still good.
- Taking out a mod does not break the save. If you put it back, what it had saved is still there.

## The rules that do not move

- **A save always opens.** When the format changes, the same change brings the step that turns an old save into a new
  one. No version is left behind.
- **Nothing is thrown away.** A part that the game doesn't know, from a mod that is missing, is kept and written back as
  it was.
- **Either it is read whole or not at all.** Everything is brought up to date before any of it is used, so there is no
  half-loaded game.
- **A file is never half written.** The new one is written beside and then takes the place of the old one, which stays
  as a `.bak` copy.
- **A save keeps its way of playing.** An adventure of Classic Enhanced does not turn into one of Folder Mode.
- **Each part saves its own.** The save doesn't know what a partner is; the partner's part does.

## The story's state

The original remembers the story with 800 switches (a chest opened, a friend who came to the city) and 256 numbers. So do
we, with the same numbers in the same order. That is what lets the original's own scripts run, translated to Lua, and
what lets anyone compare our game with it.

All the switches are saved. Of the numbers, only the first 35, as in the original: the rest are notes that a scene makes
while it lasts. Expansions add theirs after the original's, and all of those are saved.

## How it is built

```mermaid
flowchart TB
  parts["each part of the game:<br/>partner, bag, story…"] --> sections["one section each,<br/>with its own version"]
  sections --> file["slot_01.yaml"]
  file --> steps["the steps from<br/>old to new"] --> parts
```

| Part | Where |
|---|---|
| The file, its slots and the steps from old to new | `packages/game/save/src` |
| When it saves by itself | `SaveAutosave.hpp`, there; what counts is in `rules/original/save.yaml` |
| What each part writes | the classes that follow `SectionSerializer` |
| The story's switches and numbers | `packages/game/story/src/StoryState.hpp` |

## Why it is so

- The original only saved when you asked. Autosave is an addition, made so that no progress is lost; each of its moments
  can be turned off in the rules.
- Nobody should lose what they have when the game changes: saves from before there were two ways of playing open as
  Folder Mode, the one with everything they already had ([ADR 0026](../adr/0026-game-variants-as-modes.md)).

## Where to change it

To save something new, add it to the section of the part it belongs to. If that changes what was already written, raise
the section's version and add its step. Never change a step that players already have.

Check it with `packages/game/save/tests`. Then open a save from before your change: that is the test that matters.

**The long pages:** [the format, section by section](../architecture/save.md), [what is saved and
when](../architecture/save-and-load.md) and [how the story runs](../architecture/story-interpreter.md).
