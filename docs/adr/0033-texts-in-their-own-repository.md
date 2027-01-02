# 0033. The texts, in 27 languages, in their own repository

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

The game can be played in 27 languages, and its texts were spread over the engine, the packs and each interface. To
correct a word, a translator had to find out where it was, download an engine and open a pull request that built it. And
each new interface could write the same text again, in its own words and in fewer languages.

## Decision

**Every text the player reads lives in [dw-languages](https://github.com/Indie-Modding-Games/dw-languages)**, one file
for each language, with a check that runs in seconds.

- A text goes in with **all its languages at once**, English first. A screen with missing languages is not finished.
- An interface does not keep texts of its own: it asks for a key.
- No words are painted in pictures: a sign is a blank board with its text on top
  ([signs](../modules/engine/signs.md)).

The move is under way: dw-engine still carries its own copy of the texts, so a correction reaches the players when it is
copied there.

## Consequences

- Correcting a translation needs no compiler, only a text editor.
- A new feature costs its texts in 27 languages from the first day, and the check stops what is incomplete.
- While the copy exists, somebody has to bring it up to date.

## Alternatives rejected

- **Leave them inside dw-engine:** correcting a word would still ask for the whole engine and its checks.
- **Show English where a language is missing:** nobody would notice what is missing, and it would stay that way.
