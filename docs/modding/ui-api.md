# Interface API

What the game offers to the interface documents (`ui/<screen>/`) and what it accepts from them, screen by screen. A
skin or a mod that remakes a screen works against this list: what is here is stable within a major version, what is
not here can change without notice. How the documents are loaded and drawn is in [UI](../architecture/ui.md); the
style of each screen, in [skins](skins.md).

## Settings, commands, states, options and arguments

- A **setting** is a value that the game publishes and the document reads with `ui.setting("name")`. When it changes,
  the document receives `on_setting(document, name)`.
- A **command** is what the document sends with `ui.send(commands.Name, value)` and the game handles: open a menu, use
  an item, save; an option it changes goes as `ui.send(option_ids.Name, value)`. Both tables come from the contract
  (`ui/api/commands.lua`), and the game's own documents never send a name written as a string. A command the game does
  not know is left in the log as a warning, not lost silently.
- A **state** is what the document reports with `ui.report("name", value)` and the game reads when it needs it: for
  example whether a page is showing a 3D model right now. The last value holds; it is not a request that the game
  handles once like a command.
- An **option** is a player setting (those of "Options"): the document reads it as a setting and changes it by sending
  its name with the new value.
- An **argument** is a value with which another document shows this one: `ui.show("name", modal, {key = value})`
  passes it and the document reads it in `on_show(document, args)`. `args` is always a table (empty if there are no
  arguments) and only carries yes/no values, numbers and texts. That way a menu tells the next one where to start
  without going through a game setting.

In a name, `<n>` is a number from 0 and `<id>` an identifier (lowercase, digits and `_`). So `hud.meter.<n>.value`
covers `hud.meter.0.value`, `hud.meter.1.value`...

## Engine functions and editor help

- A **function** is part of the engine's own API, the same in all documents: the `ui` table, `hooks`, `t`,
  `document_name`, the handlers the document defines (`on_show`, `on_tick`...) and the methods of its elements
  (`Element:set_class`) and events. Without a signature it is a read-only field. A test checks that what is declared
  is exactly what the engine gives.
- `packages/content/schemas/ui_api/ui_api.d.lua` has those functions and those of the API namespaces with their parameters, for
  the Lua server (LuaLS): add the folder to `workspace.library` in your `.luarc.json` and the editor completes names
  and types. The tests generate it together with this page.

## API namespaces: queries, actions and events

Besides the loose settings, the interface has named namespaces (`clock`, `field`, `partner`, `bag`, `player`,
`options`, `battle`, `versus`, `story`, `dialog`, `naming`) that any document uses the same way, whether it is from the
built-in interface or another:

- A **query** reads the game and returns a new table: `partner.status()`, `bag.slot(3)`, `clock.now()`. Changing that
  table changes nothing in the game.
- An **action** asks the game for something: `bag.use(3)`, `options.set("digital_time", false)`. It checks its
  arguments and returns `true`, or `false` and why; the game checks it again and answers with an event.
- An **event** arrives at the functions the document registers with `hooks.on("bag.changed", function)`. The function
  receives a table with `version` (that of the event's table), `name` (the setting that changed) and `value`, and the
  document. `hooks.off` removes it; a document registers at most 64. Events also arrive at hidden documents: a screen
  that only draws while it is visible checks with `ui.is_visible(document_name)`.

The namespaces live in `ui/api/<namespace>.lua` of the game pack and are loaded once, before any document. What the
"Improvements" that are turned off hide is also hidden here: `partner.extras()` gives `nil` if the player has turned
off the status extras.

## Layout

A screen that is laid out in two ways asks which one the skin wants with `ui.layout("option")`, which gives the value
the skin sets for that option on that screen or `nil` (`skin.yaml`, `layout:`; see [skins](skins.md)). Scripts do not
ask for the skin's id (`ui.setting("ui_skin")`) or its classes to decide the arrangement.

## Ids and tiers

Besides its name, each entry has a stable numeric id, so that a UI written in another language, or one built for a
small console, can talk to the game without strings. `packages/content/packs/ui/contract.ids` keeps them: one line per
entry with its id, screen, kind and name. The file only grows. A new entry gets the next id, an entry the contract no
longer has stays in the file marked `retired`, and an id is never given to another entry. Moving an entry to another
screen counts as a new entry. Run `python3 packages/tooling/codegen/ui_contract.py ids` after changing the contract;
the build fails while the file is stale, and the CI's lint fails when a change drops a line or renumbers one.

A backend is told which screen to open by its index, which the same file keeps after the entries (`screen`, index,
name) and `dwe_ui_contract.h` and `ui_api.d.ts` give by name too. A screen whose entries belong to a namespace that
others use as well (the naming box reads `naming`) has no file of its own: it is in `screens:` of `contract.yaml`, with
what it shows and what it uses. The game may know a screen by an older name than the contract's
(`UiDesc::screenAliases`).

`packages/tooling/ci/contract_names.py`, part of the lint, reads the names the game's sources publish and the
interfaces' scripts read or send, and fails on each one without a row in the contract: without one a setting has no id,
and a backend other than the documents' never gets it. `contract_names.yaml`, next to it, lists the few names that stay
out, each with its reason. A placeholder is a whole part between dots.

The build writes the contract as C data next to `CommandId.hpp`: `dwe_ui_contract.h` with an `EntryId` per entry
(`EntryId.hpp` for C++), the key type (an entry and up to three placeholder indices), one descriptor per entry (kind,
value, index bounds, rate, screen, tiers) and a hash of everything a backend relies on. The key and descriptor types
are fixed in `packages/ui_backend/include/dwe_ui_types.h`, which the header includes. A UI built for another hash
must not start. `ui_contract.py ts` writes the same names, value types and ids for TypeScript in
`packages/content/schemas/ui_api/ui_api.d.ts`.

An entry can say more than its value, and all of it is optional:

| Field | Meaning |
|---|---|
| `id` | pins the id the entry already has in `contract.ids`; a different one fails |
| `index` | per placeholder: the highest `<n>`, an id set or `any` (`index: [8, bar_field]`) |
| `number`, `unit`, `min`, `max` | a Number as `int`, `real` (the default), `q16` or `q8` fixed point, in a unit such as `px`, `seconds` or `world`, within a range |
| `text`, `set`, `max` | a Text as a text `key`, an `enum` of a closed id set, an `asset`, or a `literal` (the default) of at most `max` bytes |
| `rate` | `frame`, `change` (the default) or `demand` (the default of queries and actions) |
| `tiers` | the platforms that answer it: `T0` (retro, fixed memory), `T1` (mobile and handheld), `T2` (desktop), `T3` (web) |
| `fields`, `max` | what a query or an action that gives a Table gives back (see [results](#results)) |

The id sets are at the top of `contract.yaml` (`id_sets`): closed lists of values, the names of a kind (`of: Option`),
or open sets the game fills at start with room for `max` of them (species, interfaces). A screen file may set the
`tiers` of all its entries; without it every entry is on all four, except queries and actions, which wait on T0 until
the game answers them there. The T0 build keeps only its entries, packed in 8 bytes each and without names:
`ui_contract.py size` prints the table's size for both profiles.

## Results {#results}

Every query and action whose value is `Table` says what the table holds, so an editor completes it and a UI in another
language reads it without guessing:

```yaml
  - kind: Query
    name: "partner.techniques"
    value: Table
    max: 3
    fields: [slot:int, name:key, mp:int, target?.x:real, target?.y:real, marks*4:bool]
```

A field is a name and a type: `bool`, `int`, `real`, `text`, `key` (a text key), `asset`, `any`, or a closed id set. A
dot goes into a table of its own (`target.x`). After a name, `*4` is a list of at most 4, `*any` a list with no stated
limit and `*0-4` a list whose first index is 0, and `?` says it may be missing. `max` on the entry makes the result a
list of rows. A result that can be `nil` ends in `?` in its signature.

The Lua definitions (`ui_api.d.lua`) get a class per result, `ui_api.d.ts` an interface, and the C data one
`dwe_ui_result` with its `dwe_ui_result_field`s; there every event has one too (`version`, `name`, `value`). The names
and types are in the contract's hash. A test asks the game's adapters every query, with the settings empty and full, and
compares what comes back.

## Versions

The interface API carries its own version, apart from the [Lua API](lua-api.md): a minor version adds names, a major
one removes some or changes what they mean. While it is 0.x it describes what the screens use today and may move
between game versions.

| Version | Changes |
|---|---|
| 0.77.0 | The card table has live creatures: `card_duel.side.<n>.figure` (the picture, empty when the painted one stays) with `.left`, `.top`, `.width` and `.height`, the actions `figures_ready` and `figure:<event>:<side>:<milliseconds>`, and the option `card_figures` |
| 0.76.0 | The command `coop_trade_ask` asks the nearest co-op player in reach for a trade, so the hint on that player's tag can be pressed |
| 0.74.0 | The minimap tells where the way out beside the player leads: `field.minimap().exit` (a text key, or nil) from the setting `hud.minimap_exit`; the event `field.minimap` comes when it changes. The document may have the layers `minimap-doors`, `minimap-talkers` and `minimap-shops` |
| 0.73.0 | The card duel teaches: `card_duel.lesson.*`, `card_duel.guide` and `card_duel.guide.<n>.*`, the view `guide`, the menu entry 3 (How to play, after the action `guide_ready`) and, in the hub, `card_duel_hub.new` and the actions `lesson` and `help`. The option `card_motion` (`normal`, `fast` or `off`): how the cards move on the table. The command `card_sound`: the sound of a card that moves, by its name in `duel/sounds`. The report `card_duel.fingers`: `own` when the table has every button a finger needs, so the touch buttons hide over it |
| 0.72.0 | The calendar: the screen `calendar` with a setting for each day (`calendar.day.<n>.cups`) and each cup (`calendar.cup.<n>.*`: its state, name, grade, banner and what it still asks for), the cup the player signed up for and until when, and `calendar.revision`, which goes up when any of them changes. The option `reduced_motion`: the decorative motion of the screens stands still |
| 0.71.0 | The developer menu in one window: its settings for the day, the hour and the game's values (`dev_menu.*`, with `dev_menu.revision`) and its command `dev_menu_filter`, which searches a list |
| 0.70.0 | The controls page: the screen `controls` with its settings (`controls.*`) and commands (`controls_open`, `controls_done`, `controls_capture`, `controls_capture_cancel`, `controls_swap`, `controls_reset`, `controls_reset_all`), and `control:<name>` as a prompt's action, which draws that key or button whatever the device in use. The care menu's rows name the item they spend at once (`hud.care.<n>.slot`, `.item`, `.item_count`), and `dwe.care()` gives them. In the [C interface](https://github.com/Indie-Modding-Games/dw-engine/blob/main/packages/ui_backend/README.md) (1.7), `controls_revision` says when the player changed a control |
| 0.69.0 | Species that another player lacks: in the online room `online.current.species`, `online.current.start_anyway`, the fields `species`, `start_anyway` and `start_key` of `online.room()` and the notice `species_gap`; in versus the setting `versus.error_species` and the field `species` of `versus.error()` |
| 0.68.0 | The option `nature_volume` (0 to 10, 7 by default): the volume of the [ambience of the maps](../modules/game/ambience.md), and `island_nature` (on by default): whether the original's maps have it too |
| 0.67.0 | The options `living_maps` and `camera_depth`: what moves on the maps drawn in layers, and their depth as the camera moves |
| 0.66.0 | The deck builder of the card duels: the screen `card_deck` with its settings (`card_deck.*`) and its command `card_deck_action`. The pack shop puts a card in the deck: `card_market.deck`, `card_market.card.<n>.in_deck`, the action `deck` and the note `in_deck` |
| 0.65.0 | The pause box has entries of its own: its argument `options`, whether the options can open from this pause (not in a battle, a script or a scene). `options.list()` no longer gives the 26 options that everyone has on; `options.list("developer")` does, for the developer menu. The safe area of a phone: `safe_area.left`, `safe_area.top`, `safe_area.right` and `safe_area.bottom`, in pixels |
| 0.64.0 | The world map: the settings of the new screen (`world_map.level`, `label.<n>`, `badge.<n>`, `plate`, `card`, `way.<n>`, `route`, `filter.<n>`, `search_*`...), six commands (`world_map_tool`, `world_map_level`, `world_map_filter`, `world_map_way`, `world_map_result`, `world_map_player`) and three reports with which a skin tells the game its colours, its names' widths and where its panels are ([how it works](../modules/apps/game.md#world-map)). All that the map published before stays. `Element:text_width` measures a text in its font |
| 0.63.0 | Classic or Retail: `options.style()` and `options.set_style(style)` over the style group, whose options have a `classic` and a `retail` value in `options.list()`; `options.follows_host(name)`: whether the co-op host sets the option (`options.host.<name>`); the options `map_art` and `item_art`; the `styles` notice of `software_notice` |
| 0.62.0 | The shop of card packs (`card_market.*`) with a row and an id for each setting, and its command `card_market_action`; the option `card_shop`; `options.available(name)`: whether the content an option switches is installed (`options.available.<name>`) |
| 0.61.0 | `ui.frames()`: the frames drawn so far, so a timed page counts only the time it was on screen; the card table (`card_duel.*`) with a row and an id for each setting |
| 0.60.0 | `title.hour`: the hour of the player's computer as the title shows (0 to 23), for a first screen that follows the time of day |
| 0.59.0 | Every screen the game shows has its own in the contract, with its index in `contract.ids`: also the 12 whose entries are a namespace's (`story_textbox`, `naming_box`, `pause_box`, `panel_home`, `care_hud`, `care_achievements`, `bug_report` and the five online ones). `save_slots` declares its `fresh` argument. `options.value_of` also takes an option's name. A backend of the C header gets screen arguments, event fields, query answers and actions by the contract's keys, and text keys, enums, assets and whole numbers as such when it asks for them ([answers](../architecture/modules.md#ui-answers)) |
| 0.57.0 | The settings the classic interface already read without a row are in the contract, with an id each: the shops, the trades, the co-op lobby, the save slots and the save machine, the title and the new game, the item keeper, the discard box, the jukebox, the collections' rows, the world map, the training boxes, the curling, the cup registration and its bracket, the fishing, the egg box, the numbers on the field and the developer menu |
| 0.56.0 | Every query that gives a table says its fields in the contract ([results](#results)), with a class each in the Lua definitions and an interface in TypeScript; `bag.slot()` gives `care`, as the contract already said |
| 0.55.0 | The player page's tool slots as data: `player.tools()` (id, owned, sprite, icon, icon_rect, gauge, gauge_full) from the settings `player.tool.count` and `player.tool.<n>.<id>`; more than four tools page by four; the poop kit's field hint in `carer.state()` (`hint`, `hint_x`, `hint_y`, `hint_angle`; settings `poop_care.hint*`) and the `scoop` action's glyph for `set_prompt`; the Carer entry of `pause_menu` (class `has-top-row` on the panel in the original's grid) that opens `care_achievements` on its new `carer` section (level, next reward, clean streak and Master Carer medal), with `carer.next_reward()`, `streak` and `streak_next` in `carer.state()` (settings `poop_care.streak*` and `poop_care.next_reward.*`); each achievement's reward in `carer.achievements()` (`reward`; settings `poop_care.achievement.<n>.reward.*`); and `field.panels_shown()`, whether the field's status panels show (setting `hud.shown`) |
| 0.54.0 | `Element:pixel_ratio()`: the window's pixels in one dp, so a script can put a box on whole pixels (the HUD's need bubble keeps its shape as the partner walks) |
| 0.53.0 | The touch buttons' size and opacity and the screen's refresh rate: the options `touch_scale`, `touch_opacity` and `refresh_rate`, and the settings `touch.available` and `refresh_rate.available` that tell whether the run has touch buttons or a refresh rate to ask for |
| 0.52.0 | `ui.upper` and `ui.lower` take an optional language and write capitals as it does (Turkish İ and ı, Greek capitals without accents), and know Vietnamese letters |
| 0.49.0 | The `weather` namespace: `weather.battle()` gives the field's weather in the battle under way (`kind`, and the specialties it favours, `up`, and hinders, `down`, as text keys), from the settings `battle.weather.kind`, `battle.weather.up.<n>.name` and `battle.weather.down.<n>.name`; the `weather_effects` option |
| 0.50.0 | The settings `partner.weather.likes` and `partner.weather.dislikes`: the weather the partner's species likes and dislikes, for the status page (the `weather_effects` option) |
| 0.48.0 | The partner menu's `traits` page: the settings `partner.traits.on` (the ruleset has traits) and the list `partner.trait.<n>` with `id`, `name` and `description` (the text keys `trait_names.<id>` and `trait_descs.<id>`) and `species` (the form it comes from); the player page's `perks` tab: the settings `player.perks.on` (the ruleset has player level perks) and `player.perks.level.<n>` for levels 1 to 10, each a `key=value` list of the perks that level sets (text keys `pause_menu.perk.<key>`) |
| 0.51.0 | `partner.profile.level`, the partner's stage (1 Fresh to 6 Mega), and `evolution_notice.stage`, the new form's stage once the evolution scene draws it, for their stage badges, coloured from the skin's stage colour table (`.stage-<stage>` classes, see [skins](skins.md#stage-colours)) |
| 0.47.0 | `carer.achievements()` gives each achievement that counts something its `progress` and `goal` (nil for one without a counter), from the settings `poop_care.achievement.<n>.progress` and `poop_care.achievement.<n>.goal` (-1 for none); the `care_achievements` screen becomes a list with a detail card and sections |
| 0.46.0 | The `collections` screen joins the contract: its `collections.medals.*` and `collections.cups.*` settings, the `page` argument and the `collections.cup_filter` report. Opened from the arena counter (`counter` argument), confirm sends `collections_enter_cup` with the cup's id (`collections.cup.<n>.id`) and the counter's refusal comes back as the `collections.notice` text key, with `collections.notice_count` bumped each time. The `collections.medal` report names the held base medal the game turns in 3D in the medal card |
| 0.45.0 | Damage arrows: `battle.numbers()` gives each number an `advantage` (2 and 1 for an advantage, -1 and -2 for a disadvantage, 0 for none or with the new `damage_arrows` option off), from `battle.damage.advantages`. The `wild_evolution` option ([battle](../modules/game/battle.md#ruleset-extras)). The versus strip's added specialty icons: `versus.f.<n>.menu.<n>.icon_image` and `icon_images` in `versus.fighters()` |
| 0.44.0 | The techniques packs add: `partner.technique.pages` (the grid's pages of 56 cells; cells 56 onwards hold them), `partner.technique.row.<n>.special` (each row's specialty past the first page) and `partner.specialty.<n>.name` / `icon` (a ruleset's added specialties); `battle.menu.<n>.icon_image` and `icon_image` in `battle.commands()`: an added specialty's icon |
| 0.43.0 | `player.city.ids`: the City tab's residents by species id, so a roster's pack species finds its chart cell by id |
| 0.42.0 | `options.value_of(option, value)`: the value an option takes for a published value, by its rules as `options.list()` gives them, the rules `options.get` applies; a screen that lists rows of its own beside the game's options reads them alike |
| 0.41.0 | Every command the game's screens send joins the contract, each on its screen: the title (`main_menu`: `play`, `continue`, `erase`, `versus`, `title_options`, `title_skin_picker`, `title_landing`; `save_slots`, `new_game_mode`, `new_game_rules`, `new_game_randomizer`), the field's boxes (`sleep_menu`, `save_machine`, `egg_box`, `destination_choice`, `fishing_bait`, `world_map`), the shops (`shop_menu`, `shop_haggle`, `shop_job_rules`, `card_shop`, `merit_shop`, `item_keeper`, `jukebox`, `trade_menu`, `discard_menu`, `tournament_schedule`), the touch console's `ds_settings` and the hidden `dev_menu` (`dev_menu_run`, `dev_menu_close` and the switches `dev_tools` and `free_exploration`); the co-op lobby's `coop_open`, `coop_connect` and `coop_close`, the battle's `battle_throw` and the old `minimap_visible` option. An addon's `ui.send` now lets them through too. `ui/api/commands.lua` also names every option by its id in the `option_ids` table: `ui.send(option_ids.Vsync, true)` |
| 0.40.0 | The `bird_transport` screen joins the contract: its `bird.*` settings and the `bird_action` command. The `commands` table (`ui/api/commands.lua`, generated) names every command by its id: `ui.send(commands.BirdAction, "up")` |
| 0.39.0 | `set_prompt` takes `key:<name>` (`key:enter`, `key:backspace`): that key itself, on the keyboard only; `help_prompt` in `options.list()`: the action whose control `{key}` in the option's help names |
| 0.38.0 | `free_exploration` and `dev_tools` leave the `pause_menu` options: they are developer switches, in the hidden developer menu (Ctrl+Shift+F9); the `coop_duel` screen for friendly duels between co-op players, with its `coop_duel.*` settings and the commands `coop_duel_challenge`, `coop_duel_answer` and `coop_duel_cancel`; the `carer` namespace: the poop cleanup's bag, prompt and carer score in `carer.state()` with `prompt_x` and `prompt_y` (settings `poop_care.prompt_x` and `poop_care.prompt_y`: where on the window the pile or bin the prompt is for stands), its notices in `carer.notice()`, `carer.achievements()` and `carer.legacy()`, the events `carer.changed` and `carer.notice`, and the `care_hud` and `care_achievements` screens; the evolution's notices: the `evolution_notice` document with `evolution_notice.cancel`, `evolution_notice.fill` and `evolution_notice.life`; `partner.evolution.hours_left` and `partner.life_short` on the partner page; `evoreq.random` for the random eligible evolution; the options `hold_to_cancel_evolution`, `evolution_timer_info` and `random_eligible_evolution`; `hard` as a value of the `difficulty` option; the `battle_start_stance` setting (the Game tab's Starting stance option), and `battle.command` taking a stance during a Folder battle's opening; removed the options `choice_cancel_closes`, `fair_sickness_chance`, `fair_evolution_average`, `fair_move_forgetting`, `fair_card_stock` and `art_fixes`: those bugs of the original are always fixed |
| 0.37.0 | `helper` in `battle.state()`: a co-op guest whose partner is not in the fight, whose strip hints its cheer key |
| 0.36.0 | How the host's battle ended on a co-op guest's end box: `coop_battle.outcome` (victory, fled or defeat), which the `coop_battle` headline names instead of the battle's invitation |
| 0.35.0 | The ally a co-op guest's next item flies to: `battle.ally.<n>.throw_target` and `throw_target` in `battle.allies()` (the skins light that ally's card with the class `throw-target`), and `bag.throw_pick`, set while the bag is a guest's battle bag whose Q and E pick it (the bag shows that hint) |
| 0.34.0 | The graphics notice's reason: `software_notice.kind`, `software_notice.reason` and its values `software_notice.<value>` ([graphics diagnosis](../architecture/graphics-diagnosis.md)) |
| 0.33.0 | The Folder battle's order panel: `battle.folder()` and its `battle.folder.*` settings (the active order, its phase, the waiting orders, the target, each waiting order's foe, the defense bar and the break, the stance, the commit point, the foes' letters and which foes the orders aim at, the move that replaced an order), and the `battle_system` option and the `strip` skin layout option ([Folder battle](../architecture/folder-battle.md)); each co-op ally's current order (`order_key` in `battle.allies()`) |
| 0.32.0 | Software mode ([software mode](../architecture/software-mode.md)): the options `auto_quality`, `render_scale` and `frame_limit`, and the `software_notice` notice with the `software_mode` setting |
| 0.31.0 | The partner menu marks the partner's boosted technique (`partner.technique.<n>.boosted`, `partner.technique.choice.<n>.boosted`: its power and MP are already the boosted ones), and the `boosted_techniques` option arrives ([battle](../modules/game/battle.md#boosted-techniques)) |
| 0.30.0 | The field's need meters and danger alert: `partner.gauges()` (hunger, the toilet and tiredness as they build up: `hud.gauge.<n>.label`, `need`, `value`, `max` and `fill`), `field.dangers()` and its event `field.danger` (the marks over the wild monsters that would crush the partner: `hud.danger.<n>.visible`, `x`, `y` and `hud.danger.revision`), and the options `need_meters` and `danger_alert` |
| 0.29.0 | The `coop_battle` screen tells a player who cannot close the end box whom it waits on (`coop_battle.waiting`, the starter's `coop_battle.starter.name`, `name_key` and `number`) |
| 0.28.0 | Game variants: `options.variant()` names the variant of the game being played (its mode's name key, nil at the title) and `options.locked(name)` says whether that variant fixes an option (`options.variant` and `options.locked.<name>` settings); `options.set` refuses a fixed option ([game variants](../architecture/game-variants.md)) |
| 0.27.0 | The room shows the host's co-op difficulty before a guest readies (`online.current.coop_difficulty`, `online.room()` `coop_difficulty` and `coop_difficulty_key`), and the `coop_open_to_join` option arrives: whether a co-op game the player hosts takes new players once under way, applied at once to the room it hosts |
| 0.26.0 | Nine languages: the naming box turns pages of letters (`naming_box.pages`, `naming_box.page`, `naming_box.page_name`, `page` in `naming.state()`), and `ui.upper` and `ui.lower` know accented, Greek and Cyrillic letters |
| 0.25.0 | The co-op tag says when a player trains at the gym (`coop_hud.tag.training`, `coop_hud.tag.<n>.training`) |
| 0.24.0 | A game in progress takes players: the room list shows a game under way that has a seat as `in_progress` (`online.list()` rooms gain `in_progress`), the room says whether its game is under way and whether it takes new players (`online.current.in_progress`, `online.current.open_to_join`, `online.room()` `in_progress` and `open_to_join`), and the host opens or closes it to new players (`online.set_open_to_join`, `online_open_to_join`) |
| 0.23.0 | Every partner fights in a co-op battle: an ally's card counts down its revive (`battle.ally.<n>.revive_seconds`, `revive_seconds` in `battle.allies()`), and the `coop_battle` screen shows each fallen partner's countdown (`coop_battle.fighter.<n>.revive_seconds`) and lets the player pick the partner its items fly to (`coop_battle.target`, the `coop_battle_target` command). The `coop_difficulty` option arrives (off, standard or hard) |
| 0.22.0 | The `coop_trade` screen trades items between two co-op players: the phase (`coop_trade.phase`), the other player (`coop_trade.other.*`), this player's bag (`coop_trade.bag.<n>.*`), both offers (`coop_trade.own.<n>.*`, `coop_trade.their.<n>.*`) and both ready marks, with the commands `coop_trade_answer`, `coop_trade_add`, `coop_trade_take`, `coop_trade_confirm` and `coop_trade_cancel`. The `coop_hud` tag says when the other player can be asked (`coop_hud.tag.trade`) |
| 0.21.0 | Rooms of up to four players: each member says when its seat is taken while its connection is still being set up (`online.member.<n>.arriving`), and the co-op HUD shows a tag over each of the other players (`coop_hud.tag.<n>.*` for the second and third) |
| 0.20.0 | Both partners fight in a co-op battle: the battle screen lists the other players' partners fighting beside this player's (`battle.ally.<n>.*`, `battle.allies()`), and its partner, strip, finisher and bag are this player's own. The `coop_battle` screen gains the role `ally`, the fighters' MP, side and whether one is this player's (`coop_battle.fighter.<n>.mp`, `.max_mp`, `.side`, `.mine`); orders and items go to this player's own partner |
| 0.19.0 | The `coop_battle` screen shows the host's battle on a co-op guest's screen: its role (`coop_battle.role`), phase, the fighters' life (`coop_battle.fighter.<n>.*`), the starter's orders (`coop_battle.order.<n>.*`) and the items of its own bag it can throw (`coop_battle.item.<n>.*`), with the commands `coop_battle_order`, `coop_battle_cheer`, `coop_battle_item` and `coop_battle_close` |
| 0.18.0 | Rooms show real data: `online.room()` follows the room's phase as the network keeps it (open, connected, ready, playing, closed), and a guest sees the host's name. Listed rooms carry the host's name and mode, rooms already playing leave the list, and the list can say it was refreshed too often (`list_limit`). The online profile's relay only (`online.profile().relay_only`, `online.set_relay_only(on)`, command `online_profile_relay`) connects rooms through the server's relay so the other player never learns this machine's address. New errors: `server_refused`, `no_relay`, `list_limit` (online) and `versus.error.refused`, `versus.error.no_relay` |
| 0.17.0 | The `online` namespace arrives: the public room list (`online.list()`), the room the player is in (`online.room()`), the modes (`online.modes()`) and the screens' state (`online.state()`), with their steps (`online.host`, `online.join`, `online.join_by_code`, `online.quick_match`, `online.set_ready`, `online.start`, `online.leave`...) and the `online.changed` event. The room steps are the co-op lobby's commands (`coop_host`, `coop_join` with a code, `coop_ready`, `coop_start`). The player's online profile (`online.profile()`, `online.icons()`, `online.save_name`, `online.set_icon`) and `online.retry` after a failure. The new screens `online_hub`, `online_profile`, `online_status`, `online_rooms` and `online_room` only read through it. The `coop_hud` screen shows the co-op game's tag over the other player (`coop_hud.tag.*`) and its notices (`coop_hud.notice.*`) |
| 0.16.0 | The improved shop job: the bar gains `shop_job.top`, `shop_job.bonus`, `shop_job.bonus_icon`, `shop_job.bonus_icon_rect`, `shop_job.tier` and `shop_job.improved` (also in `field.shop_job()`), and the `shop_job_rules` command (the ? button that opens the rules panel). The `shop_job_mode` option arrives. The new screens `shop_haggle` and `shop_job_rules` are described in the [job's reference](../reference/shop-job.md#interface) |
| 0.15.0 | The `story` namespaces arrive (the story's text box: `story.textbox()`, `story.choice()`, `story.input()`; the actions `story.advance`, `story.choose` and `story.cancel`; the events `story.changed`, `story.text` and `story.input`), `dialog` (the save dialog: `dialog.state()`, `dialog.options()`, `dialog.answer`, `dialog.cancel`, the event `dialog.changed`) and `naming` (the name box: `naming.state()`, `naming.cell`, `naming.write`, `naming.erase`, `naming.accept`, the event `naming.changed`). New settings `story_textbox.speaker`, `speaker_kind`, `options`, `first_option`, `input` and `page`, and the commands `story_advance`, `story_choose`, `story_cancel`, `naming_write`, `naming_erase` and `naming_accept`. The `story_textbox`, `dialog` and `naming_box` screens only read through them. An addon only sends them while its box is waiting for the player |
| 0.14.0 | The `battle` namespace arrives: the battle state, the fighters, the command strip, the finisher, the opening, the numbers, the enemies' bars, the shout, the end box and what a cup battle shows (`battle.match()`), with its actions (`battle.command`, `battle.charge`, `battle.open_bag`, `battle.close_bag`, `battle.close`, `battle.end_count`, `battle.end_counted`) and events (`battle.started`, `battle.ended`, `battle.phase`, `battle.changed`...). The `battle` and `tournament_match` screens only read through it. The `versus` namespace arrives: each view of online versus (`versus.state()`, `versus.setup()`, `versus.lineup()`, `versus.fighters()`, `versus.score()`...), its steps (`versus.step`, `versus.pick`) and its event (`versus.changed`); the `versus` screen only reads through it and through `battle.intro()`. An addon only sends the battle commands at their moment: those of the battle in the `fight` phase, closing the bag with the bag open and those of the end box in the `end` phase |
| 0.13.0 | The `battle` screen arrives with the command strip (`battle.menu.<n>.*`, with `mp_cost`, the MP each technique costs), the fighters' bars and what the battle sends back |
| 0.12.0 | The notices enter the contract: `pause_box`, `field_item_notice`, `award_notice`, `fishing_notice`, `save_indicator`, `money_box`, `lives_box` and `ui_notice`, with their settings and commands |
| 0.11.0 | Plugins (addons of type `plugin`, [interfaces](ui-addons.md)): documents on top of any interface. Option `ui_plugins` and setting `ui_plugins.count` |
| 0.10.0 | Interface addons ([interfaces](ui-addons.md)): `ui_addon`, `ui_addons`, `ui_addon.name.<id>`, `ui_addon.safe`, `ui_addon.problem` and `ui_addon_reload`; the `ui_notice` notice. An addon's `ui.send` only lets the contract's commands and options through |
| 0.9.0 | The engine's own API (`ui`, `hooks`, `t`, `document_name`, the `on_*` handlers and the methods of elements and events) enters the contract as functions. Definitions for the Lua server are generated in `packages/content/schemas/ui_api/ui_api.d.lua` |
| 0.8.0 | Screens: the game asks for a screen and the active interface decides which document shows it. The default interface is described in `ui/addon.yaml` of the game pack |
| 0.7.0 | States arrive (`ui.report`): the menus tell the game which 3D portrait to draw (`pause_menu.portrait`, `pause_menu.medal`, `partner_menu.portrait`) instead of the game reading their classes |
| 0.6.0 | The `clock`, `field`, `partner`, `bag`, `player` and `options` namespaces arrive with their queries, actions and events, and `hooks.on`/`hooks.off`. The HUD and the menu options already read through them |
| 0.5.0 | The HUD reads its rules from the game: `hud.clock.night`, `hud.clock.phase` and `hud.meter.<n>.mood`. Its script is split into `presenter.lua` (what it shows) and `view.lua` (how it draws it) |
| 0.4.0 | The `skin_picker` screen arrives, the first-startup box that asks for the skin: `ui_skin`, `ui_skin_preview` and `skin_picker_done` |
| 0.3.0 | The arguments of `ui.show` and `on_show(document, args)` arrive. `pause_menu.start_entry` goes away: the partner menu passes `entry` to the pause menu on returning |
| 0.2.0 | `ui.layout` arrives. `pause_menu.evolutions` and `open_evolutions` go away, the partner menu's evolutions tab that no skin uses any more, and the partner menu's `ui_skin` option, which now asks for its layout |
| 0.1.0 | The list of what the HUD, the pause menu and the partner menu use today |

The list comes from `packages/content/packs/ui/contract.yaml` and its screen files, from which `packages/tooling/codegen/ui_contract.py` generates the game's table, its command ids and `ui/api/commands.lua`. A test compares it with
`packages/content/schemas/ui_api/ui_api.json` (the same list for tools and editors, from which this site makes the tables below)
and with what each screen's scripts read and send; `DWE_WRITE_API_DOC=1` when running the game's tests rewrites the JSON. It covers every screen of
the game. A screen that only uses another one's entries, such as the story's text box, has no table of its own: the
first table of the reference says whose it uses.

## Reference

<!--@include: ../.vitepress/lists/ui-api.en.md-->
