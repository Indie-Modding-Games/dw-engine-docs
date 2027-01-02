# Co-op: the first plan (2026)

::: warning This is history
The plan written on 16 November 2026, before co-op existed, kept for its reasoning. It was for two players, rooms hold four, and several of the pieces it names were built with other names or not at all. How co-op works now is in [Online co-op](../architecture/multiplayer.md).
:::

The section numbers are the ones this plan had when it was part of that page. "Today" means November 2026. The decision
it led to is [ADR 0024](../adr/0024-co-op-with-authoritative-host.md).

## 1. The idea in one sentence

Both players use **the same player data**. Only **who controls them** changes: the keyboard of the PC where it is
played, or the network. One PC, the **host**, simulates the whole world and is the authority. The other, the **client**, sends its
commands and draws what the host replicates to it. They connect over WebRTC, with the same transport and the same signaling
as versus.

```mermaid
flowchart TB
  subgraph Host["Host PC (authority)"]
    LC["LocalController<br/>keyboard / gamepad"] --> PC["PlayerCommands<br/>one value per player and tick"]
    RC["Network commands"] --> PC
    PC --> SIM["Single simulation<br/>Field with 2 FieldPlayer, story, battle"]
    SIM --> REP["Replication<br/>20 Hz snapshots + reliable events"]
  end
  subgraph Cliente["Client PC"]
    IN["Local input"] --> ME["My player<br/>own movement"]
    MIR["Copy of the world<br/>interpolates and draws"]
  end
  ME -- "commands and position (unreliable)" --> RC
  REP -- "snapshots (unreliable) + events (reliable)" --> MIR
```

## 2. What the code assumes today

A study of `main` at `aa27246b2`. It is what forces changes before anything is put on the network.

| Topic | Current state | Consequence |
|---|---|---|
| Player in the field | `game::field::Field` creates exactly one player and one partner (`player_`, `partner_`). The input, the click route, `playerFree`, the triggers, `cellSections` and `confirmSection` exist only once. `Body::who` fixes "0 = player, 1 = partner". | The per-player state has to be moved out to `FieldPlayer` (§4.4). A second `Field` will not do, because each `Field` owns the map, the NPCs and the fades. |
| Partner following | `PartnerFollow` and `Field::movePartner` follow the single player. The off-screen rescue uses the renderer's camera and an unsaved random. | Each partner follows its owner. The off-screen test moves into the simulation (§4.5). |
| Camera | `FieldCameraFollow` follows the player in the drawing, and `FieldFeature::followPixel` returned the camera's rest to the simulation. | The render feeds the simulation. It has to be cut: one camera per screen, outside the simulation. |
| Input | `input::InputState` is an object with state and queries by name. `game.cpp` builds a `field::FieldInput` each tick (`stick`, `run`, `moveTarget`, `cancelTarget`, `confirm`), which is already a flat value. Dialogs, menus, battle, items and minigames read `InputState` directly (`pressStory`, `pressBattle`, …). | `FieldInput` is the basis of `PlayerCommands`. The rest becomes commands (§4.2). |
| Clock | Fixed tick of 1/60 s (`core::FixedStep`). The field gives "original frames" at 20 fps with a float accumulator; the story, one frame every 3 ticks; battle, its own `FixedStep` at 20 fps. | It works as is on the host. The client does not simulate the world, so it does not need the same clock. |
| Determinism | The field positions are glm floats: they give the same result in one binary, but it is not guaranteed across machines. There are randoms outside `ruleset::Random` (`std::minstd_rand` in effects and the gym, the partner's gestures). Battle is deterministic: integers, `checksum()`, "same seed, same battle". | The world is **replicated**, not synchronized in lockstep. The battle checksum remains as a diagnostic tool. |
| World state | `PlaySession`/`GameSession` own everything. `SessionSaves::saveFile()` gives a deterministic YAML `SaveFile` with about 30 sections, but it is only valid with the field free (`savesWait`/`busyWith`). Running scripts, the transient state of NPCs, battles and fades are not in the save. | The save serves for **joining at a safe point**, not for live replication. |
| Battle | `FighterId` is the index in `fighters`: partner 0, enemies 1 to 3. The enemy AI and the hits target `PartnerId`. Sickness, the bag, thrown items and reviving belong only to fighter 0. | Today there is room for **a single partner** per battle. Two partners force the sides to be redone (§6, decision 3). |
| Network | `net::PeerLink`/`RtcPeerLink` with two channels ("control" reliable and ordered, "inputs" without retransmission). `SignalClient` with 4-letter room codes over the signaling Worker. `ReliableChannel`, `WireWriter`/`WireReader`, the `Identity` handshake with `contentHash` and the message-type byte of the versus protocol. `Lockstep` is only for two sides. | Everything is reused except lockstep, which at most serves for battles. |
| Pauses | Menus pause the simulation according to the local visibility of the interface (`PlaySession::tickSystems`, `paused()`, `screenStops()`). The Start pause freezes everything. Scripts freeze the player, partner, clock and camera (`holdForScript`, `scriptPauseGame`). | In co-op, opening a menu cannot stop the other player's world (§6, decision 5). |
| Who moves an actor | Nothing plays the part of a controller. The closest: the autotest and the control socket inject keys into `InputState`; scripts move actors directly; battle and the partner have strategy registries (`BattleStrategies`, `PartnerStrategy`). | The controller is a new piece, but it follows the same pattern as the strategies. |

## 3. Principles

1. **A single world, a single authority.** The host simulates everything: map, NPCs, story, partners, battle, clock and
   randoms. The client never decides anything about the world.
2. **The player is data, the controller is the interface.** Both players are the same `FieldPlayer`. What changes
   is the `PlayerController` that gives them commands each tick.
3. **Everything goes through commands.** No game system reads the keyboard. They read `PlayerCommands`, whether they come from the keyboard, the
   network, an autotest or a replay.
4. **The simulation does not depend on the drawing.** The camera, the renderer and the interface belong to each screen. What the
   simulation needs from them is calculated inside the simulation.
5. **Reuse the versus network.** The same transport, the same signaling and the same handshake. Co-op only
   adds its protocol.
6. **Each step is useful without a network.** Phase C0 (§7) improves the single-player game: autotests, replays and
   cleaner input.

## 4. Pieces

### 4.1 `PlayerController`

The interface that gives a player's commands. One implementation per source:

| Implementation | Where it lives | What it does |
|---|---|---|
| `LocalController` | `apps/game` | Reads `InputState` and builds `PlayerCommands`. It replaces the code in `game.cpp` that today builds `FieldInput` and distributes the presses to each screen. |
| The network's | `game/coop` (host) | Takes the commands that arrive over the network out of a buffer. If a tick's command is missing, it repeats the last movement and does not repeat actions. |
| `ScriptedController` | `apps/game` (autotest) | Gives commands from a route or a replay. It allows testing two players without a network. |

The shape follows the strategies that already exist: a small interface with no game state. The controller does not touch the
simulation; it only produces values.

### 4.2 `PlayerCommands`

A flat value per player and tick, serializable with `WireWriter`:

- `field`: today's `FieldInput` (`stick`, `run`, `moveTarget`, `cancelTarget`, `confirm`).
- `actions`: a short list of discrete actions: advance or choose in a dialog, choose in a menu, battle command
  (`battle::Command`), use or throw an item, minigame buttons (`FishingButtons`, curling…).

The screens that today receive `InputState` (`pressStory`, `pressBattle`, `pressItemKeeper`, `pressPartnerMenu`,
`pressCurling`, `pressWorldMap`, `pressDestinationChoice`) will receive the actions of the player who is in charge on that
screen. The RmlUi interface keeps emitting `ui::UiCommand`. `LocalController` translates them into actions, instead of
calling the game's handlers directly.

### 4.3 `PlayerRegistry`

Lives in `GameSession`. One record per player:

- `id` (0 = host, 1 = guest), name and whether it is local or remote.
- its `PlayerController`.
- its partner: the host's is the `Partner` of `SessionState`. The guest's, according to decision 1 of §6.
- its connection state (connected, waiting for a safe point, disconnected).

The maximum is `MaxPlayers`, four, in `packages/protocol/netplay.yaml`.

### 4.4 `FieldPlayer`

Everything that is unique in `Field` today and belongs to a player moves to a `FieldPlayer`:

- its entity and that of its partner (the `PlayerTag`/`PartnerTag` tags carry the player id);
- its `FieldInput`, its click route and target, trail and last trigger;
- its `cellSections` and `confirmSection`;
- its `PartnerFollow` and its off-screen test.

These **stay with the world**: the map, the NPCs, the fades, the map change, the script pauses
(`holdForScript`, `holdForCare`, `holdForItem`) and the `StoryLock` exit filter. `Body::who` goes from "0/1" to
`{player, role}`.

The story scripts that talk about "the player" use **the player who triggered the event** (the one who stepped on the
tile or talked to the NPC). `StoryAdapter` receives that id with each tile section.

### 4.5 Camera and view

- Each screen has its own `FieldCameraFollow`, which follows **its** player. The host sees theirs; the client, theirs.
- The simulation keeps a "view rest" of its own per player (what then came from the camera), calculated with
  the same rules as the camera, but without going through the renderer.
- The partner's off-screen test uses that view rest, not the drawn camera.
- The script camera and the one held in battle apply to all screens.

### 4.6 The `game/coop` package

A new package, next to `game/versus` and with the same shape:

| Piece | Side | What it does |
|---|---|---|
| `protocol` | both | Message types (one byte, in a range of their own, not stepping on those of versus or lockstep), handshake with `Identity` (protocol, game version and `contentHash`) and codecs with `WireWriter`/`WireReader`. |
| `CoopLink` | both | Handshake, heartbeat, timeouts and exit reasons, like `VersusLink`. The first way a link ends (refused, failed or left) is the one it keeps: a host's `Leave` that comes with its transport closing still reads as the host leaving, not as a drop. |
| The host's side | host | Receives commands and gives them to the field. Builds the snapshots and the events. |
| The guest's side | client | Sends commands. Applies snapshots with interpolation and events in order. Draws with the game's same scenes, in mirror mode (with no simulation of its own of the world). |

The client's session is a `PlaySession` in **mirror mode**: it loads the maps and the models, and draws the interface,
but its systems do not advance; they only apply what the host sends.

### 4.7 Interfaces (sketch)

A sketch to fix the shape; the final names come out of the C0 review. It follows the code's conventions:
`std::expected`, no exceptions, designated initializers.

```cpp
namespace dwe::game {

using PlayerId = std::uint8_t;  // 0 = host, 1 = guest

struct PlayerAction {
  enum class Kind : std::uint8_t { TextAdvance, TextChoice, MenuChoice, BattleCommand, UseItem, ThrowItem, Minigame };
  Kind kind;
  std::int32_t value = 0;  // option, battle command, item…
};

struct PlayerCommands {
  std::uint32_t tick = 0;
  field::FieldInput field;
  std::vector<PlayerAction> actions;  // few per tick
};

class PlayerController {
public:
  virtual ~PlayerController() = default;
  // The player's commands for this tick. Never blocks: if there is nothing, an empty PlayerCommands.
  [[nodiscard]] virtual PlayerCommands next(std::uint32_t tick) = 0;
};

struct PlayerSlot {
  PlayerId id;
  std::string name;
  bool remote = false;
  std::unique_ptr<PlayerController> controller;
  enum class Link : std::uint8_t { Local, Joining, Connected, Dropped } link = Link::Local;
};

}  // namespace dwe::game

namespace dwe::game::field {

struct FieldPlayer {
  PlayerId id;
  entt::entity body;
  entt::entity partner;
  FieldInput input;
  PartnerFollow follow;
  // click route, trail, last trigger, cellSections, confirmSection, view rest…
};

}  // namespace dwe::game::field
```

On the network, each command is encoded with `WireWriter`: the tick (u32), the packed `FieldInput` (stick in two i8,
flags in one byte, optional `moveTarget`) and the actions (u8 count, each one a u8 kind and an i32 value).

## 5. Network

### 5.1 Channels

| Flow | Direction | Channel | Rate | Content |
|---|---|---|---|---|
| Commands | client → host | "inputs" (unreliable) | every tick | `PlayerCommands` of the last 3 ticks (redundancy against losses), with their tick number. |
| Own position | client → host | "inputs" (unreliable) | 20 Hz | Position, heading and animation of the client's player (§5.2). |
| Snapshots | host → client | "inputs" (unreliable) | 20 Hz | Per visible entity: id, position, heading, animation and frame. Delta against the last confirmed snapshot. Plus the game clock and the state of the two partners that the HUD shows. |
| Events | host → client | "control" (reliable, ordered) | when they happen | Map change, dialog opened/advanced/closed, battle start and end, shared menu, game to join, disconnection. |
| Actions | client → host | "control" (reliable, ordered) | when they happen | The `actions` that cannot be lost (battle command, dialog choice); they also go in the commands, and the host discards duplicates per tick. |

Estimate: about 20 entities × ~20 bytes × 20 Hz ≈ **8 KB/s** download, and quite a bit less upload.

### 5.2 Movement authority

::: tip As built
This is what was built: each guest moves its own player and the host checks it. How, in [§5.7](../architecture/multiplayer.md#57-shared-world-authority-players-and-maps). In free roam a guest does go through an exit by itself ([free roam](../architecture/coop-free-roam.md)).
:::

In the first version, **each client moves its own player** and sends the host its position.

- It is immediate on the client's screen and there is no need to correct positions when the reply arrives.
- The host checks that the position is possible (maximum speed and collision with the map). If it is not, it corrects it and
  tells the client, which jumps to the corrected position.
- Everything else belongs to the host: triggers, tiles, NPCs, story, partners and battle. The client stepping on an exit
  does not change the map until the host decides.
- Among friends, someone cheating is not a risk that justifies more complexity.
- **Players do not collide with each other (#438).** A player passes through the other players and their partners, and
  they through it, in every view: no one can block another by standing in the way, and a hidden body (a guest in a
  private scene) stops no one. Each player still stops at its own partner, at NPCs, at enemies and at walls
  (`PlayerWalk`, `NpcWalk::blocks`; the partner test is in `HostPlayer`).

Later it can move to full host authority with prediction and reconciliation on the client, without changing the
rest of the pieces.

### 5.3 Joining a game

1. The host opens a room: a 4-letter code through the signaling Worker, same as versus.
2. The client enters with the code. Handshake with `Identity`: if the game version or the base's content does not match,
   it is cut off with a clear reason. Installed species are compared apart (§5.11).
3. The host waits for the next **safe point** (field free, `savesWait` with no blocks). Meanwhile, the client sees
   "Waiting for the host…".
4. The host sends its `SaveFile` over the reliable channel, plus the map and the current positions.
5. The client loads the map in mirror mode and appears next to the host's player.
6. The snapshots begin.

Reconnection follows the same path (§5.10). If the guest leaves, their player and partner disappear at the next safe
point, and the host keeps playing alone.

## 7. Phases

The plan as written on 2026-11-16. C0 to C3 are built (§5, §6.1; every partner fights since #377); of C4 the names
over the players (`coop_hud.tag`) and the guest's progress back to its own game (§5.6) are built.

| Phase | Content | Closing criterion | Time |
|---|---|---|---|
| **C0, no network** | `PlayerCommands` and the three controllers; screens by actions; `FieldPlayer`; camera and off-screen test outside the renderer; `PlayerRegistry`. | The single-player game does not change (story chain green). A test with two scripted players in the same `Field` (only in tests, never as a local mode). | 2–3 weeks |
| **C1, see each other walk** | `game/coop` with handshake, joining at a safe point, snapshots, the guest's copy of the world, own movement validated by the host. | Two PCs on the same map see each other walk, each with their partner behind, with simulated losses. | ~2 weeks |
| **C2, interact** | NPCs and tiles per player, replicated dialogs, group map change, menus without pause, disconnection and reconnection. | A stretch of the story played between two PCs. | ~3 weeks |
| **C3, battle** | According to decision 3 (§6.1). **Done, first version:** host-run battles for both players when they share a map (solo otherwise, #351), the other player's view, help and orders, rewards back to the guest, disconnection in battle; then both partners (#374) and every partner (#377). | A story battle won in co-op. | 2–6 weeks |
| **C4, guest** | The guest's progress back to their game (**done:** §5.6), names over the players, latency indicator, polish. | The guest returns to their game with what they earned. | — |

### 7.1 Tests

| Level | What is tested | How |
|---|---|---|
| Unit | Message codecs (round trip), the buffer of network commands (losses, duplicates, disorder), validation of a guest's position | doctest in `game/coop` |
| Simulation | Two `FieldPlayer` in the same `Field` with `ScriptedController`: partners that follow their owner, per-player triggers, group map change | doctest in `game/field` and `session` |
| Local network | Host and client in the same process over `net::loopback`, with simulated loss and delay | doctest in `game/coop` |
| Game | Two instances of the game on the same PC (two virtual screens) joined by a room; autotest route in each | new script next to `story-chain.sh` |
| Regression | The single-player game does not change | Full story chain green after each phase |

## 8. Risks

- **Scripts that assume a single player.** Solved by passing the id of the player who triggered the event (§4.4) and
  reviewing the scenes that move the player.
- **Transient state that is not in the save** (NPCs halfway along, running scripts). That is why joining waits for a
  safe point, and the live state travels in the snapshots, not in the save.
- **The render feeds the simulation** (the camera's rest, off-screen test). It is cut in C0.
- **Randoms outside `ruleset::Random`.** They do not affect the replica (only the host simulates), but it is a good idea to move them to the
  session's random so that replays are exact.
- **Cost of phase C3** if two partners are chosen in battle.
