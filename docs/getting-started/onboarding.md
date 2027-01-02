# Start contributing

This page is for somebody who comes from outside and wants to help. You need no permission and nobody has to introduce
you: pick something you know how to do, follow the steps and open a pull request.

## What this is

dwe is a native engine, written from scratch in C++26, that plays a classic raising RPG on today's computers and phones.
You bring your own copy of the disc; the engine reads it and plays it. On top of that the project adds what it makes
itself: new places, a card game, online play, 27 languages and mods.

Three kinds of people meet here:

| Who | What they do | What they need |
|---|---|---|
| **Players** | Install the launcher, play and report what fails | The [player guide](../player/index.md) |
| **Contributors** | Change something and send it in a pull request | This page |
| **Maintainers** | Decide what goes in, merge and publish | The [decisions](../adr/index.md), which they also have to follow |

A contributor and a maintainer work in the same way: same rules, same checks, same pull requests. The difference is
who presses the last button.

## What can you do?

Each part has its own repository, so you only download the one you need.

| You know… | Start in | First step |
|---|---|---|
| How to play with attention | [dw-engine](https://github.com/Indie-Modding-Games/dw-engine/issues) | Open an issue: what you did, what happened, what you expected, and your version |
| A language | [dw-languages](https://github.com/Indie-Modding-Games/dw-languages) | Correct a text in its file and run `python3 checks/texts.py`. Nothing to build |
| How to write | [dw-engine-docs](https://github.com/Indie-Modding-Games/dw-engine-docs) | Fix a page that confused you. This page counts |
| TypeScript, React or CSS | [dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern) | See the screens in the browser, [without the game](https://github.com/Indie-Modding-Games/dw-ui-modern/blob/main/docs/en/preview.md) |
| Lua or CSS | [dw-ui-classic](https://github.com/Indie-Modding-Games/dw-ui-classic) | [Editing screens](https://github.com/Indie-Modding-Games/dw-ui-classic/blob/main/docs/en/editing-screens.md) |
| Rust | [dw-launcher](https://github.com/Indie-Modding-Games/dw-launcher) or [dw-mapper](https://github.com/Indie-Modding-Games/dw-mapper) | Their README says how to build and run them |
| C++ | [dw-engine](https://github.com/Indie-Modding-Games/dw-engine) | [Set up the environment](setup.md): everything builds inside one container |
| Modelling, maps or story | A mod of your own | [Your first mod](../modding/first-mod.md): no need to touch the engine |

If you are not sure which repository holds what you want to change, the [map of the repositories](../architecture/repositories.md)
says what each one does and who uses it.

## The path of a change

Every change, big or small, follows the same four steps. Skipping the first two is the usual reason why a good
change has to be done twice.

```mermaid
flowchart LR
  A["1 · Rules<br/>why it is like this"] --> B["2 · Map<br/>which repositories it touches"]
  B --> C["3 · Code<br/>who uses what you change"]
  C --> D["4 · Close<br/>tests, docs, decision"]
  D -. "the next person starts here" .-> A
```

1. **Rules.** Read the first page of the part ([game](../parts/game.md), [interface](../parts/interface.md),
   [engine](../parts/engine.md), [content](../parts/content.md), [launcher](../parts/launcher.md)) and the
   [decisions](../adr/index.md) it names. They say *why* something is the way it is. The code can't tell you that. Some
   subjects have a short page to start from: [the partner](../how/partner.md), [battle](../how/battle.md),
   [co-op](../how/co-op.md), [maps](../how/maps.md), [saves](../how/saves.md), [weather](../how/weather.md), [the card
   game](../how/card-game.md), [interfaces](../how/interfaces.md), [languages](../how/languages.md),
   [packs](../how/packs.md) and [the launcher](../how/launcher.md).
2. **Map.** Look in the [map of the repositories](../architecture/repositories.md) for what your change reaches. A file
   that two repositories read is a promise between them: change it on both sides or not at all.
3. **Code.** Before editing a function, find who calls it. Your editor's "find references" is enough inside one
   repository.
4. **Close.** Bring a test for what you changed, run the checks, update the page that described the old behavior, and
   write a [decision](../adr/index.md#how-to-propose-one) if you changed how the parts fit together.

What goes where:

| If it is… | It lives in |
|---|---|
| Why something was decided | A [decision](../adr/index.md) (ADR) |
| A rule of the game, how a system behaves | The page of that system, here |
| How a file or a function works | The code itself, and its tests |
| How to build or test one repository | That repository's README |

Nobody writes lists of files or functions by hand: they are wrong the week after.

## Your first pull request

1. Choose something small: a text, a page, a bug you can reproduce. For something big, open an issue first and tell
   what you want to do, so that you don't work for nothing.
2. Fork the repository, and make a branch from `main`.
3. Make the change, with its test. Run what the README of that repository asks for.
4. Write the title like a commit: `fix(shop): keep the price on two digits` ([commits](../conventions/commits.md)). In the
   description, one or two sentences on what changes and how you checked it. Add a picture if it can be seen.
5. The checks run by themselves. If one turns red and you don't see why, ask in the pull request.
6. A maintainer reviews it and merges it. In dw-engine every merge is a version that
   [reaches every player](../adr/0032-one-release-channel.md), so what goes in has to be finished.

## Four rules that don't bend

- **Nothing from the original disc goes in a repository.** Not one picture, sound or text
  ([legal policy](../legal/assets.md)). A single file puts the whole project at risk.
- **Nothing that already works is taken away.** A change adds or repairs; a feature that is replaced stays as an option.
- **Everything the player reads goes in every language.** A new text goes in English first and then in all the others.
- **A game rule is data, not code.** If a number can be tuned, it lives in a [ruleset](../architecture/rulesets.md).

## Where to ask

- The project's [Discord](https://discord.gg/MyJ2tMvZym), for questions and ideas.
- An issue in the repository, for a bug or for something you want to work on.
- The [glossary](../glossary.md), for a word you don't know.

## Next

[Set up the environment](setup.md) · [How to contribute](../contributing.md) · [Map of the repositories](../architecture/repositories.md) · [Decisions](../adr/index.md)
