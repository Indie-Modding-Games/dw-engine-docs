# The card game

Inside the adventure there is a whole card game: you build a deck of thirty cards and duel against the computer on a table.
It can also be played on its own, without starting an adventure.

## What the player notices

- It needs your own disc of the card game. The launcher reads it, as it does with the adventure's
  ([where to find it all](../player/whats-new.md#card-game-and-packs)).
- On its own, it opens from the launcher with every card available. Inside the adventure you win and buy them one by one.
- A lesson teaches you to play, and there are three levels of opponent.
- The shops sell packs for the bits you earn in the game. No real money, ever.

## The rules that do not move

- **No card comes with the game.** Without the disc, the screens say what is missing and everything else works the same.
- **The odds are on screen** before you pay, worked out from the same numbers that open the pack.
- **Luck has a limit.** The best cards come after a known number of packs at the latest, and the count is saved.
- **The computer can't cheat with the rules.** It plays the same moves you could; one that is not allowed is refused. It
  does look at your hand when it thinks, as the original does.
- **The same duel with the same moves ends the same.** All its luck comes from one number drawn at the start.
- **Nobody takes your last copy.** Shops and collectors only take the ones you have to spare.
- **Once a pack is paid for, its cards are yours.** Skipping the show of turning them over loses nothing.

## How it is built

```mermaid
flowchart TB
  disc["your card disc"] -->|"read by dwx"| pack["card pack"]
  pack --> duel["card_duel:<br/>turns, battle, computer"]
  pack --> market["card_market:<br/>packs, odds, spares"]
  duel --> session["session: your cards,<br/>decks and packs, saved"]
  market --> session
  session --> screens["table, deck builder, shop"]
```

[`packages/game/card_duel`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/game/card_duel) knows how to
play and nothing else. You give it a move and it answers with everything that happened, in order; the table plays that
back at its own pace. [`packages/game/card_market`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/game/card_market)
knows what is in a pack and what a spare card is worth.

The cards come from the disc. What we decide is in our own files: prices, odds, shops, levels and prizes.

## With and without packs

The packs are an option, **Card packs**. Turned off, the shops sell the original's cards as they did, and what you already
won stays in your save. Classic Enhanced always has it off.

In co-op each player has their own cards, decks and shelves, and takes them home.

## Why it is so

- The cards belong to their owners, so each player brings them from their disc and the project gives away only its own
  work ([ADR 0011](../adr/0011-asset-legal-policy.md)).
- Two of the characters who ask for cards wait some days before they take more, because what they give is worth more than
  the cards: without the wait, it would be endless money ([the collectors](../modules/game/card_market.md#the-collectors)).
- The faults of the original's duel were repaired, not copied
  ([ADR 0034](../adr/0034-original-as-minimum-reference.md)).

## What is missing

Two parts of the original's duel are not there yet: the partner that changes into armor when
it is placed, and the bonuses for a good hand and for experience. The [module's page](../modules/game/card_duel.md#not-yet) keeps the list.

## Where to change it

| To change | Go to |
|---|---|
| What a deck may hold | `rules/original/card_deck.yaml` |
| The opponents and what a win pays | `rules/original/card_duel.yaml` |
| Packs, odds, shops and prices | `rules/original/card_market.yaml` |
| How the computer thinks | `packages/game/card_duel/src/ai` |

Check it with the tests in each module's `tests` folder. To try it by hand, start the game with `--mode cards`.

**The long pages:** [every rule of the duel](../modules/game/card_duel.md), [packs and
shops](../modules/game/card_market.md) and [the files the disc gives](../formats/card-duel.md).
