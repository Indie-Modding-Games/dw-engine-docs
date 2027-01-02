# The interface: how it got here (2026)

::: warning This is history
Decisions and changes of the Classic interface from October to December 2026, kept for their reasons. How it works now is in [UI](../architecture/ui.md), and why there are two interfaces in [ADR 0031](../adr/0031-two-interfaces-behind-one-contract.md).
:::

## The original look by default (21 October)

Until then `ui/ui_skin.yaml` said `default: modern`; now it says `default: original` with `fallback: modern`. What
changes and what does not:

- A player who already chose a skin keeps it: the `ui_skin` stored in `settings.yaml` takes precedence over that of the
  packs. Only someone who has not chosen any (no stored `ui_skin`) starts with the original. This is tested by
  `apps/game/tests/core/skins/UiSkinSettingTests.cpp` (both cases) and `packages/engine/ui_rmlui/tests/SkinCatalogTests.cpp`.
- The original needs the images that `dwx extract` extracts since version 2 of the extractor (the
  `ui_original` pack and the base images it enlarges). With content extracted earlier, or without it (the tests without a
  disc), the original is not offered and the game starts with the modern one, the fallback, with a warning in the log.
- `--ui-skin` and the console stay the same. Autotest routes do not read the player's settings, so they run with
  the original unless they ask for another; `route-skins.yaml` now starts on the original and goes to the test one and the modern one.
- A mod that replaces `ui/ui_skin.yaml` still takes precedence over the `game` pack's.

The change arrived with the complete original-look skin (all the screens there were; the text box, `story_textbox`,
came later with the story interpreter and also has its sheet in the original-look skin), as requested.

## The map's name (20 October)

| Decision | What the engine does |
|---|---|
| The map name's font is a player setting: the original's bitmap one or the modern one. By default, the bitmap one since the menu review (QA-M08, 2026-10-30): the original-look skin writes all its windows with it; until then, the modern one (decision of 2026-10-20) | `text_font` setting; `default: original` in `original_look.yaml` |
| The engine's HUD fades with alpha during the map change. The original has no fixed HUD in the field: what it draws (characters, status bars from `partner_impl.c: renderStatusBars`, windows) stays behind the fade rectangle (layer 1 of the order, `fade.c: renderFade`) and is darkened by subtracting the same gray; only the map name goes in front (layer 0). Approved deviation (design lead's decision, 2026-10-20) | `screen_fade` in the HUD, which lowers its panels' opacity |
| The map name is centered exactly, without imitating the original's offset of a few pixels (`x = 12 − (length / 2) × 8` with the padding spaces), and with no option to imitate it (design lead's decision, 2026-10-20) | `text-align: center` on `#map-title` |

The text font's entry in the options was called "Text font" until the original skin arrived. Since 13 December the
`original` choice draws with the proportional font, and a file that said `original` from before draws with it too; the
game's own is `classic`.

## Skins: a generic way (21 October)

A skin marks elements of a shared document with `document_classes`, and names a `fallback` skin. Both were added to the
contract without breaking earlier `skin.yaml` files. The generic mechanism was chosen over copying the HUD's document
for the original skin, or giving that skin a setting of its own.

## How the original skin was measured

In the reference captures the field comes out 6 lines lower than the
decompilation's coordinates and battle 6 higher; the sheets use what is seen (the capture) and say so. Measured
again with the menus (2026-11-03, captures from `dw-original` and from `local/ref-duckstation/ref`): the captures
stretch vertically the 228 visible lines to 240 (×1.053 relative to the center of the screen) and do not touch the
horizontal. With that correction, the edges of the menu box (40 to 150), of the sheet and the player (31 to 221) and of
the bag (16 to 126 and 197 to 225) fall where the decompilation says (`createMenuBox`, `createInventoryView`) and where
the skin draws them, within one pixel; without it they look 5 or 6 pixels higher. To compare, the capture is shrunk to 228
lines and centered before measuring. The sheet's figures (HP, MP and the parameters, the age and the weight) go to the right of
their fields, as `renderNumber` writes them in the partner's sheet (`game_menu.c`): a one-digit age sits in
the second cell; measured against the capture, the last digit ends on the same pixel (before, 9 pixels to the right
for HP and MP, 5 for the others and the age 8 to the left). The
bag's grid with several rows comes from the decompilation (`createInventoryView`) and its measures from the capture with
one item.

## The DevVago skin, from #308 to the contract

- What did not return: the partner menu's "Evolutions" tab, which led to the pause menu's tree and came back.
  It needed a command and a setting of the game's own (`open_evolutions`, `pause_menu.evolutions`), which the interface
  API removed in its 0.2.0. That is why the tree has its "Tree" tab in the minimal strip, between Player and
  Prosperity; the Cards one is not offered, as in the author's version.
- Fixes over the author's version: the minimal strip cycles through its tabs without the `nil + 1` from when the open page
  was not in it (`index_of(...) or 1`); the techniques' message is not cleared when focus moves; the HP and MP bars
  of the other skins remain those of the maximum; and the names of the town ("Prosperity") and of the partner's
  pages are written on each refresh, so a live skin change leaves the right name. Its document classes from then
  (`player-minimal-tabs`, `player-medals-on-profile`, `partner-compact`, `new-partner`) are
  now the `layout` options and the `layout-*` classes of the `<body>`; no rule in its sheet depends on
  a class the code no longer sets. A card's boxes (`card-detail`, `card-count-box`) also close
  without the original's animation (`menu: original` with `box: modern`), and the rules for ids that no longer
  exist were removed (the gym's `#balance`, the Evolutions tab's key, the title screen's `.on-options`).
- Fixes to the design: the title screen's menu uses 22dp type, because "Continue game" stuck out of the box, and
  "New game" is only filled yellow under the cursor (before there were two marked rows); the favorite food is
  one more row of the partner's profile, not the large text above the portrait and the parameters; in the technique
  editor, the equipped techniques go under the grid and not behind it; and in a wide window the shop moves to the
  right of the money box, which it covered.
