# The launcher, and the game on a phone

The launcher is the window you open to play. It reads your disc, brings the game, keeps it up to date and starts it. It
runs on Linux, Windows and macOS, and on Android it is the whole app: launcher and game together.

## What the player notices

- One button does what is needed at each moment: install, update or play.
- Updates come by themselves, for the game and for the launcher. Each one has a switch in the settings.
- If a version goes wrong, you can go back to the one before.
- Expansions, species, add-ons and your own pictures are turned on and off from here.
- If the game does not start, it says why in plain words, and what you can do.

## The rules that do not move

- **Your disc never leaves your computer.** It is read there, and nothing is uploaded.
- **It never interrupts a game.** An update that arrives while you play waits for you to finish.
- **A failed update breaks nothing.** The new version is prepared beside the one you have and is swapped in at the end.
- **Nothing is installed without being checked:** its size, its fingerprint and our signature.
- **Crash reports are sent only if you say yes.** It asks once, and takes the names of your folders out
  first.
- **Your saves are not its business.** Installing, updating or going back does not touch them.

## On a phone

| | Computer | Android |
|---|---|---|
| How the game arrives | The launcher downloads it | Inside the app |
| A new version of the game | By itself | You install the new app over the old one |
| Going back | The whole game | Only our files: maps, rules, texts |
| Your own pictures | Yes | Not yet |
| Crash reports | If you say yes | They are not sent |

It needs Android 13 and a graphics chip with Vulkan 1.3. Your disc is read on the phone itself, and the game is always
played sideways.

## When the graphics fail

If the game can't start because of the graphics, the launcher goes down one step for the next start: first the card as
usual, then the card in older modes, and in the end without a card, slower. It tells you which step it is on and how to go back up.

## How it is built

```mermaid
flowchart TB
  launcher["dw-launcher:<br/>the window"] -->|"reads the disc with"| dwx["dwx"]
  launcher -->|"starts"| game["dwe-game"]
  engine["dw-engine:<br/>each version"] --> launcher
  android["dw-android:<br/>the game for phones"] --> app["the Android app"]
  launcher --> app
```

It is a program apart from the game, in [dw-launcher](https://github.com/Indie-Modding-Games/dw-launcher). The inside is
written in Rust and the window is a web page, with [Tauri](https://v2.tauri.app/). The same code makes the phone's app;
what a phone can't do is hidden or says so.

It does not know the original's formats: for the disc it uses `dwx`, which comes with the game. The two talk through the
command line and through the game's settings file.

## Why it is so

- On Android they are one app because two could not read each other's files, and you would have to install both
  ([ADR 0027](../adr/0027-android-as-a-target.md)).
- The phone reads the disc itself so that nobody needs a computer to prepare it
  ([the same decision](../adr/0027-android-as-a-target.md)).
- It lives in its own repository so that whoever works on it does not have to download and build the engine
  ([ADR 0030](../adr/0030-one-repository-per-part.md)).

## Where to change it

| To change | Go to |
|---|---|
| The window | `apps/launcher/ui` in dw-launcher |
| Downloads, disc, starting the game | `apps/launcher/src-tauri` in dw-launcher |
| The game's side on the phone | `java/game` in [dw-android](https://github.com/Indie-Modding-Games/dw-android) |

Check it with `packages/tooling/launcher.sh test` and the window's own tests, in `apps/launcher/tests`. How a version gets
from us to you is in [Packs](packs.md#from-our-side-to-yours).

**The long pages:** [how the launcher works](https://github.com/Indie-Modding-Games/dw-launcher/blob/main/docs/launcher.md),
in its repository, [the game on Android](../architecture/android.md) and [publishing a
version](../modules/apps/launcher.md).
