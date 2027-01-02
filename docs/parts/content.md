# Disc and content

How the player's own disc becomes the files the game reads, and how packs are stacked on top. Only `dwx`, the extractor, understands the original's formats: the game never opens the disc.

**Code:** [`packages/extractor/dwx`](https://github.com/Indie-Modding-Games/dw-extractor/tree/main/dwx), `packages/extractor/formats`, `packages/content` and `packages/engine/assets`.

## One source of truth

| Question | The page that answers it |
|---|---|
| What a pack is and how it reaches the player | [Packs](../how/packs.md) |
| The way from the disc to the game | [Asset pipeline](../architecture/assets-pipeline.md) |
| What each `dwx` command does | [dwx](../modules/apps/dwx.md) |
| Which pack wins when two bring the same file | [Packages and virtual file system](../architecture/vfs.md) |
| What is inside a file | [Formats](../formats/index.md) |
| What other tools may rely on | [Compatibility with the team's tools](../architecture/external-tools.md) |
| What can be published | [Legal asset policy](../legal/assets.md) |

When two pages disagree, the one in this table wins and the other one is fixed.

**Decisions behind it:** [The asset pipeline](../adr/0005-asset-pipeline.md), [nothing from the original in the repositories](../adr/0011-asset-legal-policy.md) and [cooked `.pak` files](../adr/0017-cooking-and-pak-files.md).
