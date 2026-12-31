# Lua API

What a mod can do from Lua: its entry script, the game events it listens to and the functions the game publishes to
it. How it is built inside (sandbox, budgets, function and event registry) is in
[script](../modules/engine/script.md).

> **Version 1.4.0 (2026-11-07).** The mods' entry script, the game events and their versioned tables (below) arrive,
> and `api` becomes required in the packs of the `mods` and `user` layers. Nothing that already existed changes: a mod
> written for 1.3 keeps working if it declares `api: "1.x"` or `api: "1.3"`.
>
> **Version 1.5.0 (2026-12-11).** `story.warp_to` also takes a map's id, `story.map_number` arrives and the maps a
> pack adds run their own story module ([new maps](new-maps.md#story)). A mod written for 1.4 keeps working.
>
> **Version 1.6.0 (2026-12-11).** The story's [service orders](story.md#service-orders) arrive, with the [wide
> registers and recruits by id](story.md#pack-registers-and-recruits). A mod written for 1.5 keeps working.
>
> **Version 1.7.0 (2026-12-12).** The orders of the [extended dialect](story.md#extended-dialect) arrive (wide
> registers' arithmetic, `partner_species`, the wide twins of the species and warp orders, `spawn_daily_item`), and
> the story's item orders and reads take an [item's id](story.md#items-by-id) as well as the original's number. A mod
> written for 1.6 keeps working.
>
> **Version 1.8.0 (2026-12-23).** The story's [figure orders](story.md#figures) and its
> [whole view](story.md#whole-view) arrive. A mod written for 1.7 keeps working.
>
> **Version 1.9.0 (2026-12-24).** No new orders: it is the version a pack asks for when its maps are
> [finished pictures](packs.md#finished-pictures). A mod written for 1.8 keeps working.
>
> **Version 1.10.0 (2026-12-25).** The [pieces that face a place](story.md#pieces-that-face-a-place) arrive, with
> `story.hours` and `story.shows_facing`. A mod written for 1.9 keeps working.

## The entry script

If a pack brings `scripts/main.lua`, the game runs it once per game, when starting a new one or loading one, in the
pack's environment and before launching `game.new_game` or `game.loaded`. It is the place to register the event
handlers:

```lua
-- scripts/main.lua of my_mod
local days = 0

hooks.on("clock.new_day", function(t)
  days = days + 1
  print("day " .. t.day .. " of year " .. t.year .. "; I have counted " .. days)
end)
```

- Entry scripts run in stack order, from the lowest pack to the highest.
- Each pack's environment is its own: its globals are strict (everything with `local`), `print` writes to the log as
  `mod <pack>: ...` and the API tables are read-only ([environments](../modules/engine/script.md#mod-environments)).
- If the script fails, the error goes to the log with the pack's name and the game goes on.
- What the script keeps in Lua variables does not pass into the saved game: that is what the story triggers and
  variables are for ([capacity](story.md#capacity)).

## Game events

`hooks.on(event, function)` registers a handler. Each handler receives **a table** with the event's fields and
`version`, the table's version: a new field raises the API's minor version and does not change `version`; removing or
changing one raises both. Each handler receives its own copy of the table, so changing it does not affect the others.
An event the game does not publish is an error of `hooks.on`.

| Event | When |
|---|---|
| `field.map_entered` | The player is on a map: when the game starts (`previous` is nil) and after each map change |
| `field.map_left` | The player leaves a map for another (`next`), right before the new one's `field.map_entered` |
| `battle.started` | A battle starts. `kind`: `normal`, `tournament`, `arena` or `versus`; `enemies`, how many opponents; `first_enemy`, the species id of the first; `scripted`, whether the story opens it |
| `battle.ended` | A battle ends and its rewards were already given. `outcome`: `victory`, `fled` or `defeat`; `recruit`, the resident who joins the town, if there is one |
| `evolution.evolved` | The partner evolves from one species (`from`) to another (`to`), by id |
| `clock.new_day` | A new day starts (the partner's midnight) |
| `inventory.item_used` | The player uses an item on the partner; `context` is `field` (in battle it is not launched yet) |
| `game.new_game` | A new game starts with the partner `partner` |
| `game.loaded` | A game was loaded and the game goes on |

A pack's handlers have one budget per event and another per frame; one that fails goes to the log and the others go on
([budgets](../modules/engine/script.md#a-scripts-budgets-for-mod-authors)).

## Published functions

The game publishes in the story VM the `story` table, the one for event scripts: a mod uses it with the same names
([story API](story.md)). The ones that wait (show a text, move a character) can only be called from a story section,
which the engine advances frame by frame; from an event handler, the call fails. Reading and changing triggers and
variables (`story.trigger`, `story.set_trigger`, `story.var`, `story.set_var`…) works anywhere:

```lua
hooks.on("battle.ended", function(t)
  if t.won then
    -- 300: an extra variable that the mod's ruleset adds (story.md, "Capacity")
    story.set_var(300, story.var(300) + 1)
  end
end)
```

## Generated reference

The site makes this part from `packages/content/schemas/lua_api/lua_api.json`, which the engine's session tests compare
with the code (`packages/session/tests/game_hooks_tests.cpp`): with `DWE_WRITE_API_DOC=1` they rewrite it. A new event
also needs its row in the table of this page, or the site does not build.

<!--@include: ../.vitepress/lists/lua-api.en.md-->
