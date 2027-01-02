# 0035. Renewed maps drawn by us, with the original ones as an option

- **Status:** Accepted
- **Date:** 2026-12-26

## Context

The maps of the disc are small pictures made for a television. The engine scales them as well as it can
([ADR 0025](0025-high-definition-in-the-engine.md)), but it can't add detail that is not there, and a single flat
picture can't move. And what comes out of the disc can't be distributed, so an improved copy of it can't either.

## Decision

**The island's maps are drawn again, by us, and are what the player sees by default.** The original ones are one option
away, and come from the player's own disc.

- They are new pictures, not retouched ones, so they can be distributed. They keep the exits, the objects and the paths
  that the story needs, and the landmarks that everybody remembers.
- They are drawn at true 2K and come **in layers**: the floor, what moves, what covers the character, the lights and the
  far background ([map layers](../formats/map-layers.md)). That is why leaves, water and clouds can move and why the
  light follows the clock.
- They come in packs that the launcher installs by itself, apart from the game.
- The engine gains a format and not a special case: any mod can bring a map in layers.

## Consequences

- A map takes more work: it has to be drawn, split, walked from end to end and seen moving.
- They weigh more, in the download and in memory. It is accepted: picture quality is not lowered for it.
- Both versions of a map have to work: an exit or a trigger is checked in the two.

## Alternatives rejected

- **Scale the original pictures with a model:** the result is a derived work, which the
  [legal policy](../legal/assets.md) does not let us distribute.
- **Replace the original maps with no option:** some players want to see them as they were.
