# Map of the repositories

The project is split in parts, each one in its own repository ([why](../adr/0030-one-repository-per-part.md)). This page
says what each one does, who uses it and what else moves when you change something the others read.

## Who uses whom

An arrow means "needs it to be built or to work".

```mermaid
flowchart TB
  subgraph players["What a player has"]
    launcher["dw-launcher<br/>installs and updates"]
    android["dw-android<br/>the game on phones"]
  end
  subgraph game["The game"]
    engine["dw-engine<br/>engine, rules and game"]
    classic["dw-ui-classic<br/>Classic interface"]
    modern["dw-ui-modern<br/>Orion interface"]
    extractor["dw-extractor<br/>reads your disc"]
  end
  subgraph around["Around it"]
    signal["dw-signal<br/>introduces two players online"]
    mapper["dw-mapper<br/>map editor"]
    languages["dw-languages<br/>texts in 27 languages"]
    docs["dw-engine-docs<br/>this site"]
  end
  orion["orion<br/>interface runtime"]

  launcher -->|installs| engine
  launcher -->|carries| android
  android -->|compiles| engine
  engine -->|includes| classic
  engine -->|includes| extractor
  engine -->|carries| modern
  modern -->|drawn by| orion
  engine -->|connects to| signal
  mapper -->|opens its maps| engine
  engine -. "texts" .-> languages
  docs -. "reads its API lists" .-> engine
```

## What each one holds

| Repository | What it does | Language |
|---|---|---|
| [dw-engine](https://github.com/Indie-Modding-Games/dw-engine) | The engine, the rules of the game, the game itself and the simulator | C++, Slang, YAML |
| [dw-extractor](https://github.com/Indie-Modding-Games/dw-extractor) | `dwx`: reads the player's disc and checks and packs the content of mods | C++ |
| [dw-ui-classic](https://github.com/Indie-Modding-Games/dw-ui-classic) | The Classic interface and its four skins, and the tests of every screen | Lua, RML, C++ |
| [dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern) | The Orion interface and its skins | TypeScript, C++ |
| [orion](https://github.com/adoriona/orion) | The runtime that draws Orion's screens. It knows nothing about the game | Rust |
| [dw-launcher](https://github.com/Indie-Modding-Games/dw-launcher) | Installs, updates and starts the game; also the gateway of the downloads | Rust, JavaScript |
| [dw-android](https://github.com/Indie-Modding-Games/dw-android) | Builds the game for phones | Shell, Java, CMake |
| [dw-signal](https://github.com/Indie-Modding-Games/dw-signal) | The server that introduces two players. The game then goes directly between them | TypeScript |
| [dw-mapper](https://github.com/Indie-Modding-Games/dw-mapper) | The map editor | Rust |
| [dw-languages](https://github.com/Indie-Modding-Games/dw-languages) | Every text, in 27 languages | YAML |
| [dw-engine-docs](https://github.com/Indie-Modding-Games/dw-engine-docs) | This documentation | Markdown |
| [dw-studio](https://github.com/Indie-Modding-Games/dw-studio) | An old workbench, archived | — |

The design of the game and the source art are kept apart from the code, in the team's own repositories.

## How they are joined

There are three ways, and each one has its own moment to change:

- **Pinned source.** The repository keeps the exact commit of the other one (a Git submodule). Nothing changes until
  somebody moves that pin in a pull request. dw-engine pins `packages/ui_classic` and `packages/extractor`; the
  launcher, the mapper, the signal server and the phones' build pin dw-engine in `engine/`.
- **Released file.** The repository downloads something the other one published, and checks its fingerprint: the Orion
  interface (`packages/tooling/package/ui_modern.sha256`), the launcher's version
  (`packages/tooling/package/launcher-version`) and the game for phones.
- **Shared contract.** Two repositories agree on a format or an interface. This is the one that breaks silently.

## The contracts

If you change one of these files, look at who reads it before you finish.

| Contract | Where it lives | Who reads it |
|---|---|---|
| Interface for UI backends, in C | dw-engine, `packages/ui_backend/include/dwe_ui_host.h` | dw-ui-classic, dw-ui-modern |
| What the game tells the screens and takes from them | dw-engine, `packages/content/packs/ui/contract.yaml` | dw-ui-classic, dw-ui-modern |
| List of files of a release | dw-engine, `packages/tooling/package/release_manifest.py` | dw-launcher and its gateway |
| Online protocol | dw-engine, `packages/protocol/netplay.yaml` | dw-signal, whose code is generated from it |
| Lua API and interface API | dw-engine, `packages/content/schemas/lua_api` and `ui_api` | Mods, and the tables of this site |
| Formats of the packs | dw-engine, `packages/content/schemas` | dw-extractor, dw-mapper and mods |

## If you change…

| You change… | You also have to |
|---|---|
| A screen of the Classic interface | Merge it in dw-ui-classic, then move its pin in dw-engine |
| A screen of Orion | Merge it in dw-ui-modern, which publishes its files; then move the fingerprints in dw-engine |
| How the disc is read | Merge it in dw-extractor, then move its pin in dw-engine |
| The interface contract | Add to it, never take away, and bring both interfaces along |
| The game, when phones have to get it too | Move the pin in dw-android and publish a launcher: phones carry the game inside it |
| A text | Put it in every language, English first |

A change that crosses repositories goes in one pull request for each, linked to one another, starting with the one the
others depend on.
