# The languages

The game can be played in 27 languages, and all of it changes: menus, story, signs and the names of things. You choose
yours when you start and can change it whenever you want, without closing the game.

## What the player notices

- The first time, the game starts in your computer's language if it has it, and asks.
- After that it is in **Options → Interface → Language**. The change is immediate.
- The signs painted on the maps are read in your language too. An option leaves them as they were.
- The creatures keep their English names, except in Japanese and Korean, which write them their own way.
- If a text is missing, it shows in English. It is never blank.

## The rules that do not move

- **No text is written in the code.** Every screen asks for a key, and the language says what goes there.
- **A new text goes in with all its languages.** One that is missing in a single language stops the check.
- **The values in braces stay.** `{name}` or `{count}` must be the same in every language, in whatever order each one
  needs.
- **No words are painted in pictures.** A sign is an empty board with its text on top.
- **The original's texts are not given away.** The English comes from each player's disc; the translations are ours.
- **A mod can change one word.** It brings only the texts it changes, and the rest stay.

## How it is built

```mermaid
flowchart TB
  disc["your disc:<br/>the story in English"] --> catalog["the catalog<br/>of one language"]
  ours["our texts:<br/>menus, options, cards"] --> catalog
  translation["the translation pack:<br/>story, names, signs"] --> catalog
  mods["mods"] --> catalog
  catalog --> screens["screens, dialogue, signs"]
```

Each text is a line in a file: a key and what it says. The catalog, in
[`packages/engine/localization`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/engine/localization),
puts together those of the chosen language and has English behind for what is missing. It also knows how each language
counts: some have one form for "day", others two, and others up to six.

The fonts cover Latin, Greek and Cyrillic letters, and Chinese, Japanese and Korean.

## Where the texts live

All of them are in [dw-languages](https://github.com/Indie-Modding-Games/dw-languages), a repository only for texts. The
move is still under way: dw-engine carries its own copy, so a correction reaches the game when it is copied there.

The launcher is another program and has its own texts, in 29 languages.

## Why it is so

- The texts have their own repository so that correcting a word needs only a text editor, and not an engine and its checks
  ([ADR 0033](../adr/0033-texts-in-their-own-repository.md)).
- A missing language stops the check, instead of quietly showing English, because otherwise nobody would notice it was
  missing ([the same decision](../adr/0033-texts-in-their-own-repository.md)).
- The disc's English is never published because it belongs to its owners
  ([ADR 0011](../adr/0011-asset-legal-policy.md)).

## Where to change it

| To change | Go to |
|---|---|
| A word of a menu | `packs/game_texts/localization/<language>` in dw-languages |
| The story, a name or a sign | `packs/<language>-translation` in dw-languages |
| A text for a new screen | The same files, in all the languages, English first |
| How a language counts | `LocalizationPlurals.cpp`, in `packages/engine/localization` |

Check it with `python3 checks/texts.py` in dw-languages: it takes seconds and says which text is missing and where. To see
it in the game, start it with `--lang` and the language, such as `--lang fr`.

**The long pages:** [how the texts work](../architecture/localization.md), [how to translate](../guides/translate.md) and
[the signs](../modules/engine/signs.md).
