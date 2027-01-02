# battle

::: tip En corto
Cómo funciona un combate y por qué, en dos minutos: [Los dos sistemas de combate](../../how/battle.md). Esta página es el detalle; la comparación con el original, regla por regla, está en
[battle: comparado con el original](battle-parity.md).
:::

Las reglas del combate (`dwe::game::battle`, capa `game`) como una simulación determinista y sin pantalla: el bucle
a 20 fotogramas por segundo, las órdenes, la obediencia, la IA del partner y de los enemigos, las técnicas, el daño, el
bloqueo y el contraataque, los estados alterados, el remate, el final del combate y sus consecuencias, las
recompensas, el aprendizaje de técnicas y los enemigos que se unen. Las reglas están en la
[ficha de referencia](../../reference/battle.md). El rediseño está especificado en
el [Diseño del sistema de combate](../../architecture/combat-design.md) y se juega como el sistema de
combate **Folder** junto al **Classic** del original, tras la interfaz interna `BattleSystem`
([Sistemas de combate](../../architecture/folder-battle.md)).
Las fuentes se agrupan por funcionalidad: `core/`, `rules/`, `mechanics/` (lo que comparten ambos sistemas), `classic/`
y `folder/` ([estructura](../../architecture/folder-battle.md#arquitectura)).

No conoce al partner ni a las partidas: no incluye `packages/game/partner` ni `packages/game/save`. Recibe `Combatant` (declarado aquí)
y la condición del partner, y devuelve un `BattleResult` que la sesión aplica. No tiene estado que guardar: un combate
empieza y acaba dentro de una sesión. Los números salen de la sección `battle` del ruleset y las decisiones (IA,
daño, obediencia) son estrategias con nombre.

## Uso

```cpp
namespace battle = dwe::game::battle;

// Al cargar el ruleset y las tablas.
auto rules = battle::readBattleRules(store->current());                // sección `battle`
auto moves = battle::MoveCatalog::build(moveTable, *rules);
auto strategies = battle::createStrategies(battleSection);             // partner_ai, enemy_ai, damage, obedience

// Al empezar un combate.
battle::BattleSetup setup{.partner = partnerCombatant, .condition = {...}, .enemies = {...}, ...};
setup.kind = battle::BattleKind::Arena;                                // la sesión lo lee en el resultado
setup.recruitOnVictory = "resident_id";                                 // combate de reclutamiento
auto fight = battle::Battle::start(std::move(setup), *rules, *moves, std::move(*strategies), seed);

// Cada fotograma (o advance(segundos) con el tiempo real).
fight->command(battle::Command::Attack);                               // error si no está en el menú
fight->pressFinisherCharge();
for (const battle::BattleEvent& event : fight->step()) { /* animar, sonar, mostrar */ }
if (fight->finished()) {
    const battle::BattleResult& result = *fight->result();             // la sesión aplica cuidado, bits, objetos...
}

// Enemigos que se unen tras el combate, y simulación sin pantalla.
auto joins = battle::rollJoiningEnemies(*rules, {.partnerType = ..., .inventory = ..., .scripted = false}, types, random);
battle::WinRates rates = battle::runBattles(setup, *rules, *moves, factory, {.count = 1000, .firstSeed = 1});
```

- **Posiciones:** todas las del combate (`Point`) van en ejes del mundo, los del campo (`assets::toWorldPosition`).
  El paso de datos a mundo se hace una sola vez, en la frontera entre campo y combate (`mapBattleRequest`): cada
  enemigo empieza donde está su NPC en el campo (`enemyFromMap`), el tamer y el partner donde están ellos, y lo que
  suelta un enemigo vencido cae donde estaba al final.
- **Entradas del tamer:** `command`, `pressFinisherCharge` y la bolsa: `openBag`, `closeBag` y `throwItem`, que lanza
  un `ThrownItem` (`items.hpp`: curación, revivir, curar estados, protección y discos) que llega al compañero tras los
  fotogramas de `battle.item_throw`. La sesión construye el `ThrownItem` a partir del efecto del objeto del inventario
  (`BattleAdapter::throwItem`). Quedan los efectos directos (`restorePartner`, `curePartnerStatus`, `protectPartner`,
  `revivePartner`) para las herramientas. Sus eventos salen en el siguiente `step`.
- **Eventos:** `BattleEvent` con `EventKind`, el luchador, el otro, la técnica, una cantidad, el estado y la orden.
  Los eventos de un `step` valen hasta la siguiente llamada.
- **Textos:** solo claves de localización (`text_keys.hpp`: `battle.command.<orden>`, resultado, estados, objeto
  conseguido, técnica aprendida, lesión, bits, cuenta atrás).
- **Lo que hace la sesión:** aplicar `BattleResult` (stats con sus topes, cuidado, comida, vidas, pérdida de objetos,
  minutos, hora cruzada), guardar, autoguardar según `kind` y `recruitJoined`, y registrar `checkBattleSection` en
  las comprobaciones de secciones de la app.

Para medir el balance sin escribir código: `dwe-sim --scenario battle --param partner=<especie> --param
enemies=<especie>` ([Simulaciones](../../guides/simulations.md)).

## Datos

- `packages/content/packs/game/rules/original/battle.yaml`: la sección `battle` con cada número citado del decomp, las
  estrategias y las rarezas (`quirks:`). Su esquema es `packages/content/schemas/ruleset_battle.schema.json`.
- La tabla de técnicas (`assets::MoveTable`, del disco del usuario) da potencia, MP, alcance, distancia,
  especialidad, estado y probabilidades de aprendizaje; ninguna tabla de especies, técnicas u objetos va en git.
- El reloj del combate es propio: fotograma 1 al empezar, 20 por segundo (`FramesPerSecond`); el reloj del juego se
  para y luego avanza `elapsedMinutes`.

## Técnicas potenciadas

Una mejora del motor, no está en el original: cada especie tiene una técnica en la que es mejor como compañero. La
elegida es una técnica que la especie puede aprender en el original, de su propio elemento o temática y nunca su
técnica final.

- **Reglas.** La sección `boosted_moves` del ruleset (`packages/content/packs/game/rules/original/boosted_moves.yaml`, esquema
  `ruleset_boosted_moves`) guarda los multiplicadores y la tabla: `power_percent: 125` (poder +25 %, redondeado hacia
  abajo) y `mp_cost_percent: 75` (coste de MP -25 %, redondeado hacia arriba, nunca 0 si la técnica cuesta MP;
  `boostedPower` y `boostedMpCost` en `boosted_moves.hpp`). El coste es el que muestran el combate y el menú (el de la
  tabla por 3); el descuento por cerebro del compañero se aplica después, como a cualquier técnica. Un ruleset que
  extiende el original lo hereda.
- **Quién.** Solo el compañero, solo cuando ya conoce la técnica (el aprendizaje no cambia) y solo con la opción de
  juego `boosted_techniques` activa (activa por defecto). `BattleTables::read` crea la copia potenciada de cada
  técnica en el catálogo (`MoveCatalog::addBoosted`, desde la variante `partner_moves` de la especie si tiene una);
  `BattlePartnerForms::boost` la pone en `Combatant::moveVariants` del compañero, así que el daño, el MP, la reserva de
  velocidad y la IA la usan. Los enemigos, los jefes y cualquier luchador que no sea compañero de alguien nunca la
  tienen. Una técnica que la especie no puede aprender con la tabla del ruleset se descarta: los
  modelos de personaje del final de la tabla solo aprenden la suya con todas las especies como compañero (`todas`),
  que les copia una fila de técnicas.
- **En línea.** Los combates cooperativos corren en la simulación del anfitrión, así que su opción y su tabla valen
  para el compañero de cada jugador. En versus la opción del anfitrión viaja en `SeriesSetup` (`boostedMoves`,
  protocolo 3) y los dos pares arman a los luchadores con ella, así el lockstep sigue sincronizado; un luchador va
  potenciado cuando lleva equipada la técnica.
- **Vanilla.** El Clásico Mejorado fija la opción en apagado ([variantes del juego](../../architecture/game-variants.md)).
- **Menú.** La pestaña Técnicas del compañero muestra el poder potenciado en rojo con una flecha pequeña hacia arriba
  y el MP en azul claro con una flecha hacia abajo, en la tabla y en el cuadro de datos, y una flecha roja pequeña
  hacia arriba sobre la casilla de la técnica en la cuadrícula (`partner.technique.<n>.boosted`,
  `partner.technique.choice.<n>.boosted`; API de la interfaz 0.31.0).

| Especie | Técnica potenciada | Por qué |
|---|---|---|
| Agumon (`agum`) | Spit Fire (`spit_fire`) | El pequeño aliento de fuego por el que se le conoce |
| Betamon (`beta`) | Electric Cloud (`electric_cloud`) | Un anfibio eléctrico, como su descarga |
| Greymon (`grey`) | Magma Bomb (`magma_bomb`) | Grandes bolas de fuego, como su llamarada |
| Devimon (`devi`) | Megaton Punch (`megaton_punch`) | Golpea con sus largos brazos con garras |
| Airdramon (`aird`) | Hurricane (`hurricane`) | Un dragón de los vientos |
| Tyrannomon (`tyra`) | Red Inferno (`red_inferno`) | Un dinosaurio que escupe fuego |
| Meramon (`mera`) | Fire Tower (`fire_tower`) | Un cuerpo hecho de llama |
| Seadramon (`sead`) | Winter Blast (`winter_blast`) | Una serpiente marina de hielo |
| Numemon (`nume`) | Poop Spd Toss (`poop_spd_toss`) | El lanzador de porquería que todos conocen |
| MetalGreymon (`mtgr`) | Power Crane (`power_crane`) | Su brazo con garra de metal |
| Mamemon (`mame`) | Megaton Punch (`megaton_punch`) | Pequeño pero pega fuerte |
| Monzaemon (`monz`) | Confused Storm (`confused_storm`) | Su encanto confunde a los rivales |
| Gabumon (`gabu`) | Fire Tower (`fire_tower`) | Su llama azul, alzada en columna |
| Elecmon (`elec`) | Static Elect (`static_elect`) | Un cuerpo que chisporrotea de estática |
| Kabuterimon (`kabu`) | Danger Sting (`danger_sting`) | Embiste con su cuerno |
| Angemon (`ange`) | Megalo Spark (`megalo_spark`) | Luz sagrada en un estallido |
| Birdramon (`bird`) | Meltdown (`meltdown`) | Hace llover fuego desde el cielo |
| Garurumon (`garu`) | Giga Freeze (`giga_freeze`) | Colmillos helados, como su aullido |
| Frigimon (`yuki`) | Ice Statue (`ice_statue`) | Un muñeco de nieve que congela a sus rivales |
| Whamon (`hoee`) | Aurora Freeze (`aurora_freeze`) | Una ballena de los mares polares |
| Vegiemon (`vegi`) | Green Trap (`green_trap`) | Una planta que ata con sus lianas |
| SkullGreymon (`skul`) | Buster Dive (`buster_dive`) | Una embestida temeraria de esqueleto |
| MetalMamemon (`mtma`) | Metal Sprinter (`metal_sprinter`) | Un cuerpo de metal que se lanza al ataque |
| Vademon (`veda`) | DG Dimension (`dg_dimension`) | Un alienígena de otra dimensión |
| Patamon (`pata`) | Wind Cutter (`wind_cutter`) | Vuela con sus orejas y corta el aire |
| Kunemon (`kune`) | Danger Sting (`danger_sting`) | Una larva con aguijón, de su propio elemento naturaleza |
| Unimon (`unim`) | Wind Cutter (`wind_cutter`) | Un caballo alado del aire |
| Ogremon (`ogre`) | Megaton Punch (`megaton_punch`) | Blande su garrote de hueso |
| Shellmon (`shel`) | Water Blit (`water_blit`) | Una concha que dispara agua |
| Centarumon (`cent`) | Heat Laser (`heat_laser`) | Dispara con el cañón de su brazo |
| Bakemon (`bake`) | Winter Blast (`winter_blast`) | El frío de un fantasma |
| Drimogemon (`dori`) | Buster Dive (`buster_dive`) | Se lanza con su taladro |
| Sukamon (`scum`) | Big Poop Toss (`big_poop_toss`) | Un montón de porquería que lanza a lo grande |
| Andromon (`andr`) | Pulse Laser (`pulse_laser`) | Un androide que dispara láseres |
| Giromon (`giro`) | All Range Beam (`all_range_beam`) | Una máquina bomba que estalla en todas direcciones |
| Etemon (`etem`) | Tremar (`tremar`) | Pisotea el escenario |
| Biyomon (`piyo`) | Confused Storm (`confused_storm`) | Un ave de remolinos |
| Palmon (`palm`) | Poison Claw (`poison_claw`) | Una planta con garras de enredadera venenosas |
| Monochromon (`mono`) | Tremar (`tremar`) | Un dinosaurio con cuernos que arrasa |
| Leomon (`leom`) | Dynamite Kick (`dynamite_kick`) | Un artista marcial |
| Coelamon (`sira`) | Ice Needle (`ice_needle`) | Un pez que se lanza en agua fría |
| Kokatorimon (`coca`) | Spinning Shot (`spinning_shot`) | Un ave que gira contra su rival |
| Kuwagamon (`kuwa`) | Poison Claw (`poison_claw`) | Corta con sus pinzas |
| Mojyamon (`moja`) | Winter Blast (`winter_blast`) | Un yeti de la ventisca |
| Nanimon (`nani`) | Odor Spray (`odor_spray`) | Un pendenciero apestoso de la porquería |
| Megadramon (`mgdr`) | Delete Program (`delete_program`) | Un dragón cíborg que propaga un virus |
| Piximon (`picc`) | Bug (`bug`) | Un hada del elemento naturaleza |
| Digitamamon (`digi`) | Inifinity Burn (`inifinity_burn`) | Un huevo de fuego sin fin |
| Penguinmon (`penm`) | Ice Needle (`ice_needle`) | Un pingüino del hielo |
| Ninjamon (`igam`) | Danger Sting (`danger_sting`) | Lanza agujas ninja |
| Phoenixmon (`houo`) | Prominence Beam (`prominence_beam`) | Un fénix de fuego |
| H-Kabuterimon (`hkab`) | Bug (`bug`) | Un escarabajo gigante |
| MegaSeadramon (`mgsd`) | Aurora Freeze (`aurora_freeze`) | Una gran serpiente de los mares polares |
| Panjyamon (`panj`) | Sonic Jab (`sonic_jab`) | Puñetazos rápidos de un guerrero nacido del hielo |
| Gigadramon (`ggdr`) | Reverse Prog (`reverse_prog`) | Un dragón cíborg que reescribe a su rival |
| MetalEtemon (`mtet`) | Thunder Justice (`thunder_justice`) | Una estrella de metal con un show atronador |
| Myotismon (`vand`) | Hurricane (`hurricane`) | Envía su enjambre de murciélagos |
| Yanmamon (`yanm`) | Spinning Shot (`spinning_shot`) | Una libélula que cruza el aire como una flecha |
| Gotsumon (`gotu`) | Tremar (`tremar`) | Un cuerpo de roca que sacude el suelo |
| Flarerizamon (`flar`) | Magma Bomb (`magma_bomb`) | Un lagarto envuelto en llamas |
| WaruMonzaemon (`waru`) | Megaton Punch (`megaton_punch`) | Un oso oscuro de golpes pesados |
| SnowAgumon (`ykag`) | Winter Blast (`winter_blast`) | Un aliento de nieve en vez de fuego |
| Hyogamon (`hyog`) | Giga Freeze (`giga_freeze`) | Un ogro del hielo |
| PlatinumSukamon (`pcsc`) | Rnd Spd Toss (`rnd_spd_toss`) | Un montón brillante que lanza con prisa |
| Dokunemon (`doku`) | Poison Powder (`poison_powder`) | Una larva venenosa |
| ShimaUnimon (`sima`) | Electric Cloud (`electric_cloud`) | Un caballo rayado de nubes de tormenta |
| Tankmon (`tank`) | Red Inferno (`red_inferno`) | Un tanque que dispara llamas |
| RedVegiemon (`redv`) | Poison Powder (`poison_powder`) | Una planta venenosa |
| J-Mojyamon (`jmoj`) | Dynamite Kick (`dynamite_kick`) | Un yeti fuerte que pelea de cerca |
| NiseDrimogemon (`nise`) | Tremar (`tremar`) | Un falso topo que sacude el suelo |
| Goburimon (`gobr`) | Megaton Punch (`megaton_punch`) | Blande su garrote |
| MudFrigimon (`tuti`) | Sonic Jab (`sonic_jab`) | Un muñeco de barro que pelea de cerca |
| Psychemon (`psyc`) | Dynamite Kick (`dynamite_kick`) | Un luchador de patadas rápidas |
| ModokiBetamon (`modo`) | Water Blit (`water_blit`) | Un anfibio de agua del elemento hielo |
| ToyAgumon (`toya`) | Heat Laser (`heat_laser`) | Un lanzarrayos de juguete, de fuego |
| Piddomon (`pidd`) | Spinning Shot (`spinning_shot`) | Un ave angelical que gira en vuelo |
| Aruraumon (`arur`) | Charm Perfume (`charm_perfume`) | Una flor que pelea con su aroma |
| Geremon (`gere`) | Poop Rnd Toss (`poop_rnd_toss`) | Un lanzador de porquería de puntería loca |
| Vermilimon (`varm`) | Meltdown (`meltdown`) | Un dinosaurio volcánico |
| Fugamon (`fuga`) | Hurricane (`hurricane`) | Un ogro del viento |
| Tekkamon (`tkka`) | Reverse Prog (`reverse_prog`) | Un ninja máquina |
| MoriShellmon (`mris`) | Charm Perfume (`charm_perfume`) | Un caparazón musgoso del bosque |
| Guardromon (`gard`) | Power Crane (`power_crane`) | Un robot guardián con brazos de metal |
| Muchomon (`mcho`) | Poison Claw (`poison_claw`) | Un ave de su propio elemento naturaleza |
| Icemon (`icem`) | Giga Freeze (`giga_freeze`) | Un cuerpo de hielo macizo |
| Akatorimon (`akat`) | Wind Cutter (`wind_cutter`) | Un ave luchadora del aire |
| Tsukaimon (`tuka`) | Spinning Shot (`spinning_shot`) | Un murciélago oscuro que se lanza girando |
| Sharmamon (`sham`) | Magma Bomb (`magma_bomb`) | Un chamán duende del fuego |
| ClearAgumon (`clea`) | Magma Bomb (`magma_bomb`) | Un fuego más pesado de lo que aparenta |
| Weedmon (`zass`) | Green Trap (`green_trap`) | Una mala hierba que ata |
| IceDevimon (`icdv`) | Ice Statue (`ice_statue`) | Un demonio de hielo |
| Darkrizamon (`dkrz`) | Red Inferno (`red_inferno`) | Un lagarto de fuego oscuro |
| SandYanmamon (`sndy`) | Hurricane (`hurricane`) | Levanta tormentas de arena con sus alas |
| SnowGoburimon (`sngb`) | Giga Freeze (`giga_freeze`) | Un duende de la nieve |
| BlueMeramon (`blmr`) | Giga Freeze (`giga_freeze`) | Una fría llama azul |
| Gururumon (`grur`) | Winter Blast (`winter_blast`) | Un lobo de la nieve |
| Saberdramon (`sabd`) | Wind Cutter (`wind_cutter`) | Un ave con alas de cuchilla |
| Soulmon (`soul`) | Megalo Spark (`megalo_spark`) | Un fantasma de chispas oscuras |
| Rockmon (`gole`) | Ice Statue (`ice_statue`) | Una roca de hielo |
| Otamamon (`otam`) | Water Blit (`water_blit`) | Un renacuajo que dispara agua |
| Gekomon (`geco`) | Water Blit (`water_blit`) | Una rana que rocía agua |
| Tentomon (`tent`) | Insect Plague (`insect_plague`) | Un escarabajo que llama a su enjambre |
| WaruSeadramon (`wrse`) | Giga Freeze (`giga_freeze`) | Una serpiente oscura del mar frío |
| Meteormon (`inse`) | Magma Bomb (`magma_bomb`) | Una roca ardiente, como un meteoro |
| Machinedramon (`muge`) | All Range Beam (`all_range_beam`) | Una máquina de guerra llena de cañones |
| Analogman (`anlg`) | Metal Sprinter (`metal_sprinter`) | Un hombre de máquinas |
| Jijimon (`jiji`) | Pulse Laser (`pulse_laser`) | Un viejo maestro con un disparo oculto |
| Market Manager (`tens`) | Sonic Jab (`sonic_jab`) | Un tendero rápido |
| ShogunGekomon (`tono`) | Megalo Spark (`megalo_spark`) | Un shogun del trueno |
| King of Sukamon (`scud`) | Poop Rnd Toss (`poop_rnd_toss`) | Un lanzador de porquería de puntería loca |
| Cherrymon (`jure`) | Charm Perfume (`charm_perfume`) | Un árbol en flor |
| Hagurumon (`hagu`) | Megalo Spark (`megalo_spark`) | Un engranaje que lanza chispas |
| Tinmon (`brik`) | Tremar (`tremar`) | Un pesado cuerpo de hojalata que sacude el suelo |
| Master Tyrannomon (`tirs`) | Prominence Beam (`prominence_beam`) | El maestro del aliento de fuego |
| Brachiomon (`brak`) | Megaton Punch (`megaton_punch`) | Un cuerpo enorme que aplasta |

## Dificultad difícil

Mejora del motor, no está en el original: el nivel Difícil de la Dificultad de un jugador
([juego](../apps/game.md#dificultad)) fija el grupo `enemy_difficulty` de las reglas de combate, neutro en el ruleset
original (100 %, mínimo 0), así que Normal y Fácil juegan con los números del original. Sigue el nivel difícil del mod
dw1horizon (MIT, `packages/content/packs/game/field/dw1horizon_license.txt`).

- **Estadísticas:** `difficultyStats` (`enemy_difficulty.hpp`) multiplica los PV, el ataque, la defensa, la velocidad y
  la inteligencia de cada enemigo por su porcentaje (redondeo hacia abajo; PV hasta `hp_cap` 30000, el resto hasta
  `stat_cap` 9999, o el valor del enemigo si es mayor); los PM no cambian. `Battle::create` construye el enemigo con
  ellas, conservando la parte de PV con la que empieza, y `startStats` guarda las estadísticas propias del enemigo, que
  son las que leen las recompensas y las ganancias de estadísticas.
- **Escalón de final de juego:** un enemigo de más de `late.from_hp` (3500) PV recibe primero hasta `late.hp_percent`
  (150 %) de PV, en línea recta hasta `late.full_hp` (6500) y entero desde ahí; su mínimo sube con él hasta
  `late.damage_floor_percent` (20 %).
- **Mínimo:** un golpe normal de un enemigo al lado del compañero hace al menos `damage_floor_percent` (15 %) del mismo
  golpe contra defensa 0, redondeado hacia arriba (`withDamageFloor`), en Clásico (`OriginalDamage::damage`, con la
  misma tirada de variación para los dos) y en Carpeta (`defendedDamageOf` de `defense.cpp`, golpes que la guardia no cubrió).
- **Remates:** la potencia del remate de un enemigo se multiplica por `finisher_power_percent` (150 %).
- **Sin cambios:** el versus y los combates fijos (`BattleSetup::scripted`: jefes de la historia y demás combates
  fijados) salvo con `fixed_fights` a true. El escalado cooperativo (`scaleEnemies`) multiplica las estadísticas de la
  dificultad, no las propias del enemigo.
- Una mejora sobre una estadística que ya pasa de 999 ya no la baja al tope (`HitLanding.cpp`); en el original ningún
  enemigo llega ahí, así que allí no cambia nada.

Sonda de equilibrio (`difficulty_tests.cpp`, «hard balance probe», `--no-skip`): duelos del compañero contra un
enemigo, 40 semillas cada uno, todos los luchadores con 9999 PM; en Clásico el compañero recibe la orden Atacar, en
Carpeta ordena su disparo cuando tiene los PM y si no su puñetazo. Los fotogramas son del combate (20 por segundo), de
media; un duelo que sigue en el fotograma 20000 se para y cuenta como perdido. Sin órdenes ni objetos los combates
tardíos en Clásico son largos, y el último en Difícil solo se acaba con ayuda del jugador, como en el mod.

| Compañero contra enemigo (PV / resto de estadísticas) | Sistema | Normal: victorias, fotogramas, PV restantes | Difícil: victorias, fotogramas, PV restantes |
|---|---|---|---|
| 1000/300 vs 1000/300 | Clásico | 100 %, 2178, 698 | 100 %, 2546, 540 |
| 1000/300 vs 1000/300 | Carpeta | 80 %, 423, 591 | 50 %, 454, 314 |
| 1500/500 vs 1000/300 | Clásico | 100 %, 2401, 1291 | 100 %, 2784, 1130 |
| 1500/500 vs 1000/300 | Carpeta | 100 %, 244, 1424 | 100 %, 248, 1248 |
| 8000/800 vs 4500/600 | Clásico | 100 %, 12371, 6967 | 100 %, 17565, 5067 |
| 8000/800 vs 4500/600 | Carpeta | 100 %, 488, 7530 | 100 %, 617, 6293 |
| 9999/999 vs 6800/780 | Clásico | 40 %, 19688, 3444 | 0 %, 20000, 0 |
| 9999/999 vs 6800/780 | Carpeta | 100 %, 596, 9252 | 100 %, 952, 6939 |

Pruebas: `difficulty_tests.cpp` (el ruleset original no cambia nada, cada estadística y sus topes, el escalón tardío,
el redondeo del mínimo y en los dos sistemas, combates fijos, un combate de jefe fotograma a fotograma contra las reglas
originales).

## Añadidos para paquetes

Añadidos del motor para los paquetes, no están en el original. Cada uno está apagado o vacío en el ruleset y las
tablas del juego base, así que el contenido base se juega igual que antes; un paquete lo enciende con sus propios datos.

### Especialidades añadidas

Las siete especialidades del juego base (0 fuego a 6 suciedad) siguen implícitas en `battle.yaml`
(`affinity.factors`) y `evolution.yaml` (`moves.specialty_blocks`). La sección opcional `specialties` de un ruleset
(esquema `ruleset_specialties`, `packages/engine/ruleset/src/Specialties.hpp`) añade más tras ellas, del especial 7 en
adelante:

```yaml
# rules/<id>/specialties.yaml
added:
  - id: light
    name: mypack.specialty.light      # una clave de texto de la localización de los paquetes
    icon: /ui/mypack/light.png        # se dibuja donde sale el icono de una especialidad (rejilla, tira de órdenes)
    spark: 2                          # la especialidad base cuyo color de chispa toma
    techniques: [mypack:glow, mypack:flare]
    attack: [10, 10, 10, 10, 10, 10, 15, 10]   # contra las siete base y luego cada añadida
    defense: [10, 10, 10, 10, 10, 10, 5]       # las técnicas de cada especialidad base contra ella
```

`applyRulesetAdditions` amplía la tabla de afinidad a N × N (una lista `chart:` la sustituye entera), y
`readEvolutionRules` hace de las `techniques` de cada especialidad añadida el bloque del que enseña una evolución. En el
menú del compañero la rejilla de técnicas conserva las 56 celdas del original como primera página; las técnicas de las
especialidades añadidas (y cualquier otra técnica aprendible que añada un paquete) llenan las páginas siguientes, una
fila por especialidad, a las que se llega con arriba y abajo pasado el borde de la rejilla. La tira de combate y la de
versus dibujan el `icon` de una especialidad añadida (`battle.menu.<n>.icon_image`, `versus.f.<n>.menu.<n>.icon_image`).
La pizarra del gimnasio también enseña sus `techniques`, la primera de la lista antes, con los pesos de los puestos de las
listas base (`game::gym::addSpecialMoves`; un ruleset que ya lista técnicas para esa especialidad conserva las suyas).

### Técnicas de apoyo

Un movimiento de la tabla puede llevar `support:` (esquema `moves`):

```yaml
- id: mypack:mend
  range: 4
  support: { heal_percent: 30, defense: 10, ally: true, ai_heal_below_percent: 60 }
```

Cura el `heal_percent` de los PV máximos del objetivo (al menos 1, nunca por encima; `HpRestored`, el número verde) y
sube las estadísticas en sus porcentajes como los refuerzos del original, con los mismos usos (`buffsLeft`). El objetivo
es quien la usa o, con `ally`, el luchador en pie del bando del jugador con menos PV. Una técnica que solo cura no se
usa con los PV llenos, y las IA solo la eligen por debajo de `ai_heal_below_percent`. Un movimiento que ya nombra
`moves.buffs` del ruleset conserva los números del ruleset.

### Remates de paquete

Un movimiento con `finisher: true` es un remate como los del rango de remates del ruleset: va a la casilla de remate al
evolucionar, los rivales de las copas no lo usan como técnica y acierta seguro salvo con `dodgeable: true`, que tira su
acierto como el de una técnica. `effect: <id de movimiento>` reproduce el script de efecto de otro movimiento, así que
un movimiento de paquete puede reutilizar un efecto base. Una especie de la comunidad declara el suyo con `finisher:`
([especies](../../modding/species.md)).

### Extras del ruleset

La sección opcional `battle_extras` (esquema `ruleset_battle_extras`, `BattleExtraRules.hpp`) reúne reglas de combate
que el original no tiene; cada bloque está apagado hasta que aparece:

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

- **`critical`:** un golpe de técnica (no el contraataque, un remate solo con `finishers: true`, nunca el daño de un
  golpe bloqueado) tira `chance_percent`; un crítico hace el `damage_percent` de su daño dentro de los límites de daño,
  envía `CriticalHit` y suelta una chispa de cada tipo de `burst`. Sin el bloque no se tira nada.
- **`win_stat_gain`:** tras ganar un combate cada estadística sube al menos la del enemigo más fuerte × el factor del
  número de enemigos / `divisor` (10, 12 y 16 con 1000 dan 1 %, 1,2 % y 1,6 %), y al menos `at_least`.
- **`won_bits`:** un combate ganado da el `percent` de los bits que dejan los enemigos vencidos (100 es lo del original).
  **Bits de combate:** la opción `battle_bits` del jugador luego los multiplica (x1, x2, x3 por defecto, x5;
  `BattleSetup::bitsMultiplier`, `scaledBits` en `core/aftermath.cpp`), sin pasar de lo que cabe en un `int32`; el
  tope de dinero de la bolsa aplica al sumarlos.
- **`stat_scaling`:** `stat_cap` sustituye el tope de estadísticas del combate; pasado el tope de diferencia una técnica
  normal gana potencia × exceso / ((exceso + `half`) × `divisor`); contra una defensa por encima de `knee` y del ataque
  del atacante, la potencia en la rodilla se escala por `scale` / (`scale` + exceso). El acierto ya mantiene la
  diferencia de velocidad dentro de ±999. El crecimiento del compañero por encima de 999 viene de los topes de las otras
  secciones (entrenamiento, cuidados).
- **`enemy_variety`:** una técnica por debajo de `weak_power_below` que el enemigo empezó la última vez pesa el
  `repeat_percent` de su prioridad, y esperar (una casilla vacía) el `empty_slot_percent`, como mínimo
  `empty_slot_min`.
- **`wild_evolution`:** un enemigo salvaje más débil puede evolucionar una vez a mitad de combate, si además está
  encendida la opción **Evolución salvaje** del jugador (pestaña de juego, apagada por defecto). `targets` dice en qué se
  convierte cada especie (`foe: foe_plus`, o `{ into: foe_plus, moves: [...] }` para elegir sus técnicas; si no, sus
  tres primeras técnicas de daño y su remate). Solo cuenta un combate salvaje normal: sin historia, copa, versus,
  cooperativo, aliados, límite de tiempo ni combate Folder. La forma nueva debe ser de mayor nivel que el enemigo y no
  pasar el del compañero; el compañero debe ser de nivel mayor, al menos `eligible.strength_percent` igual de fuerte
  (PV × (ataque + defensa)) y conservar el `eligible.partner_hp_percent` de sus PV. La primera vez que los PV del
  enemigo bajan al `roll.hp_percent` tira `chance` (`chance_far` si el compañero le saca `far_stages` niveles o más); al
  empezar el combate tira además `low_hp.chance` para evolucionar en `low_hp.threshold`. El enemigo se queda entonces en
  1 PV (el resto del daño guardado) hasta un fotograma tranquilo, el combate se congela `freeze_frames` fotogramas bajo
  un aura verde y en `change_frame` el enemigo toma la especie nueva: sus estadísticas son las del enemigo ×
  `stat_percent[nivel]` (100 por defecto), sus PV el `hp_percent` de ellas, sin estados, y deja el `bits_percent` de
  los bits. Si no llega un fotograma tranquilo en `wait_frames` cae el daño guardado. La caja final dice en qué se
  convirtió (`WildEvolved`, `BattleResult::wildEvolved`); el objeto que suelta sigue siendo el de la primera forma y el
  campo vuelve a mostrar el modelo de antes tras el combate.

Pruebas: `ExtrasTests.cpp` (cada bloque apagado y encendido, las fórmulas, la cura de apoyo, las marcas de remate de
paquete, la chispa de la especialidad añadida, el lector, la forma y la tirada de la evolución salvaje y el combate intacto
sin la regla), `SpecialtiesTests.cpp` (ruleset), `SpeciesFinisherTests.cpp`
(especies), `TechniquePagesTests.cpp` (pantallas).

## Rasgos

Los [rasgos de especie](../../architecture/rulesets.md#rasgos-traits) de cada luchador son `Combatant::traits`: los del
compañero son `Partner::traits()` (las formas de su vida actual), que ponen `BattleFighters::partnerCombatant` y
`BattleAdapter::start`; los de un luchador de versus y de un visitante cooperativo son el rasgo de su propia especie
(`BattlePartnerForms::traitsOf`); los enemigos no tienen. Los ganchos: `traitDamageRise` y `traitDamageTaken`
(`mechanics/attacks/TraitDamage.cpp`, que usa `classic/attack_resolution.cpp`: los aumentos por alcance, PV bajos,
versus y primer golpe antes del mínimo y del máximo, el daño recibido después), la marca del primer golpe
(`AttackInFlight::firstHit`, `FighterClash::firstHitSpent`), la probabilidad de crítico en `HitLanding.cpp`, la
probabilidad, las inmunidades y la duración de los estados en `applyMoveStatus`, `traitMpCost` (`usability.cpp`, también
para las técnicas ordenadas), `enemy_accuracy_points` en la probabilidad de acierto de la estrategia de daño original, y
las tiradas de herida y de aprendizaje en `core/aftermath.cpp`. Ninguno toca un remate ni el Contraataque. Las fórmulas
propias del sistema de combate Folder no los leen. Tests: `tests/core/BattleTraitTests.cpp`, y
`packages/session/tests/BattleAdapterTraitsTests.cpp` para de dónde salen los de cada luchador.

## Ventajas por nivel del jugador

Las `tamer_perks` del conjunto de reglas ([conjuntos de reglas](../../architecture/rulesets.md)) llegan al combate en
el luchador del compañero: `Combatant::learnRollBonus` se suma a la tirada de aprendizaje junto al bono de los
rasgos, y `wonBitsPercent` cambia los bits de un combate ganado después de `won_bits` (`core/aftermath.cpp:
partnerBits`). La sesión fija ambos (`BattleFighters::partnerCombatant`). Tests: `tests/rules/ExtrasTests.cpp` (bits),
`tests/core/BattleTraitTests.cpp` (aprendizaje) y `packages/session/tests/SessionPerksTests.cpp`.

## Clima

`BattleSetup::weather` (`BattleWeather`, guardado en `BattleScene::weather`) lleva el clima del campo y, por número de
especialidad (las base y luego las añadidas), el porcentaje que gana o pierde el daño de las técnicas
([weather](weather.md#efectos-del-clima)). `BattleAdapter::start` lo rellena solo en los combates de campo (tipo
normal, sin límite de tiempo, no duelo) desde el `WorldWeather` de la sesión mientras la opción «Efectos del clima»
está activa; si no, queda vacío y no cambia nada. `weatherDamageRise` (`mechanics/attacks/TraitDamage.cpp`) lo suma
junto a la subida de los rasgos en `classic/attack_resolution.cpp` y en la defensa del sistema Folder, sobre los mismos
movimientos (no remates ni Counter). La pantalla publica el clima y las especialidades favorecidas y frenadas
(`battle.weather.*`). Tests: `tests/core/BattleWeatherTests.cpp`.

## Paridad con el original

El combate se compara con el original regla por regla, cada una con su prueba, en
[battle: comparado con el original](battle-parity.md). Lo que falta está marcado ahí como **Hueco**. Las primeras
decisiones sobre qué copiar y qué no están en [Combate: primeras decisiones](../../history/battle.md).

### Elecciones nuestras

- **Cómo empieza un combate:** solo desde los guiones de los mapas (`start_battle`), como en el original. No hay
  encuentros al azar. Para probar está además `battle("")` en la consola y en los autotests
  (`apps/game/src/battle_trigger.cpp`).
- **Nadie puede atacar (#470):** el original no tiene límite de tiempo. Aquí un combate sin huida en el que ningún
  luchador en pie puede pagar una técnica (ninguno a mitad de ataque, ningún objeto volando, ningún remate) termina tras
  `ending.stalemate_seconds` (30) así. Gana el bando al que le queda mayor parte de su vida, los compañeros si empatan
  (`Battle::endStalemate`, test `a battle without flee that nobody can act in ends by the share of HP left`). Un combate
  con huida sigue sin límite.
- **La caja final dice cómo acabó**, victoria o derrota. El original no le pone título
  (`battle_ui.c: handleBattleEndBox`); el nuestro está para que todos lo entiendan. Una huida no tiene caja final (#179).
- **El nombre del enemigo:** el original no lo escribe, y el aspecto original tampoco. El moderno lo enseña en un panel
  con los HP del enemigo.

### El aviso del remate

- **Aviso del remate:** con la barra llena el original escribe «FINISH!!» y, en una caja gris, el botón cuadrado del
  mando y «PUSH» (un solo sprite de `BI_IN`). En el PC el cuadrado no dice nada, así que el aspecto original recorta
  el sprite a «PUSH» y pone en su sitio el aviso de la interfaz (`ui.prompt("extra")`, la clase `key` del tema) con
  la tecla de `extra` (Q por defecto) o el botón del mando en uso (el oeste: Cuadrado, X…), según el último
  dispositivo y los controles que haya asignado el jugador. Con un aviso de una o dos letras (Q, X, Y…) la caja queda
  donde la pone el original, a la derecha de «FINISH!!»; con uno más largo (el Cuadrado del mando) baja una fila, debajo
  de «FINISH!!», con el mismo borde derecho, y el botón del remate para el ratón (`.command.no-icon`) baja con ella.
  Con el ratón el remate sigue respondiendo al clic sobre la caja.

## Scripts de efecto

`EffectRunner` (`EffectRunner.hpp`) ejecuta los scripts de efecto de las técnicas (`assets::EffectScript`, leídos de
`effect/<técnica>/script.yaml`) como el original: `load` por técnica de cada luchador (`BTL_loadMoveEFE`), `start` corre el script de
inicio (`BTL_startEFE`) y devuelve la primera instancia que lanzó, `tick` es un fotograma de combate
(`BTL_tickEFEEngine`: suma el fotograma de cada sub-efecto activo y corre su script de tick) y `stop` corta un efecto
(`BTL_removeMoveEffect`). Cada ranura tiene su copia de los datos, la pila, las llamadas, `spawn` y los sub-efectos
siguen al original, así que cada sonido suena en el fotograma en que suena en el original.

Los sonidos salen por `EffectSounds`: `play_sound` llama a `play` (banco 8) y los ids 0x12 y 0x20–0x22 a `playHeld`,
que guarda la voz; la voz se para cuando su sub-efecto termina, como `EFE_SOUND_DATA`. Las sub-operaciones de golpe
(`check_collision`, `apply_*_hit`, `check_target_collision`, `is_target_unhit`) responden con el golpe de la simulación
(`noteHit`) en vez de las cajas de colisión del original. `hit_target` (`BTL_addAttackObjectToTarget`) marca al
objetivo como golpeado, que es lo que mira `is_target_unhit` (el `isHit` del original), y el daño sigue en la
simulación; Suposición: la marca dura hasta el siguiente inicio del efecto. Sin ella, el bucle de objetivos de Poison
Powder repetía su sonido sin fin. `random_in_range` es `customRandom`. Mejora documentada:
`stopAll` para todas las voces guardadas, mientras que `BTL_stopEFESounds` solo mira la primera (no avanza el puntero).

### Dibujo

Las demás sub-operaciones (`EffectTransformOps.cpp`, `EffectVectorOps.cpp`, `EffectDrawOps.cpp`, `EffectFighterOps.cpp`) hacen las cuentas del original en sus ejes (y hacia abajo) y
unidades (4096 es 1; ángulos de 4096 por vuelta, 512 en `_sin`/`_cos`), con las matrices de libgte (`RotMatrix`,
`RotMatrixYXZ`, `RotMatrixZYX`) y `matrixToEuler1`/`2` en `effect_math.cpp`. Los luchadores se leen por el puerto
`EffectBodies`: sitio, giro (`rotation.vy`), radio y alto de la tabla de especies, el tipo original
(`battle.effects.original_types`, la tabla de tipos originales de `effect_common.c`) y la matriz de cada nodo del
modelo que dibuja la app. `start` recibe atacante y objetivo (los del combate, como en el original); los
hijos heredan los del padre. Después de `tick`, `render` corre los scripts de render (`BTL_renderEFEEngine`) y deja en
`draws()` lo que dibujaron: `EffectSprite` (`BTL_renderProjectedSprite`, `BTL_renderCenteredSprite`: posición, color,
escala, texeles, pivote, giro, mezcla y fila de paleta) y `EffectModel` (`BTL_drawTMD`, `BTL_drawTMDYXZ`: objeto del
modelo, matriz con escala, color de `set_model_object_color` y desplazamiento de la animación UV). La batalla no sabe
de renderers.

La sesión (`BattleEffects`) pasa los luchadores y expone `draws()`; la app (`BattleEffectBodies`, `TechniqueEffects::setEffects`)
pone cada sprite como billboard con la textura `effect/<técnica>/texture` y su paleta (los colores con STP se mezclan con
la mezcla del sprite; tamaño en el mundo = texeles × escala / 32, que es lo que da la proyección del original con
`VIEWPORT_DISTANCE` 500) y cada objeto del modelo `effect/<técnica>/model` como su hueso con la matriz del efecto (los
demás huesos a cero), teñido con su color.

El proyectil dibujado sigue su propio script (Spit Fire avanza 35 unidades por fotograma desde el fotograma 11) y
termina cuando la simulación golpea (`noteHit`): la simulación manda, como pide la fila «Viaje del proyectil». El
fotograma del golpe sale del mismo script: al soltar el ataque, `ScriptedFlights` lo corre aparte, sin sonido, con
las comprobaciones de golpe midiendo los cuerpos, y la simulación espera hasta el fotograma en que toca al defensor, así
que el proyectil dibujado llega cuando llega el golpe.

## Tests

`dwe_battle_tests`: una prueba por regla, un valor del ruleset cambiado (el tope de daño), una estrategia cambiada
(un daño de prueba), la repetición con semilla y `runBattles`. Las pruebas lentas, "the user's disc, extracted: ...",
leen `DWE_CONTENT`: el catálogo con todas las técnicas del disco y un combate por cada pareja de especies (con paso 7).
