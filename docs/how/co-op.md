# Co-op

Up to **four players** share one island online, each with their own partner. One of them, the host, opens their game to
the others; the rest come in with a code or from the list of public rooms, and go home with what their partner won.

## What the player notices

- You can walk the island together or each on your own map. That is **free roam**, the normal way; the host can choose
  **Together** instead, and then the group goes where the host goes.
- When a fight starts, the free partners on that map join it. Each player gives orders only to their own. The fight is
  lost only when no partner is left standing.
- Enemies grow stronger with each partner that fights, so that helping does not make everything easy.
- Opening a menu stops only you. The world keeps going.

## The rules that do not move

- **There is one world and one clock: the host's.** The story, the chests, what lies on the ground, the doors, the
  weather and the hour are decided in the host's game.
- **Your partner is yours.** What it learns and grows, your bag, your money and your cards go back to your own save.
  The host's story, map and hour never do.
- **The host's save is a normal save.** It can be played alone the next day.
- **One player alone plays the normal game.** The enemies' extra strength starts with the second partner.
- **The rules of the world are the host's** (which battle, how hard, whether weather counts). How it looks is each
  player's choice.
- **The final dungeon and the ending wait for the host.**
- **Everyone needs the same version of the game**, though its last number may differ. Different installed species are
  fine.

## How strong the enemies get

With **Co-op difficulty** in Standard, against 100 % for one partner alone:

| Partners in the fight | 2 | 3 | 4 |
|---|---|---|---|
| Enemy's health | 180 % | 250 % | 320 % |
| Enemy's attack | 100 % | 105 % | 110 % |

Story bosses have a little more. **Hard** adds to it and **Off** leaves the original's numbers.

## How it is built

```mermaid
flowchart TB
  signal["dw-signal:<br/>introduces them"] -.-> host
  signal -.-> guest
  guest["a guest's game:<br/>its player, its partner"] <-->|"direct connection"| host["the host's game:<br/>the world"]
```

The games talk directly to each other over WebRTC. The server, [dw-signal](https://github.com/Indie-Modding-Games/dw-signal),
only introduces them. A guest moves its own player at once, without waiting for an answer, and the host checks it.

In free roam, each map is run by the games that are on it. Where the host is, the host runs the characters and the
battles. If the host is elsewhere and several guests share a map, one of them leads it in the same way.

| Part | Where |
|---|---|
| The rules of co-op | `packages/game/coop` |
| What the games say to each other | `packages/protocol/netplay.yaml`; the code that reads it is generated |
| Rooms, world, battles, free roam, trades | `apps/game/src/coop` |
| The connection | `packages/engine/net` |

## Why it is so

- One game decides because two copies of this world, computed apart, would slowly stop matching: the field counts with
  decimals, and a small difference grows. It also means that nobody has to pay for a server that runs the game
  ([ADR 0024](../adr/0024-co-op-with-authoritative-host.md)).
- Free roam came later, because players wanted to split up and push the same story forward from several places at once
  ([ADR 0028](../adr/0028-co-op-free-roam.md)).

## Where to change it

How strong the enemies get is in `coop_scaling`, in `rules/original/battle.yaml`. A new message starts in
`netplay.yaml` and raises the protocol's version. Check the rules with `packages/game/coop/tests` and two or more games
talking to each other with the co-op tests of `apps/game/tests`, which need no network.

**The long pages:** [the whole design](../architecture/multiplayer.md), [free roam](../architecture/coop-free-roam.md),
[battles](../architecture/coop-combat.md), [difficulty](../architecture/coop-difficulty.md) and
[training](../architecture/coop-training.md).
