---
layout: home

hero:
  name: dwe
  text: Technical documentation
  tagline: A native C++26 engine that reimplements a classic raising RPG and serves as a base for mods.
  actions:
    - theme: brand
      text: Player guide
      link: /player/
    - theme: alt
      text: Set up the environment
      link: /getting-started/setup
    - theme: alt
      text: Downloads
      link: /downloads
    - theme: alt
      text: Overview
      link: /architecture/overview
    - theme: alt
      text: How to contribute
      link: /contributing

features:
  - title: Whole project
    details: The general decisions, today's status, how we work and what can be published.
    link: /roadmap
  - title: Game
    details: Battle, partner, world and story, cards and online play, in Classic and in Folder.
    link: /parts/game
  - title: Interface
    details: Menus, skins, controls and languages. Classic and Orion.
    link: /parts/interface
  - title: Engine
    details: Graphics, sound, input, network and files.
    link: /parts/engine
  - title: Disc and content
    details: From the player's disc to the game's files, and their formats.
    link: /parts/content
  - title: Mods
    details: Your first mod, species, maps, story and the APIs.
    link: /modding/
---

## How it is organized

First comes what holds for the **whole project**: the decisions, the status and the way of working. Then each **part** with
its own facts: game, interface, engine, disc and content, mods, launcher, Android and tests. The first page of a part
says what it is, where its code lives and **which page answers each question**.

Over a page's title, labels say what it is talking about:

| Label | What it says |
|---|---|
| The part (**Game**, **Interface**, **Engine**…) | Who owns what you read. **Whole project** is a general rule |
| **Decision** | Why it was done this way. It does not change: another one replaces it |
| **Classic**, **Folder mode**, **Co-op**, **Versus** | It only holds for that way of playing. Without one, it holds for all |
| **Proposal: not built**, **Built in part** | It is not in the game yet, or not all of it |
| **History** | Kept for its reasons; it no longer describes the game |

## Where to start

| If you… | Read |
|---|---|
| play | [Player guide](player/index.md) |
| join the team | [Project status](roadmap.md), [Overview](architecture/overview.md) and [Glossary](glossary.md) |
| program | [Set up the environment](getting-started/setup.md), [How to contribute](contributing.md) and the first page of your part |
| design or write | [Game](parts/game.md), [Design cycle](conventions/design-cycle.md) and the [original's reference sheets](reference/index.md) |
| make art or music | [Disc and content](parts/content.md) and the [legal policy](legal/assets.md) |
| make mods | [Your first mod](modding/first-mod.md) |
| want to propose a big change | [How decisions work](adr/index.md) |

## Rules

- The documentation has its own repository, [dw-engine-docs](https://github.com/Indie-Modding-Games/dw-engine-docs): the pages in its `docs/` folder make
  up this site (VitePress). Each module has its page in
  [`modules/`](modules/index.md); the README next to its code is short and links to it. The tools that are not part of
  the engine live in their own repositories, with their own documentation: [dw-mapper](https://github.com/Indie-Modding-Games/dw-mapper), [dw-launcher](https://github.com/Indie-Modding-Games/dw-launcher),
  [dw-signal](https://github.com/Indie-Modding-Games/dw-signal) and [dw-studio](https://github.com/Indie-Modding-Games/dw-studio) (archived).
- Markdown, one idea per section and short sentences, in English. `docs/es/` has the Spanish translation, with the same
  file names and headings.
- Diagrams are written in [Mermaid](https://mermaid.js.org/), as text: the site and GitHub render them and they are reviewed
  in PRs.
- An accepted ADR is not rewritten: it is replaced with a new one.
- `npm run dev` serves the site while you write, and `npm run build` with `npm run links` builds it and fails on a broken
  link; every pull request of the docs repository runs both.
- Four pages are written by the engine's own tests and generators and are edited in dw-engine, not here:
  [Lua API](modding/lua-api.md), [interface API](modding/ui-api.md), [port coverage](reference/port-coverage.md) and
  [extra species animations](modules/content/extra-species-animations.md). The site brings them in by itself.
- `local/…` in a page names a capture or a trace kept outside the repositories, because it comes from the original disc.
