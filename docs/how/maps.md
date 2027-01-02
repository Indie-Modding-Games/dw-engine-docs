# The maps

Every place on the island is a **picture** with 3D characters walking on it, as in the original. What changed is the
picture: the maps have been drawn again, and now the water runs, the leaves move and the light follows the hour. The
original pictures are still there, one option away.

## What the player notices

- **Options → Game → Island maps** chooses between the renewed maps (Retail) and the original ones (Classic). The change
  is seen on entering the next place. Retail is the normal choice; a new Classic Enhanced game starts with Classic.
- In the renewed maps the day turns into evening little by little, the lamps come on one by one, and the moon grows and
  shrinks. In the original ones the colors change at set hours, as they always did.
- The story is the same in both: the same ways in and out, the same people. A few [new places](../player/new-places.md)
  can only be reached with the renewed maps.

## The rules that do not move

- **A map is two separate things: the place and the picture.** The place says where you can walk, where the exits are
  and who is there. It comes from the player's own disc.
- **A renewed map changes only the picture.** A pack that tries to change a path, an exit or a character of the story
  that way is refused.
- **Light is only for the eyes.** Shops open, partners sleep and creatures appear at the same hours whatever the picture
  shows.
- **A map is renewed whole or not at all.** If its layers can't be read, the game shows a simpler version of it and goes
  on.
- **Nothing overwrites the originals.** They stay as they came from the disc.

## How a picture comes alive

A renewed map is not one image but several, one over another:

```mermaid
flowchart TB
  far["far away: sky, clouds"] --> ground["the ground, and its light at each hour"]
  ground --> who["the characters"]
  who --> cover["what hides them: trees, roofs"]
  cover --> front["very near: mist, leaves"]
```

Among them go the pieces that move, the water and the lamps. A file, `layers.yaml`, says where each one goes and how it
moves. Any mod can bring a map made this way: it is a format, not a special case for ours.

With **Living maps** on, the light is worked out from the game's clock. It also falls on the characters, so nobody shines
in the dark.

| Part | Where |
|---|---|
| The place: paths, exits, people | `packages/game/field` |
| Reading the layers | `packages/engine/assets/src/MapLayerImages.hpp` |
| Drawing them | `packages/engine/render/src/map` |
| The hour's light and the moon | `packages/engine/render/src/MapDayLight.hpp` |
| Entering a map with the chosen picture | `packages/field_scene/src/map` |

## Why it is so

- The original pictures were made for a small television. They can be enlarged, but not given detail that is not there,
  and a flat picture can't move.
- An improved copy of something from the disc can't be given away. A new drawing can. That is why they were drawn again
  and not retouched.
- Some players want the island as they remember it, so the original is an option and both have to work
  ([ADR 0035](../adr/0035-renewed-maps-with-the-original-as-option.md)).
- The camera of each map never turns, because the picture was made from that one point
  ([ADR 0020](../adr/0020-map-camera-and-depth-layers.md)).

## Where to change it

To draw a map of your own, start with [new maps](../modding/new-maps.md). To give an existing one another look, see
[packs](../modding/packs.md). `dwx validate` reads the pack and says what does not fit. Then walk it in the game from end
to end, by day and by night, with both kinds of picture if it has them.

The code is checked by `packages/engine/assets/tests/MapLayersTests.cpp` and, for the light and each thing that moves, by
the `MapLayered…` and `MapDayLight` tests of `packages/engine/render/tests`.

**The long pages:** [map layers, key by key](../formats/map-layers.md), [Classic or
Retail](../architecture/game-variants.md#classic-or-retail) and [the world module](../modules/game/field.md).
