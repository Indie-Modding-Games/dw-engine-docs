# 0030. The simulator of Orion reads the texts of dw-languages

- **Status:** Proposed
- **Date:** 2027-01-01

## Context

The texts of the game moved to [dw-languages](https://github.com/Indie-Modding-Games/dw-languages), but the engine still
ships its own copy. The simulator of [dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern), where the
screens of Orion are designed, took its texts from the engine's copy. A text added to one place was missing in the
other: the notebook's had reached the engine in 27 languages and never dw-languages.

## Decision

The simulator takes every text of the interface and every translation from dw-languages, at the commit written in
`languages.ref` of dw-ui-modern. When a screen needs a text of the game to be added or corrected, it changes in
dw-languages first, and `languages.ref` moves to that commit.

## Consequences

- Both repositories change together: a screen that needs a text has a pull request in each. The one of dw-languages is
  merged first, and `languages.ref` takes the commit that it leaves in `main`.
- `tools/simulator/texts.py --draft` shows the texts as they are on disk, to try them before they are committed.
- The simulator can show a text that the game does not have yet: it reaches the game once it is copied to the engine.
  That ends when the engine reads dw-languages too.
- The original's own English texts are not in dw-languages. They still come from the content that each one extracts.
- The words that only the windows of Orion say, those of the base and of Astra, are in dw-languages too, in
  `orion.yaml`, in the 27 languages. `texts.py` copies them to the pack of dw-ui-modern, and the engine reads them from
  there as it does those of any pack. Only a community skin, which travels apart, carries its own words inside.

## Alternatives rejected

- **Keep reading the engine's copy:** it is the one that goes away, and whoever corrects a text in dw-languages would not
  see it on the screens.
- **Always take the latest dw-languages:** the same commit of dw-ui-modern would show other texts on another day.
- **dw-languages as a submodule:** every clone would bring 27 languages to everyone who only changes a screen, and the engine
  and Orion are already named by a file with their commit.
