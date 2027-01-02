# battle

::: tip In short
How a battle works and why, in two minutes: [The two battle systems](../../how/battle.md). This page is the detail; the comparison with the original, rule by rule, is in [battle: compared with the original](battle-parity.md).
:::

The battle rules (`dwe::game::battle`, `game` layer) as a deterministic, screenless simulation: the loop
at 20 frames per second, commands, obedience, the partner's and enemies' AI, techniques, damage, blocking
and counterattack, status effects, the finisher, the end of the battle and its consequences, rewards,
technique learning, and enemies that join. The rules are in the
[reference sheet](../../reference/battle.md). The redesign is specified in [Combat
system design](../../architecture/combat-design.md) and plays as the **Folder** battle system next to the original's
**Classic** one, behind the internal `BattleSystem` interface ([Battle systems](../../architecture/folder-battle.md)).
The sources are grouped by feature: `core/`, `rules/`, `mechanics/` (what both systems share), `classic/` and `folder/`
([layout](../../architecture/folder-battle.md#architecture)).

It knows nothing about the partner or saves: it does not include `packages/game/partner` or `packages/game/save`. It receives `Combatant` (declared here)
and the partner's condition, and returns a `BattleResult` that the session applies. It has no state to save: a battle
starts and ends within one session. The numbers come from the ruleset's `battle` section, and the decisions (AI,
damage, obedience) are named strategies.

## Usage

```cpp
namespace battle = dwe::game::battle;

// When loading the ruleset and the tables.
auto rules = battle::readBattleRules(store->current());                // `battle` section
auto moves = battle::MoveCatalog::build(moveTable, *rules);
auto strategies = battle::createStrategies(battleSection);             // partner_ai, enemy_ai, damage, obedience

// When a battle starts.
battle::BattleSetup setup{.partner = partnerCombatant, .condition = {...}, .enemies = {...}, ...};
setup.kind = battle::BattleKind::Arena;                                // the session reads it in the result
setup.recruitOnVictory = "resident_id";                                 // recruitment battle
auto fight = battle::Battle::start(std::move(setup), *rules, *moves, std::move(*strategies), seed);

// Every frame (or advance(seconds) with real time).
fight->command(battle::Command::Attack);                               // error if it is not in the menu
fight->pressFinisherCharge();
for (const battle::BattleEvent& event : fight->step()) { /* animate, play sound, show */ }
if (fight->finished()) {
    const battle::BattleResult& result = *fight->result();             // the session applies care, bits, items...
}

// Enemies that join after the battle, and screenless simulation.
auto joins = battle::rollJoiningEnemies(*rules, {.partnerType = ..., .inventory = ..., .scripted = false}, types, random);
battle::WinRates rates = battle::runBattles(setup, *rules, *moves, factory, {.count = 1000, .firstSeed = 1});
```

- **Positions:** all battle positions (`Point`) are in world axes, the field's (`assets::toWorldPosition`).
  The conversion from data to world happens only once, at the boundary between field and battle (`mapBattleRequest`): each
  enemy starts where its NPC is on the field (`enemyFromMap`), the tamer and the partner where they are, and what a
  defeated enemy drops lands where it ended up.
- **Tamer inputs:** `command`, `pressFinisherCharge` and the bag: `openBag`, `closeBag` and `throwItem`, which throws
  a `ThrownItem` (`items.hpp`: healing, revive, cure statuses, protection and discs) that reaches the partner after the
  frames of `battle.item_throw`. The session builds the `ThrownItem` from the effect of the inventory item
  (`BattleAdapter::throwItem`). The direct effects (`restorePartner`, `curePartnerStatus`, `protectPartner`,
  `revivePartner`) remain for tools. Their events come out on the next `step`.
- **Events:** `BattleEvent` with `EventKind`, the fighter, the other one, the technique, an amount, the status and the command.
  The events of a `step` are valid until the next call.
- **Texts:** only localization keys (`text_keys.hpp`: `battle.command.<command>`, result, statuses, item
  obtained, technique learned, injury, bits, countdown).
- **What the session does:** apply `BattleResult` (stats with their caps, care, food, lives, item loss,
  minutes, crossed hour), save, autosave according to `kind` and `recruitJoined`, and register `checkBattleSection` in
  the app's section checks.

To measure balance without writing code: `dwe-sim --scenario battle --param partner=<species> --param
enemies=<species>` ([Simulations](../../guides/simulations.md)).

## Data

- `packages/content/packs/game/rules/original/battle.yaml`: the `battle` section with every number cited from the decomp, the
  strategies and the quirks (`quirks:`). Its schema is `packages/content/schemas/ruleset_battle.schema.json`.
- The technique table (`assets::MoveTable`, from the user's disc) gives power, MP, range, distance,
  specialty, status and learning probabilities; no species, technique or item table goes into git.
- The battle clock is its own: frame 1 at the start, 20 per second (`FramesPerSecond`); the game clock is
  stopped and then advances `elapsedMinutes`.

## Boosted techniques

An engine improvement, not in the original: every species has one technique it is better at as a partner. The pick
is a technique the species can learn in the original, of its own element or theme and never its finisher.

- **Rules.** The ruleset's `boosted_moves` section (`packages/content/packs/game/rules/original/boosted_moves.yaml`, schema
  `ruleset_boosted_moves`) holds the multipliers and the pick table: `power_percent: 125` (power +25%, rounded down)
  and `mp_cost_percent: 75` (MP cost -25%, rounded up, never 0 when the technique costs MP; `boostedPower` and
  `boostedMpCost` in `boosted_moves.hpp`). The cost is the one the battle and the menu show (the table's times 3); the
  partner's brain discount applies after it, as for any technique. A ruleset that extends the original inherits it.
- **Who.** Only the partner, only once it knows the technique (learning is unchanged), and only while the
  `boosted_techniques` gameplay option is on (on by default). `BattleTables::read` makes the boosted copy of
  each pick in the catalog (`MoveCatalog::addBoosted`, from the species' own `partner_moves` variant when it has one);
  `BattlePartnerForms::boost` puts it in the partner's `Combatant::moveVariants`, so damage, MP, the speed reserve and the
  AI all use it. Enemies, bosses and every fighter that is not someone's partner never get it. A pick the species
  cannot learn with the ruleset's table is left out: the character models at the end of the table only learn theirs
  with every species as a partner (`todas`), which copies them a move row.
- **Online.** Co-op battles run on the host's simulation, so the host's option and table apply to every player's
  partner. In versus the host's option travels in `SeriesSetup` (`boostedMoves`, protocol 3) and both peers build
  the fighters with it, so the lockstep stays in sync; a fighter is boosted when it equips the technique.
- **Vanilla.** Classic Enhanced fixes the option off ([game variants](../../architecture/game-variants.md)).
- **Menu.** The partner's Tech tab shows the boosted power in red with a small arrow up and the MP in light blue with
  a small arrow down, in the table and in the data box, and a small red arrow up over the technique's cell in the grid
  (`partner.technique.<n>.boosted`, `partner.technique.choice.<n>.boosted`; UI API 0.31.0).

| Species | Boosted technique | Why |
|---|---|---|
| Agumon (`agum`) | Spit Fire (`spit_fire`) | The small fire breath it is known for |
| Betamon (`beta`) | Electric Cloud (`electric_cloud`) | An electric amphibian, like its Electric Shock |
| Greymon (`grey`) | Magma Bomb (`magma_bomb`) | Big fire blasts, like its Mega Flame |
| Devimon (`devi`) | Megaton Punch (`megaton_punch`) | Strikes with its long clawed arms |
| Airdramon (`aird`) | Hurricane (`hurricane`) | A dragon of the winds |
| Tyrannomon (`tyra`) | Red Inferno (`red_inferno`) | A dinosaur that breathes fire |
| Meramon (`mera`) | Fire Tower (`fire_tower`) | A body made of flame |
| Seadramon (`sead`) | Winter Blast (`winter_blast`) | A sea serpent of ice, like its Ice Blast |
| Numemon (`nume`) | Poop Spd Toss (`poop_spd_toss`) | The filth thrower everyone knows |
| MetalGreymon (`mtgr`) | Power Crane (`power_crane`) | Its metal claw arm |
| Mamemon (`mame`) | Megaton Punch (`megaton_punch`) | Small but hits hard |
| Monzaemon (`monz`) | Confused Storm (`confused_storm`) | Its charm leaves foes confused |
| Gabumon (`gabu`) | Fire Tower (`fire_tower`) | Its blue flame, rising in a column |
| Elecmon (`elec`) | Static Elect (`static_elect`) | A body that crackles with static |
| Kabuterimon (`kabu`) | Danger Sting (`danger_sting`) | Charges with its horn |
| Angemon (`ange`) | Megalo Spark (`megalo_spark`) | Holy light in a burst |
| Birdramon (`bird`) | Meltdown (`meltdown`) | Rains fire from the sky |
| Garurumon (`garu`) | Giga Freeze (`giga_freeze`) | Icy fangs, like its Howling Blaster |
| Frigimon (`yuki`) | Ice Statue (`ice_statue`) | A snowman that freezes foes solid |
| Whamon (`hoee`) | Aurora Freeze (`aurora_freeze`) | A whale of the polar seas |
| Vegiemon (`vegi`) | Green Trap (`green_trap`) | A plant that binds with its vines |
| SkullGreymon (`skul`) | Buster Dive (`buster_dive`) | A reckless skeleton charge |
| MetalMamemon (`mtma`) | Metal Sprinter (`metal_sprinter`) | A metal body that rushes in |
| Vademon (`veda`) | DG Dimension (`dg_dimension`) | An alien from another dimension |
| Patamon (`pata`) | Wind Cutter (`wind_cutter`) | Flies on its ears and cuts the air |
| Kunemon (`kune`) | Danger Sting (`danger_sting`) | An insect larva with a stinger, its own nature element |
| Unimon (`unim`) | Wind Cutter (`wind_cutter`) | A winged horse of the air |
| Ogremon (`ogre`) | Megaton Punch (`megaton_punch`) | Swings its bone club |
| Shellmon (`shel`) | Water Blit (`water_blit`) | A shell that shoots water, like its Hydro Pressure |
| Centarumon (`cent`) | Heat Laser (`heat_laser`) | Fires from its arm cannon, like its Solar Ray |
| Bakemon (`bake`) | Winter Blast (`winter_blast`) | The chill of a ghost |
| Drimogemon (`dori`) | Buster Dive (`buster_dive`) | Dives in with its drill |
| Sukamon (`scum`) | Big Poop Toss (`big_poop_toss`) | A heap of filth that throws big |
| Andromon (`andr`) | Pulse Laser (`pulse_laser`) | An android that fires lasers |
| Giromon (`giro`) | All Range Beam (`all_range_beam`) | A bomb machine that blasts all around |
| Etemon (`etem`) | Tremar (`tremar`) | Stomps the stage |
| Biyomon (`piyo`) | Confused Storm (`confused_storm`) | A bird of whirlwinds, like its Spiral Twister |
| Palmon (`palm`) | Poison Claw (`poison_claw`) | A plant with poisonous vine claws |
| Monochromon (`mono`) | Tremar (`tremar`) | A horned dinosaur that stampedes |
| Leomon (`leom`) | Dynamite Kick (`dynamite_kick`) | A martial artist |
| Coelamon (`sira`) | Ice Needle (`ice_needle`) | A fish that darts in cold water |
| Kokatorimon (`coca`) | Spinning Shot (`spinning_shot`) | A bird that spins at its foe |
| Kuwagamon (`kuwa`) | Poison Claw (`poison_claw`) | Cuts with its pincers |
| Mojyamon (`moja`) | Winter Blast (`winter_blast`) | A yeti of the blizzard |
| Nanimon (`nani`) | Odor Spray (`odor_spray`) | A stinking brawler of filth |
| Megadramon (`mgdr`) | Delete Program (`delete_program`) | A cyborg dragon that spreads a virus |
| Piximon (`picc`) | Bug (`bug`) | A fairy of the nature element |
| Digitamamon (`digi`) | Inifinity Burn (`inifinity_burn`) | An egg of endless fire |
| Penguinmon (`penm`) | Ice Needle (`ice_needle`) | A penguin of the ice |
| Ninjamon (`igam`) | Danger Sting (`danger_sting`) | Throws ninja needles |
| Phoenixmon (`houo`) | Prominence Beam (`prominence_beam`) | A phoenix of fire |
| H-Kabuterimon (`hkab`) | Bug (`bug`) | A giant beetle |
| MegaSeadramon (`mgsd`) | Aurora Freeze (`aurora_freeze`) | A great serpent of the polar seas |
| Panjyamon (`panj`) | Sonic Jab (`sonic_jab`) | Quick punches of an ice-born warrior |
| Gigadramon (`ggdr`) | Reverse Prog (`reverse_prog`) | A cyborg dragon that rewrites its foe |
| MetalEtemon (`mtet`) | Thunder Justice (`thunder_justice`) | A metal star with a thunderous show |
| Myotismon (`vand`) | Hurricane (`hurricane`) | Sends its swarm of bats |
| Yanmamon (`yanm`) | Spinning Shot (`spinning_shot`) | A dragonfly darting through the air |
| Gotsumon (`gotu`) | Tremar (`tremar`) | A rock body that shakes the ground |
| Flarerizamon (`flar`) | Magma Bomb (`magma_bomb`) | A lizard wrapped in flames |
| WaruMonzaemon (`waru`) | Megaton Punch (`megaton_punch`) | A dark bear with heavy blows |
| SnowAgumon (`ykag`) | Winter Blast (`winter_blast`) | A snowy breath instead of fire |
| Hyogamon (`hyog`) | Giga Freeze (`giga_freeze`) | An ogre of the ice |
| PlatinumSukamon (`pcsc`) | Rnd Spd Toss (`rnd_spd_toss`) | A shiny heap that throws in a hurry |
| Dokunemon (`doku`) | Poison Powder (`poison_powder`) | A poisonous larva |
| ShimaUnimon (`sima`) | Electric Cloud (`electric_cloud`) | A striped horse of thunder clouds |
| Tankmon (`tank`) | Red Inferno (`red_inferno`) | A tank that fires flames |
| RedVegiemon (`redv`) | Poison Powder (`poison_powder`) | A poisonous plant |
| J-Mojyamon (`jmoj`) | Dynamite Kick (`dynamite_kick`) | A strong yeti that fights up close |
| NiseDrimogemon (`nise`) | Tremar (`tremar`) | A fake mole that shakes the ground |
| Goburimon (`gobr`) | Megaton Punch (`megaton_punch`) | Swings its club |
| MudFrigimon (`tuti`) | Sonic Jab (`sonic_jab`) | A muddy snowman that fights up close |
| Psychemon (`psyc`) | Dynamite Kick (`dynamite_kick`) | A fighter of quick kicks |
| ModokiBetamon (`modo`) | Water Blit (`water_blit`) | A water amphibian of the ice element |
| ToyAgumon (`toya`) | Heat Laser (`heat_laser`) | A toy blaster of fire |
| Piddomon (`pidd`) | Spinning Shot (`spinning_shot`) | An angel bird that spins in flight |
| Aruraumon (`arur`) | Charm Perfume (`charm_perfume`) | A flower that fights with its scent |
| Geremon (`gere`) | Poop Rnd Toss (`poop_rnd_toss`) | A filth thrower with wild aim |
| Vermilimon (`varm`) | Meltdown (`meltdown`) | A volcano dinosaur |
| Fugamon (`fuga`) | Hurricane (`hurricane`) | An ogre of the wind |
| Tekkamon (`tkka`) | Reverse Prog (`reverse_prog`) | A machine ninja |
| MoriShellmon (`mris`) | Charm Perfume (`charm_perfume`) | A mossy forest shell |
| Guardromon (`gard`) | Power Crane (`power_crane`) | A guard robot with metal arms |
| Muchomon (`mcho`) | Poison Claw (`poison_claw`) | A bird of its own nature element |
| Icemon (`icem`) | Giga Freeze (`giga_freeze`) | A body of solid ice |
| Akatorimon (`akat`) | Wind Cutter (`wind_cutter`) | A fighting bird of the air |
| Tsukaimon (`tuka`) | Spinning Shot (`spinning_shot`) | A dark bat that dives in spins |
| Sharmamon (`sham`) | Magma Bomb (`magma_bomb`) | A goblin shaman of fire |
| ClearAgumon (`clea`) | Magma Bomb (`magma_bomb`) | A heavier fire than its look suggests |
| Weedmon (`zass`) | Green Trap (`green_trap`) | A weed that binds |
| IceDevimon (`icdv`) | Ice Statue (`ice_statue`) | A devil of ice |
| Darkrizamon (`dkrz`) | Red Inferno (`red_inferno`) | A dark fire lizard |
| SandYanmamon (`sndy`) | Hurricane (`hurricane`) | Raises sandstorms with its wings |
| SnowGoburimon (`sngb`) | Giga Freeze (`giga_freeze`) | A goblin of the snow |
| BlueMeramon (`blmr`) | Giga Freeze (`giga_freeze`) | A cold blue flame |
| Gururumon (`grur`) | Winter Blast (`winter_blast`) | A wolf of the snow |
| Saberdramon (`sabd`) | Wind Cutter (`wind_cutter`) | A bird with blade wings |
| Soulmon (`soul`) | Megalo Spark (`megalo_spark`) | A ghost of dark sparks |
| Rockmon (`gole`) | Ice Statue (`ice_statue`) | A rock of ice |
| Otamamon (`otam`) | Water Blit (`water_blit`) | A tadpole that shoots water |
| Gekomon (`geco`) | Water Blit (`water_blit`) | A frog that sprays water |
| Tentomon (`tent`) | Insect Plague (`insect_plague`) | A beetle that calls its swarm |
| WaruSeadramon (`wrse`) | Giga Freeze (`giga_freeze`) | A dark serpent of the cold sea |
| Meteormon (`inse`) | Magma Bomb (`magma_bomb`) | A burning rock, like a meteor |
| Machinedramon (`muge`) | All Range Beam (`all_range_beam`) | A war machine of cannons |
| Analogman (`anlg`) | Metal Sprinter (`metal_sprinter`) | A man of machines |
| Jijimon (`jiji`) | Pulse Laser (`pulse_laser`) | An old master with a hidden blast |
| Market Manager (`tens`) | Sonic Jab (`sonic_jab`) | A quick shopkeeper |
| ShogunGekomon (`tono`) | Megalo Spark (`megalo_spark`) | A shogun of thunder |
| King of Sukamon (`scud`) | Poop Rnd Toss (`poop_rnd_toss`) | A filth thrower with wild aim |
| Cherrymon (`jure`) | Charm Perfume (`charm_perfume`) | A tree in blossom |
| Hagurumon (`hagu`) | Megalo Spark (`megalo_spark`) | A gear that throws sparks |
| Tinmon (`brik`) | Tremar (`tremar`) | A heavy tin body that shakes the ground |
| Master Tyrannomon (`tirs`) | Prominence Beam (`prominence_beam`) | The master of fire breath |
| Brachiomon (`brak`) | Megaton Punch (`megaton_punch`) | A huge body that crushes |

## Hard difficulty

An engine improvement, not in the original: the solo Difficulty's Hard level ([game](../apps/game.md#difficulty))
sets the `enemy_difficulty` group of the battle rules, all neutral in the original ruleset (100 %, floor 0), so Normal
and Easy play the original's numbers. It follows the hard level of the dw1horizon mod (MIT,
`packages/content/packs/game/field/dw1horizon_license.txt`).

- **Stats:** `difficultyStats` (`enemy_difficulty.hpp`) multiplies each enemy's HP, offense, defense, speed and brains
  by their percent (rounded down; HP up to `hp_cap` 30000 and the others up to `stat_cap` 9999, or the enemy's own
  value if it is higher); MP stays. `Battle::create` builds the enemy with them, keeping the share of HP it starts with, and
  `startStats` keeps the enemy's own stats, which rewards and stat gains read.
- **Late-game step:** an enemy of more than `late.from_hp` (3500) HP first gets up to `late.hp_percent` (150 %) HP, in a
  straight line to `late.full_hp` (6500) and all of it from there; its floor rises with it to
  `late.damage_floor_percent` (20 %).
- **Floor:** an enemy's ordinary hit on the partner side does at least `damage_floor_percent` (15 %) of the same hit
  against defense 0, rounded up (`withDamageFloor`), in Classic (`OriginalDamage::damage`, the same variance roll for
  both) and Folder (`defendedDamageOf` of `defense.cpp`, hits the guard did not cover).
- **Finishers:** an enemy finisher's power is multiplied by `finisher_power_percent` (150 %).
- **Not touched:** versus, and fixed fights (`BattleSetup::scripted`: story bosses and the other set fights) unless
  `fixed_fights` is true. Co-op scaling (`scaleEnemies`) multiplies the difficulty's stats, not the enemy's own.
- A buff on a stat already above 999 no longer lowers it to the cap (`HitLanding.cpp`); in the original no enemy
  reaches that, so nothing changes there.

Balance probe (`difficulty_tests.cpp`, "hard balance probe", `--no-skip`): duels of the partner against one enemy, 40
seeds each, every fighter with 9999 MP; in Classic the partner gets the Attack command, in Folder it orders its shot
when it has the MP and its punch otherwise. Frames are battle frames (20 per second), averaged; a duel still going at
frame 20000 is stopped and counts as lost. Without commands or items the late Classic fights are long, and the
last Classic one on Hard only ends with the player's help, as in the mod.

| Partner vs enemy (HP / other stats) | System | Normal: wins, frames, HP left | Hard: wins, frames, HP left |
|---|---|---|---|
| 1000/300 vs 1000/300 | Classic | 100 %, 2178, 698 | 100 %, 2546, 540 |
| 1000/300 vs 1000/300 | Folder | 80 %, 423, 591 | 50 %, 454, 314 |
| 1500/500 vs 1000/300 | Classic | 100 %, 2401, 1291 | 100 %, 2784, 1130 |
| 1500/500 vs 1000/300 | Folder | 100 %, 244, 1424 | 100 %, 248, 1248 |
| 8000/800 vs 4500/600 | Classic | 100 %, 12371, 6967 | 100 %, 17565, 5067 |
| 8000/800 vs 4500/600 | Folder | 100 %, 488, 7530 | 100 %, 617, 6293 |
| 9999/999 vs 6800/780 | Classic | 40 %, 19688, 3444 | 0 %, 20000, 0 |
| 9999/999 vs 6800/780 | Folder | 100 %, 596, 9252 | 100 %, 952, 6939 |

Tests: `difficulty_tests.cpp` (the original ruleset changes nothing, each stat and its caps, the late step, the
floor's rounding and in both systems, fixed fights, a boss battle frame by frame against the original rules).

## Pack additions

Engine additions for packs, not in the original. Each one is off or empty in the base game's ruleset and tables, so
base content plays exactly as before; a pack turns it on with its own data.

### Added specialties

The base game's seven specialties (0 fire to 6 filth) stay implicit in `battle.yaml` (`affinity.factors`) and
`evolution.yaml` (`moves.specialty_blocks`). A ruleset's optional `specialties` section (schema
`ruleset_specialties`, `packages/engine/ruleset/src/Specialties.hpp`) adds more after them, special 7 onwards:

```yaml
# rules/<id>/specialties.yaml
added:
  - id: light
    name: mypack.specialty.light      # a text key of the packs' localization
    icon: /ui/mypack/light.png        # drawn where a specialty's icon shows (grid, command strip)
    spark: 2                          # the base specialty whose hit spark colour it borrows
    techniques: [mypack:glow, mypack:flare]
    attack: [10, 10, 10, 10, 10, 10, 15, 10]   # against the base seven, then every added one
    defense: [10, 10, 10, 10, 10, 10, 5]       # each base specialty's techniques against it
```

`applyRulesetAdditions` grows the affinity chart to N × N (a `chart:` list replaces it whole), and
`readEvolutionRules` makes each added specialty's `techniques` the block an evolution teaches from. On the partner
menu the technique grid keeps the original's 56 cells as its first page; the techniques of the added specialties (and
any other learnable technique a pack adds) fill the next pages, one row per specialty, reached with up and down past
the grid's edge. The battle strip and the versus strip draw an added specialty's `icon` (`battle.menu.<n>.icon_image`,
`versus.f.<n>.menu.<n>.icon_image`). The gym's blackboard teaches its `techniques` too, first listed first, with the
weights of the base lists' ranks (`game::gym::addSpecialMoves`; a ruleset that already lists moves for that special
keeps its own).

### Support techniques

A move of the table may carry `support:` (schema `moves`):

```yaml
- id: mypack:mend
  range: 4
  support: { heal_percent: 30, defense: 10, ally: true, ai_heal_below_percent: 60 }
```

It heals `heal_percent` of the target's full HP (at least 1, never past it; `HpRestored`, the green number) and
raises the stats by their percents like the original's buffs, with the same uses (`buffsLeft`). The target is the
user, or with `ally` the player side's standing fighter with the least HP left. A heal-only technique is not used at
full HP, and the AIs only pick it below `ai_heal_below_percent`. A move the ruleset's `moves.buffs` already names
keeps the ruleset's numbers.

### Pack finishers

A move with `finisher: true` is a finisher like the ruleset's finisher range: it goes in the finisher slot on
evolving, the cups' rivals do not use it as a technique, and it hits for sure unless it has `dodgeable: true`, which
rolls its hit as a technique's. `effect: <move id>` plays another move's effect script, so a pack's move can reuse a
base effect. A community species declares its own with `finisher:` ([species](../../modding/species.md)).

### Ruleset extras

The optional `battle_extras` section (schema `ruleset_battle_extras`, `BattleExtraRules.hpp`) holds battle rules the
original does not have; every block is off until it is there:

```yaml
# rules/<id>/battle_extras.yaml
critical: { chance_percent: 10, damage_percent: 150, burst: [0, 4] }
win_stat_gain: { divisor: 1000, at_least: 1 }
won_bits: { percent: 150 }
stat_scaling:
  stat_cap: 9999
  offense_tail: { half: 500, divisor: 2 }
  defense_curve: { knee: 999, scale: 1000 }
enemy_variety: { weak_power_below: 50, repeat_percent: 0, empty_slot_percent: 25, empty_slot_min: 1 }
wild_evolution:
  targets: { foe: foe_plus, other: { into: other_plus, moves: [shot, big_finish] } }
  roll: { hp_percent: 50, chance: 10, chance_far: 15, far_stages: 2 }
  eligible: { strength_percent: 150, partner_hp_percent: 30 }
  stat_percent: { 4: 150, 5: 140 }
  low_hp: { chance: 10, threshold: 33 }
  hp_percent: 60
  bits_percent: 200
```

- **`critical`:** a technique hit (not the counter, a finisher only with `finishers: true`, never a blocked hit's
  chip) rolls `chance_percent`; a critical hit deals `damage_percent` of its damage within the damage limits, sends
  `CriticalHit` and bursts a spark of each `burst` kind. Without the block nothing is rolled.
- **`win_stat_gain`:** after a won battle each stat gains at least the strongest enemy's stat × the enemy count's factor
  / `divisor` (10, 12 and 16 with 1000 give 1 %, 1.2 % and 1.6 %), and at least `at_least`.
- **`won_bits`:** a won battle gives `percent` of the bits the beaten enemies leave (100 is the original's).
  **Battle bits:** the player's `battle_bits` option then multiplies them (x1, x2, x3 by default, x5;
  `BattleSetup::bitsMultiplier`, `scaledBits` in `core/aftermath.cpp`), held to what an `int32` holds; the bag's money
  cap applies when they are added.
- **`stat_scaling`:** `stat_cap` replaces the battle's stat cap; past the difference cap an ordinary technique gains
  power × excess / ((excess + `half`) × `divisor`); against a defense above `knee` and the attacker's offense the power
  at the knee is scaled by `scale` / (`scale` + excess). The hit chance already keeps the speed gap within ±999. The
  partner's own growth past 999 comes from the other sections' caps (training, care).
- **`enemy_variety`:** a technique under `weak_power_below` that the enemy began last weighs `repeat_percent` of its
  priority, and waiting (an empty slot) `empty_slot_percent`, at least `empty_slot_min`.
- **`wild_evolution`:** a weaker wild enemy may evolve once in the middle of the fight, when the player's **Wild
  evolution** option (game tab, off by default) is on as well. `targets` names what each species becomes (`foe: foe_plus`,
  or `{ into: foe_plus, moves: [...] }` to choose its techniques; otherwise its first three damaging techniques and its
  finisher). Only an ordinary wild fight qualifies: no story, cup, versus, co-op, ally, time limit or Folder battle.
  The new form must be of a higher level than the enemy and not above the partner's level; the partner must be of a higher
  level, at least `eligible.strength_percent` as strong (HP × (offense + defense)) and keep
  `eligible.partner_hp_percent` of its HP. The first time the enemy's HP falls to `roll.hp_percent` it rolls `chance`
  (`chance_far` when the partner is `far_stages` levels or more above); when the fight starts it also rolls
  `low_hp.chance` to evolve at `low_hp.threshold` instead. The enemy then stays at 1 HP (the rest of the damage held)
  until a calm frame, the fight freezes `freeze_frames` frames under a green aura and on `change_frame` the enemy takes
  the new species: its stats are the enemy's × `stat_percent[level]` (100 by default), its HP `hp_percent` of them,
  statuses cleared, and it leaves `bits_percent` of the bits. If no calm frame comes within `wait_frames` the held
  damage lands. The end box says what it became (`WildEvolved`, `BattleResult::wildEvolved`); the drop stays the
  first form's and the field shows the old model again after the fight.

Tests: `ExtrasTests.cpp` (each block off and on, the formulas, support heal, pack finisher flags, the added
specialty's spark, wild evolution's reader, form, roll and the battle left alone without the rule),
`SpecialtiesTests.cpp` (ruleset), `SpeciesFinisherTests.cpp` (species), `TechniquePagesTests.cpp`
(screens).

## Traits

Each fighter's [species traits](../../architecture/rulesets.md#traits-traits) are `Combatant::traits`: the partner's
are `Partner::traits()` (the forms of its current life), set by `BattleFighters::partnerCombatant` and
`BattleAdapter::start`; a versus fighter's and a co-op visitor's are the trait of its own species
(`BattlePartnerForms::traitsOf`); enemies have none. The hooks: `traitDamageRise` and `traitDamageTaken`
(`mechanics/attacks/TraitDamage.cpp`, used by `classic/attack_resolution.cpp`: range, low HP, versus and first-hit
rises before the floor and cap, damage taken after it), the first-hit flag (`AttackInFlight::firstHit`,
`FighterClash::firstHitSpent`), the critical chance in `HitLanding.cpp`, the status chance, immunities and duration in
`applyMoveStatus`, `traitMpCost` (`usability.cpp`, also for commanded moves), `enemy_accuracy_points` in the original
damage strategy's hit chance, and the injury and learning rolls in `core/aftermath.cpp`. None touches a finisher or
Counter. The Folder battle system's own formulas do not read them. Tests: `tests/core/BattleTraitTests.cpp`, and
`packages/session/tests/BattleAdapterTraitsTests.cpp` for where each fighter's come from.

## Player level perks

The ruleset's `tamer_perks` ([rulesets](../../architecture/rulesets.md)) reach the battle on the partner's fighter:
`Combatant::learnRollBonus` adds to the learning roll beside the traits' bonus, and `wonBitsPercent` changes the bits a
won battle gives after `won_bits` (`core/aftermath.cpp: partnerBits`). The session sets both
(`BattleFighters::partnerCombatant`). Tests: `tests/rules/ExtrasTests.cpp` (bits), `tests/core/BattleTraitTests.cpp`
(learning) and `packages/session/tests/SessionPerksTests.cpp`.

## Weather

`BattleSetup::weather` (`BattleWeather`, kept in `BattleScene::weather`) carries the field's weather and, per specialty
number (base then added), the percent technique damage gains or loses ([weather](weather.md#weather-effects)).
`BattleAdapter::start` fills it for field battles only (normal kind, no time limit, not a duel) from the session's
`WorldWeather` while the "Weather effects" option is on; otherwise it is empty and changes nothing. `weatherDamageRise`
(`mechanics/attacks/TraitDamage.cpp`) adds it beside the traits' rise in `classic/attack_resolution.cpp` and in the
Folder defense, on the same moves (not finishers or Counter). The screen publishes the kind and the favoured and
hindered specialties (`battle.weather.*`). Tests: `tests/core/BattleWeatherTests.cpp`.

## Parity with the original

The battle is compared with the original rule by rule, each with its test, in
[battle: compared with the original](battle-parity.md). What is missing is marked there as **Gap**. The first decisions
about what to copy and what not are in [Battle: early decisions](../../history/battle.md).

### Choices of ours

- **How a battle starts:** only from the scripts of the maps (`start_battle`), as in the original. There are no random
  encounters. For testing there is also `battle("")` in the console and the autotests
  (`apps/game/src/battle_trigger.cpp`).
- **Nobody can attack (#470):** the original has no time limit. Here a battle without flee where no standing fighter can
  pay for a move (none mid-attack, no item flying, no finisher) ends after `ending.stalemate_seconds` (30) of that. The
  side with the larger share of its HP left wins, the partners on a tie (`Battle::endStalemate`, test `a battle without
  flee that nobody can act in ends by the share of HP left`). A battle with flee keeps no limit.
- **The final box says how it ended**, victory or defeat. The original gives it no title
  (`battle_ui.c: handleBattleEndBox`); ours is there so that everybody can tell. A flee has no final box (#179).
- **The enemy's name:** the original does not write it, and the original look does not either. The modern one shows it in
  a panel with the enemy's HP.

### The finisher prompt

- **Finisher prompt:** with the bar full the original writes "FINISH!!" and, in a gray box, the pad's square button
  and "PUSH" (a single `BI_IN` sprite). On PC the square says nothing, so the original look crops
  the sprite to "PUSH" and puts the interface prompt in its place (`ui.prompt("extra")`, the theme's `key` class) with
  the `extra` key (Q by default) or the button of the pad in use (the west one: Square, X…), according to the last
  device and the controls the player has assigned. With a prompt of one or two letters (Q, X, Y…) the box stays
  where the original puts it, to the right of "FINISH!!"; with a longer one (the pad's Square) it drops a row, below
  "FINISH!!", with the same right edge, and the finisher button for the mouse (`.command.no-icon`) drops with it.
  With the mouse the finisher still responds to a click on the box.

## Effect scripts

`EffectRunner` (`EffectRunner.hpp`) runs the moves' effect scripts (`assets::EffectScript`, read from
`effect/<move>/script.yaml`) like the original: `load` per move of each fighter (`BTL_loadMoveEFE`), `start` runs the
start script (`BTL_startEFE`) and returns the first instance it launched, `tick` is one battle frame
(`BTL_tickEFEEngine`: adds the frame of each active sub-effect and runs its tick script) and `stop` cuts an effect
(`BTL_removeMoveEffect`). Each slot has its own copy of the data, the stack, the calls, `spawn` and the sub-effects
follow the original, so each sound plays on the frame it plays on in the original.

Sounds go out through `EffectSounds`: `play_sound` calls `play` (bank 8) and the ids 0x12 and 0x20–0x22 call `playHeld`,
which keeps the voice; the voice stops when its sub-effect ends, like `EFE_SOUND_DATA`. The hit sub-operations
(`check_collision`, `apply_*_hit`, `check_target_collision`, `is_target_unhit`) answer with the simulation's hit
(`noteHit`) instead of the original's collision boxes. `hit_target` (`BTL_addAttackObjectToTarget`) marks the
target as hit, which is what `is_target_unhit` looks at (the original's `isHit`), and the damage stays in the
simulation; Assumption: the mark lasts until the next start of the effect. Without it, the target loop of Poison
Powder repeated its sound endlessly. `random_in_range` is `customRandom`. Documented improvement:
`stopAll` stops all the kept voices, while `BTL_stopEFESounds` only looks at the first (it does not advance the pointer).

### Drawing

The other sub-operations (`EffectTransformOps.cpp`, `EffectVectorOps.cpp`, `EffectDrawOps.cpp`, `EffectFighterOps.cpp`) do the original's calculations in its axes (y downward) and
units (4096 is 1; angles of 4096 per turn, 512 in `_sin`/`_cos`), with the libgte matrices (`RotMatrix`,
`RotMatrixYXZ`, `RotMatrixZYX`) and `matrixToEuler1`/`2` in `effect_math.cpp`. The fighters are read through the
`EffectBodies` port: position, turn (`rotation.vy`), radius and height from the species table, the original type
(`battle.effects.original_types`, the table of original types of `effect_common.c`) and the matrix of each node of the
model the app draws. `start` receives attacker and target (the battle's, as in the original); the
children inherit the parent's. After `tick`, `render` runs the render scripts (`BTL_renderEFEEngine`) and leaves in
`draws()` what they drew: `EffectSprite` (`BTL_renderProjectedSprite`, `BTL_renderCenteredSprite`: position, color,
scale, texels, pivot, turn, blend and palette row) and `EffectModel` (`BTL_drawTMD`, `BTL_drawTMDYXZ`: model
object, matrix with scale, color from `set_model_object_color` and UV animation offset). The battle knows nothing
about renderers.

The session (`BattleEffects`) passes the fighters and exposes `draws()`; the app (`BattleEffectBodies`, `TechniqueEffects::setEffects`)
puts each sprite as a billboard with the texture `effect/<move>/texture` and its palette (the colors with STP are blended with
the sprite's blend; size in the world = texels × scale / 32, which is what the original's projection gives with
`VIEWPORT_DISTANCE` 500) and each object of the model `effect/<move>/model` as its bone with the effect's matrix (the
other bones at zero), tinted with its color.

The drawn projectile follows its own script (Spit Fire advances 35 units per frame from frame 11) and
ends when the simulation hits (`noteHit`): the simulation rules, as the row "Projectile travel" requires. The
hit frame comes from the same script: when the attack is released, `ScriptedFlights` runs it separately, without sound, with
the hit checks measuring the bodies, and the simulation waits until the frame in which it touches the defender, so
the drawn projectile arrives when the hit arrives.

## Tests

`dwe_battle_tests`: one test per rule, one changed ruleset value (the damage cap), one changed strategy
(a test damage), the seeded replay and `runBattles`. The slow tests, "the user's disc, extracted: ...",
read `DWE_CONTENT`: the catalog with all the disc's techniques and one battle for each pair of species (with step 7).
