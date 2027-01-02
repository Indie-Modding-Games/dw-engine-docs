# 0032. One release channel: what is merged reaches everybody

- **Status:** Accepted
- **Date:** 2026-12-26

## Context

There were two channels, one for trying and one for everybody, from the time when the game could not be played whole. Now
it can, and the trial stage was over: two channels meant two versions to look after and to explain, and a repair that was
ready had to wait to be promoted.

## Decision

**There is one channel. Every merge to `main` of dw-engine that changes the game publishes a version, and every player
gets it.** The checks that used to be made between one channel and the other are made before the merge.

- What is not finished can be merged only if it is **locked**: the player can't reach it.
- A bad version is withdrawn by hand and the repair goes out the same way, as the next version.
- The documentation and the launcher's own version follow their own path
  ([publishing](../modules/apps/launcher.md#publishing-a-release)).

## Consequences

- A repair reaches the player who reported it as soon as it is merged.
- `main` has to be good at all times: a pull request is a version, so it is finished and tested before it goes in.
- A pull request groups several changes: one version for each small repair would tire the players.
- Phones carry the game inside the launcher, so they get it with the next launcher and not with each merge.

## Alternatives rejected

- **Keep the trial channel:** the game is no longer a trial, and the finished work waits twice.
