# Combate: primeras decisiones (2026)

::: warning Esto es historia
Lo que decidió el responsable de diseño en octubre de 2026, mientras se rehacía el combate del original, tal como se escribió. Cómo funciona ahora el combate está en [battle](../modules/game/battle.md).
:::

## Decisiones del responsable de diseño (2026-10-20)

- **Sin MP en ningún bando:** el original no tiene límite de tiempo. Corregido en #470: un combate sin huida en el
  que ningún luchador en pie puede pagar una técnica (ninguno a mitad de ataque, ningún objeto volando, ningún remate)
  termina tras `ending.stalemate_seconds` (30) así, y gana el bando al que le queda mayor parte de su vida, los
  compañeros si empatan (`Battle::endStalemate`, test `a battle without flee that nobody can act in ends by the share
  of HP left`). Un combate con huida sigue sin límite.
- **`TYPE_FACTORS`, `FLEE_CHANCES` y los factores de ganancia:** se quedan como constantes del ruleset con su cita
  del decomp; no se extraen del disco.
- **Reclutas:** decide la sesión con `recruitOnVictory` y lee `recruitJoined`; el combate no mira el mapa.
- **Contadores de cuidado por hora durante el combate:** los aplica la sesión o el compañero con `elapsedMinutes`,
  `hourCrossed` y `lifetimeHoursLost`; el combate sigue independiente.
- **Enemigo fuera de pantalla prudente:** el campo da al combate dónde dibuja cada luchador
  (`BattleGround::fighterNodeOnScreen`); hecho el 2026-11-01.

## Decisiones del responsable de diseño (2026-10-21)

- **Cómo empieza un combate:** el original solo los empieza desde los guiones de los NPC (`script_interp.c`: la
  operación `START_BATTLE`); no hay encuentros al azar. Los guiones de los mapas ya corren y los empiezan así
  (`start_battle`); queda además el disparador de depuración `battle("")` de la consola y de los autotests
  (`apps/game/src/battle_trigger.cpp`).
- **Nombre del enemigo en su panel de HP:** el original no lo escribe; sus barras de HP van junto a los enemigos de la
  escena 3D (`battle_main.c: BTL_renderEnemyHPBars`). El aspecto original ya las dibuja así (2026-10-30); el moderno
  sigue enseñando el panel con el nombre.
- **«Has escapado.» (`battle.outcome.fled`):** el original no pone título a la caja final
  (`battle_ui.c: handleBattleEndBox`). La pantalla dice cómo acabó el combate (victoria o derrota) como
  desviación de accesibilidad documentada, y se queda. Una huida no tiene caja final (2026-11-03, #179), así que
  ese título ya no sale.
- **La bolsa en combate es la del campo (QA-M19, 2026-10-30):** la desviación del 2026-10-21 (una caja propia con
  el título «Throw an item», guiones en los huecos y lanzar al confirmar la ranura) se retira; el combate abre la bolsa
  del campo con su caja de opciones, como el original. `battle_throw` queda para la consola y las pruebas.
- **Fotograma 7 del lanzamiento (medido, 2026-11-01):** el objeto sale en el fotograma 7 de la animación del jugador,
  que la rutina del objeto ve en el fotograma 6 tras lanzarlo; aterriza 29 fotogramas tras lanzarlo (antes 31).
