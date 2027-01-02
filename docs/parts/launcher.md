# Launcher

The program the player opens: it reads their disc, installs the game, keeps it up to date and starts it, on Linux, Windows, macOS and Android. Its documentation lives with its code; here is only what dw-engine does to publish a version.

**Code:** [dw-launcher](https://github.com/Indie-Modding-Games/dw-launcher). The phone build of the game is in [dw-android](https://github.com/Indie-Modding-Games/dw-android).

## One source of truth

| Question | The page that answers it |
|---|---|
| How the launcher works, in short, and the game on a phone | [The launcher](../how/launcher.md) |
| Every screen and detail of the launcher | [launcher.md](https://github.com/Indie-Modding-Games/dw-launcher/blob/main/docs/launcher.md), in its repository |
| How the files reach the player, in short | [Packs](../how/packs.md#from-our-side-to-yours) |
| How a version is published | [Publishing a release](../modules/apps/launcher.md#publishing-a-release) |
| How versions are numbered | [The versions](../modules/apps/launcher.md#the-versions) |
| Where the downloads come from | [The download gateway](https://github.com/Indie-Modding-Games/dw-launcher/blob/main/docs/beta-gateway.md), in its repository |
| Android | [Android launcher](../architecture/android.md) |

When two pages disagree, the one in this table wins and the other one is fixed.

**Decisions behind it:** [Android as a target](../adr/0027-android-as-a-target.md).
