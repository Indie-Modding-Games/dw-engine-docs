# Download gateway

The download gateway (`beta-gateway` in the code, from the days of the beta) is the small web service between the [launcher](../apps/launcher.md) and this repository's releases:
the launcher asks it for the releases, the game packages and its own updates, with the key built into it.

It now lives in [dw-launcher](https://github.com/Indie-Modding-Games/dw-launcher) (`apps/beta-gateway`); its documentation is
[docs/beta-gateway.md](https://github.com/Indie-Modding-Games/dw-launcher/blob/main/docs/beta-gateway.md). It still serves dw-engine's releases: its `GITHUB_REPO` stays
`Indie-Modding-Games/dw-engine`.
