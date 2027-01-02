# Project status

What can be played today, part by part, and what comes next. The numbers have their own pages: the
[port coverage](reference/port-coverage.md) for the original's functions and the
[releases](https://github.com/Indie-Modding-Games/dw-engine/releases) for what each version brought.

## Today

The version out now is **0.9.0**, a preview: the original game is whole, from the title to the credits, and what
was added to it keeps growing. The number stays until the launch, which will be 1.0.0. There is one channel: every merge
to `main` that changes the game reaches all players ([publishing](modules/apps/launcher.md#publishing-a-release)).

| Part | Today | Being worked on |
|---|---|---|
| [Game](parts/game.md) | The whole original story · Classic Enhanced and Folder Mode · every species as a partner · co-op for up to four and online versus · the card game · weather | Phase 5: mods, modes and improvements |
| [Interface](parts/interface.md) | The Classic interface with four skins, and Orion on Linux and Windows · keyboard, gamepad and touch | What Orion still lacks |
| [Engine](parts/engine.md) | Vulkan on Linux, Windows, macOS and Android, with a software mode for computers without a graphics card | Fixes from players' reports |
| [Disc and content](parts/content.md) | The US disc is read whole; the island's maps have a new version, and the original one is an option | More places |
| [Mods](modding/index.md) | Packs by id, Lua, species, maps, skins and whole interfaces | The complete mod API |
| [Launcher](parts/launcher.md) | Installs, updates and starts the game on Linux, Windows, macOS and Android | — |

## Repositories

Each part that can be built on its own has its own repository, with the documentation of how it works inside. Who uses
whom is in the [map of the repositories](architecture/repositories.md).

| Repository | What it holds |
|---|---|
| [dw-engine](https://github.com/Indie-Modding-Games/dw-engine) | The engine, the game and the simulator |
| [dw-extractor](https://github.com/Indie-Modding-Games/dw-extractor) | `dwx`: reads the disc and packs the content |
| [dw-ui-classic](https://github.com/Indie-Modding-Games/dw-ui-classic) | The Classic interface and its skins |
| [dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern) | The Orion interface |
| [dw-languages](https://github.com/Indie-Modding-Games/dw-languages) | Every text, in 27 languages |
| [dw-launcher](https://github.com/Indie-Modding-Games/dw-launcher) | The launcher and the gateway of the downloads |
| [dw-android](https://github.com/Indie-Modding-Games/dw-android) | The game for phones |
| [dw-mapper](https://github.com/Indie-Modding-Games/dw-mapper) | The map editor |
| [dw-signal](https://github.com/Indie-Modding-Games/dw-signal) | The server that introduces two players who want to play online |
| [dw-engine-docs](https://github.com/Indie-Modding-Games/dw-engine-docs) | This documentation |
| [dw-studio](https://github.com/Indie-Modding-Games/dw-studio) | A development workbench, archived |

## Phases

| Phase | What it was | State |
|---|---|---|
| 0 | Base: the build, a window, input and Lua | Closed, 2026-10-20 |
| 1 | [Asset pipeline](architecture/assets-pipeline.md): the disc is read whole | Closed, 2026-10-20 |
| 2 | [Vertical slice](guides/vertical-slice.md): one map that plays | Closed, 2026-10-20 |
| 3 | Playable core: raise, train, fight, evolve | Closed, 2026-10-21 |
| 4 | The whole original game | Closed, 2026-11-17 |
| 5 | Mods, modes and improvements | Open |

Each phase has a closing criterion that can be checked. Phase 5 closes with the first version of the mod, and what comes
after stays in it: the rewritten story, dialogue trees and affinity, the complete mod API, and more species and maps.

## Risks

| Risk | How it is mitigated |
|---|---|
| Enormous scope | Vertical slice early, closing criteria per phase and visible improvements from phase 2 |
| Accidentally losing the game's identity | Written design pillars and reference sheets before each system |
| A different design in each person's head | The GDD is the specification, and one person responsible for design has the last word |
| Balance | Editable rulesets, live tuning, simulations and frequent playtests |
| Digimon from other games | Importer from the user's disc, or the team's own models |
| Legal risk | [Legal asset policy](legal/assets.md) |
