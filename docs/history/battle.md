# Battle: early decisions (2026)

::: warning This is history
What the design lead decided in October 2026, while the original's battle was being rebuilt, kept as it was written. How the battle works now is in [battle](../modules/game/battle.md).
:::

## Design lead decisions (2026-10-20)

- **No MP on either side:** the original has no time limit. Fixed in #470: a battle without flee where no standing
  fighter can pay for a move (none mid-attack, no item flying, no finisher) ends after `ending.stalemate_seconds`
  (30) of that, won by the side with the larger share of its HP left, the partners on a tie (`Battle::endStalemate`,
  test `a battle without flee that nobody can act in ends by the share of HP left`). A battle with flee keeps no limit.
- **`TYPE_FACTORS`, `FLEE_CHANCES` and the gain factors:** they stay as ruleset constants with their decomp
  citation; they are not extracted from the disc.
- **Recruits:** the session decides with `recruitOnVictory` and reads `recruitJoined`; the battle does not look at the map.
- **Per-hour care counters during the battle:** the session or the partner applies them with `elapsedMinutes`,
  `hourCrossed` and `lifetimeHoursLost`; the battle stays independent.
- **Careful off-screen enemy:** the field tells the battle where each fighter is drawn
  (`BattleGround::fighterNodeOnScreen`); done on 2026-11-01.

## Design lead decisions (2026-10-21)

- **How a battle starts:** the original only starts them from the NPC scripts (`script_interp.c`: the
  `START_BATTLE` operation); there are no random encounters. The map scripts already run and start them that way
  (`start_battle`); there is also the debug trigger `battle("")` of the console and of the autotests
  (`apps/game/src/battle_trigger.cpp`).
- **Enemy name on its HP panel:** the original does not write it; its HP bars sit next to the enemies in the 3D
  scene (`battle_main.c: BTL_renderEnemyHPBars`). The original look already draws them that way (2026-10-30); the modern
  one still shows the panel with the name.
- **"Has escapado." (`battle.outcome.fled`):** the original gives the final box no title
  (`battle_ui.c: handleBattleEndBox`). The screen says how the battle ended (victory or defeat) as a documented
  accessibility deviation, and it stays. A flee has no final box (2026-11-03, #179), so
  that title no longer shows.
- **The bag in battle is the field's (QA-M19, 2026-10-30):** the 2026-10-21 deviation (its own box with the
  title "Throw an item", dashes in the empty slots and throwing on confirming the slot) is withdrawn; the battle opens the field
  bag with its options box, like the original. `battle_throw` stays for the console and the tests.
- **Throw frame 7 (measured, 2026-11-01):** the item leaves on frame 7 of the player's animation,
  which the item routine sees on frame 6 after throwing it; it lands 29 frames after throwing it (before: 31).
