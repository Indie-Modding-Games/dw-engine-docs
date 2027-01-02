# 0031. A skin of Orion is a set of screens that keep to the game's contract

- **Status:** Proposed
- **Date:** 2027-01-01

## Context

The skins of Orion, the interface of [dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern), started as
colors, sheets and pictures over the same layout. Astra could look different but not work differently: a bag in two
columns, or an evolution tree that is walked by branches, needs another layout and other keys.

## Decision

What is fixed is the contract: what the game publishes and which commands it waits for. The rest is the skin's. A skin may
draw any screen itself and takes the others from its base. New windows are designed in Astra, and Retro keeps its look.

## Consequences

- What a screen knows and does is in shared code, apart from how it is drawn, so that each skin can draw it its way.
- Each screen that a skin draws is its own to keep: what the base adds to it later has to be brought over.
- A skin of the community can do the same, from a repository of its own, and its check says what does not keep to the
  contract.
- Windows are designed in the simulator, where every scene is opened in both skins, and then tried in the game.

## Alternatives rejected

- **Only colors, sheets and pictures:** every skin would be the same interface in other clothes.
- **A whole interface for each look:** the logic of every screen would be written again in each one.
- **Options inside the shared screens:** each screen would fill with conditions for each skin, and one skin could break
  another.
