# API de la interfaz

Lo que el juego ofrece a los documentos de la interfaz (`ui/<pantalla>/`) y lo que acepta de ellos, pantalla por
pantalla. Un aspecto o un mod que rehace una pantalla trabaja contra esta lista: lo que está aquí es estable dentro de
una versión mayor, lo que no está puede cambiar sin aviso. Cómo se cargan y se pintan los documentos está en
[UI](../architecture/ui.md); el estilo de cada pantalla, en [aspectos](skins.md).

## Ajustes, comandos, estados, opciones y argumentos

- Un **ajuste** es un valor que el juego publica y el documento lee con `ui.setting("nombre")`. Cuando cambia, el
  documento recibe `on_setting(document, nombre)`.
- Un **comando** es lo que el documento manda con `ui.send(commands.Nombre, valor)` y el juego atiende: abrir un menú,
  usar un objeto, guardar; una opción que cambia va como `ui.send(option_ids.Nombre, valor)`. Las dos tablas salen del
  contrato (`ui/api/commands.lua`), y los documentos del propio juego nunca mandan un nombre escrito como texto. Un
  comando que el juego no conoce queda en el log como aviso, no se pierde en silencio.
- Un **estado** es lo que el documento cuenta con `ui.report("nombre", valor)` y el juego lee cuando lo necesita:
  por ejemplo si una página enseña ahora un modelo en 3D. Vale el último valor; no es una petición que el juego
  atienda una vez como un comando.
- Una **opción** es un ajuste del jugador (los de «Opciones»): el documento lo lee como un ajuste y lo cambia
  mandando su nombre con el valor nuevo.
- Un **argumento** es un valor con el que otro documento muestra este: `ui.show("nombre", modal, {clave = valor})`
  lo pasa y el documento lo lee en `on_show(document, args)`. `args` siempre es una tabla (vacía si no hay
  argumentos) y solo lleva sí/no, números y textos. Así un menú le dice al siguiente dónde empezar sin pasar por un
  ajuste del juego.

En un nombre, `<n>` es un número desde 0 y `<id>` un identificador (minúsculas, cifras y `_`). Así,
`hud.meter.<n>.value` cubre `hud.meter.0.value`, `hud.meter.1.value`...

## Funciones del motor y ayuda en el editor

- Una **función** es parte de la API propia del motor, igual en todos los documentos: la tabla `ui`, `hooks`, `t`,
  `document_name`, los manejadores que el documento define (`on_show`, `on_tick`...) y los métodos de sus elementos
  (`Element:set_class`) y eventos. Sin firma es un campo de solo lectura. Un test comprueba que lo declarado es justo
  lo que el motor da.
- `packages/content/schemas/ui_api/ui_api.d.lua` tiene esas funciones y las de los espacios de la API con sus parámetros, para
  el servidor de Lua (LuaLS): añade la carpeta a `workspace.library` en tu `.luarc.json` y el editor completa nombres
  y tipos. Los tests lo generan junto con esta página.

## Espacios de la API: consultas, acciones y eventos

Además de los ajustes sueltos, la interfaz tiene espacios con nombre (`clock`, `field`, `partner`, `bag`, `player`,
`options`, `battle`, `versus`, `story`, `dialog`, `naming`) que cualquier documento usa igual, sea de la interfaz de
serie o de otra:

- Una **consulta** lee el juego y devuelve una tabla nueva: `partner.status()`, `bag.slot(3)`, `clock.now()`.
  Cambiar esa tabla no cambia nada del juego.
- Una **acción** pide algo al juego: `bag.use(3)`, `options.set("digital_time", false)`. Comprueba sus argumentos y
  devuelve `true`, o `false` y por qué; el juego vuelve a comprobarlo y responde con un evento.
- Un **evento** llega a las funciones que el documento registra con `hooks.on("bag.changed", función)`. La función
  recibe una tabla con `version` (la de la tabla del evento), `name` (el ajuste que cambió) y `value`, y el documento.
  `hooks.off` la quita; un documento registra como mucho 64. Los eventos llegan también a los documentos ocultos: una
  pantalla que solo dibuja mientras se ve lo comprueba con `ui.is_visible(document_name)`.

Los espacios viven en `ui/api/<espacio>.lua` del paquete del juego y se cargan una vez, antes que cualquier documento.
Lo que ocultan las «Mejoras» apagadas también lo ocultan aquí: `partner.extras()` da `nil` si el jugador tiene
apagados los extras del estado.

## Maquetación

Una pantalla que se maqueta de dos formas pregunta cuál quiere el aspecto con `ui.layout("opción")`, que da el valor
que el aspecto pone a esa opción en esa pantalla o `nil` (`skin.yaml`, `layout:`; ver [aspectos](skins.md)). Los
scripts no preguntan por el id del aspecto (`ui.setting("ui_skin")`) ni por sus clases para decidir la disposición.

## Ids y niveles {#ids-and-tiers}

Además de su nombre, cada entrada tiene un id numérico estable, para que una interfaz escrita en otro lenguaje, o una
hecha para una consola chica, hable con el juego sin textos. `packages/content/packs/ui/contract.ids` los guarda: una
línea por entrada con su id, pantalla, tipo y nombre. El archivo solo crece. Una entrada nueva recibe el id siguiente,
una que el contrato ya no tiene queda en el archivo marcada `retired`, y un id nunca pasa a otra entrada. Mover una
entrada a otra pantalla cuenta como una entrada nueva. Corre `python3 packages/tooling/codegen/ui_contract.py ids`
después de cambiar el contrato; el build falla mientras el archivo esté viejo, y el lint del CI falla cuando un cambio
borra una línea o le cambia el número.

A un backend se le dice qué pantalla abrir por su índice, que el mismo archivo guarda tras las entradas (`screen`,
índice, nombre) y que `dwe_ui_contract.h` y `ui_api.d.ts` también dan por nombre. Una pantalla cuyas entradas son de un
espacio de nombres que otras también usan (la caja del nombre lee `naming`) no tiene archivo propio: está en `screens:`
de `contract.yaml`, con lo que muestra y lo que usa. El juego puede conocer una pantalla por un nombre más viejo que el
del contrato (`UiDesc::screenAliases`).

`packages/tooling/ci/contract_names.py`, parte del lint, lee los nombres que publican las fuentes del juego y los que
leen o envían los scripts de las interfaces, y falla con cada uno que no tiene fila en el contrato: sin ella un ajuste
no tiene id y un backend que no sea el de los documentos no lo recibe. `contract_names.yaml`, a su lado, lista los
pocos nombres que quedan fuera, cada uno con su razón. Un marcador es una parte entera entre puntos.

El build escribe el contrato como datos de C junto a `CommandId.hpp`: `dwe_ui_contract.h` con un `EntryId` por entrada
(`EntryId.hpp` para C++), el tipo de la clave (una entrada y hasta tres índices de sus marcadores), un descriptor por
entrada (tipo, valor, cotas de los índices, ritmo, pantalla, niveles) y un hash de todo lo que un backend usa. Los
tipos de la clave y del descriptor son fijos en `packages/ui_backend/include/dwe_ui_types.h`, que el header incluye.
Una interfaz hecha para otro hash no debe arrancar. `ui_contract.py ts` escribe los mismos nombres, tipos de valor e ids
para TypeScript en `packages/content/schemas/ui_api/ui_api.d.ts`.

Una entrada puede decir más que su valor, y todo es opcional:

| Campo | Qué dice |
|---|---|
| `id` | fija el id que la entrada ya tiene en `contract.ids`; uno distinto falla |
| `index` | por marcador: el `<n>` más alto, un conjunto de ids o `any` (`index: [8, bar_field]`) |
| `number`, `unit`, `min`, `max` | un Number como `int`, `real` (el valor por defecto), punto fijo `q16` o `q8`, en una unidad como `px`, `seconds` o `world`, dentro de un rango |
| `text`, `set`, `max` | un Text como `key` de texto, un `enum` de un conjunto cerrado, un `asset`, o un `literal` (el valor por defecto) de hasta `max` bytes |
| `rate` | `frame`, `change` (el valor por defecto) o `demand` (el de consultas y acciones) |
| `tiers` | las plataformas que la responden: `T0` (retro, memoria fija), `T1` (móvil y portátil), `T2` (escritorio), `T3` (web) |
| `fields`, `max` | lo que devuelve una consulta o acción que da un Table (ver [resultados](#results)) |

Los conjuntos de ids están al principio de `contract.yaml` (`id_sets`): listas cerradas de valores, los nombres de un
tipo (`of: Option`), o conjuntos abiertos que el juego llena al arrancar con lugar para `max` (especies, interfaces).
Un archivo de pantalla puede fijar los `tiers` de todas sus entradas; si no, cada entrada está en los cuatro, salvo
consultas y acciones, que esperan en T0 hasta que el juego las responda ahí. El build de T0 guarda solo sus entradas,
empacadas en 8 bytes cada una y sin nombres: `ui_contract.py size` imprime el tamaño de la tabla en los dos perfiles.

## Resultados {#results}

Toda consulta o acción cuyo valor es `Table` dice qué trae la tabla, para que un editor la complete y una interfaz en
otro lenguaje la lea sin adivinar:

```yaml
  - kind: Query
    name: "partner.techniques"
    value: Table
    max: 3
    fields: [slot:int, name:key, mp:int, target?.x:real, target?.y:real, marks*4:bool]
```

Un campo es un nombre y un tipo: `bool`, `int`, `real`, `text`, `key` (una clave de texto), `asset`, `any` o un conjunto
cerrado de ids. Un punto entra en una tabla propia (`target.x`). Tras el nombre, `*4` es una lista de hasta 4, `*any`
una lista sin tope declarado y `*0-4` una lista cuyo primer índice es 0, y `?` dice que puede faltar. `max` en la
entrada hace del resultado una lista de filas. Un resultado que puede ser `nil` termina en `?` en su firma.

Las definiciones de Lua (`ui_api.d.lua`) reciben una clase por resultado, `ui_api.d.ts` una interface, y los datos de C
un `dwe_ui_result` con sus `dwe_ui_result_field`; ahí también cada evento tiene el suyo (`version`, `name`, `value`). Los nombres y los tipos entran en el hash del contrato. Un test le
hace todas las consultas a los adaptadores del juego, con los ajustes vacíos y llenos, y compara lo que devuelven.

## Versiones

La API de la interfaz lleva su propia versión, aparte de la [API de Lua](lua-api.md): una versión menor añade
nombres, una mayor quita alguno o cambia lo que significa. Mientras sea 0.x describe lo que las pantallas usan hoy y
puede moverse entre versiones del juego.

| Versión | Cambios |
|---|---|
| 0.77.0 | La mesa de cartas tiene criaturas vivas: `card_duel.side.<n>.figure` (la imagen, vacía si se queda la pintada) con `.left`, `.top`, `.width` y `.height`, las acciones `figures_ready` y `figure:<evento>:<lado>:<milisegundos>`, y la opción `card_figures` |
| 0.76.0 | La orden `coop_trade_ask` le pide un intercambio al jugador cooperativo más cercano que esté al alcance; así la pista de su etiqueta se puede pulsar |
| 0.74.0 | El minimapa dice adónde lleva la salida que el jugador tiene al lado: `field.minimap().exit` (una clave de texto, o nil), del ajuste `hud.minimap_exit`; el evento `field.minimap` llega cuando cambia. El documento puede tener las capas `minimap-doors`, `minimap-talkers` y `minimap-shops` |
| 0.73.0 | El duelo de cartas enseña a jugar: `card_duel.lesson.*`, `card_duel.guide` y `card_duel.guide.<n>.*`, la vista `guide`, la entrada 3 del menú (Cómo se juega, tras la acción `guide_ready`) y, en el centro de cartas, `card_duel_hub.new` y las acciones `lesson` y `help`. La opción `card_motion` (`normal`, `fast` u `off`): cómo se mueven las cartas en la mesa. El comando `card_sound`: el sonido de una carta que se mueve, por su nombre en `duel/sounds`. El reporte `card_duel.fingers`: `own` cuando la mesa tiene todos los botones que un dedo necesita, y entonces los botones táctiles se esconden sobre ella |
| 0.72.0 | El calendario: la pantalla `calendar` con un ajuste por día (`calendar.day.<n>.cups`) y por copa (`calendar.cup.<n>.*`: su estado, nombre, grado, estandarte y lo que aún pide), la copa en la que se inscribió el jugador y hasta cuándo, y `calendar.revision`, que sube cuando algo de eso cambia. La opción `reduced_motion`: el movimiento decorativo de las pantallas se queda quieto |
| 0.71.0 | El menú de desarrollo en una sola ventana: sus ajustes del día, la hora y los valores de la partida (`dev_menu.*`, con `dev_menu.revision`) y su orden `dev_menu_filter`, que busca en una lista |
| 0.70.0 | La página de controles: la pantalla `controls` con sus ajustes (`controls.*`) y sus órdenes (`controls_open`, `controls_done`, `controls_capture`, `controls_capture_cancel`, `controls_swap`, `controls_reset`, `controls_reset_all`), y `control:<nombre>` como acción de un aviso, que dibuja esa tecla o ese botón sea cual sea el dispositivo en uso. Las filas del menú de cuidados dicen qué objeto gastan al momento (`hud.care.<n>.slot`, `.item`, `.item_count`) y `dwe.care()` los da. En la [interfaz C](https://github.com/Indie-Modding-Games/dw-engine/blob/main/packages/ui_backend/README.md) (1.7), `controls_revision` avisa de que el jugador cambió un control |
| 0.69.0 | Las especies que le faltan a otro jugador: en la sala en línea `online.current.species`, `online.current.start_anyway`, los campos `species`, `start_anyway` y `start_key` de `online.room()` y el aviso `species_gap`; en el versus el ajuste `versus.error_species` y el campo `species` de `versus.error()` |
| 0.68.0 | La opción `nature_volume` (0 a 10, 7 por defecto): el volumen del [ambiente de los mapas](../modules/game/ambience.md), e `island_nature` (activa por defecto): si los mapas del original también lo tienen |
| 0.67.0 | Las opciones `living_maps` y `camera_depth`: lo que se mueve en los mapas dibujados por capas y su profundidad al mover la cámara |
| 0.66.0 | El constructor de mazos de los duelos de cartas: la pantalla `card_deck` con sus ajustes (`card_deck.*`) y su orden `card_deck_action`. La tienda de sobres pone una carta en el mazo: `card_market.deck`, `card_market.card.<n>.in_deck`, la acción `deck` y el aviso `in_deck` |
| 0.65.0 | La caja de pausa tiene entradas propias: su argumento `options`, si las opciones se pueden abrir desde esta pausa (no en un combate, un guion o una escena). `options.list()` ya no da las 26 opciones que todos tienen puestas; `options.list("developer")` sí, para el menú de desarrollo. La zona segura de un teléfono: `safe_area.left`, `safe_area.top`, `safe_area.right` y `safe_area.bottom`, en píxeles |
| 0.64.0 | El mapa del mundo: los ajustes de la pantalla nueva (`world_map.level`, `label.<n>`, `badge.<n>`, `plate`, `card`, `way.<n>`, `route`, `filter.<n>`, `search_*`...), seis comandos (`world_map_tool`, `world_map_level`, `world_map_filter`, `world_map_way`, `world_map_result`, `world_map_player`) y tres informes con los que una piel dice al juego sus colores, lo que miden sus nombres y dónde están sus paneles ([cómo funciona](../modules/apps/game.md#mapa-del-mundo)). Sigue todo lo que el mapa publicaba antes. `Element:text_width` mide un texto en su fuente |
| 0.63.0 | Clásico o Retail: `options.style()` y `options.set_style(style)` sobre el grupo de estilo, cuyas opciones tienen un valor `classic` y otro `retail` en `options.list()`; `options.follows_host(name)`: si la opción la pone el anfitrión del cooperativo (`options.host.<name>`); las opciones `map_art` e `item_art`; el aviso `styles` de `software_notice` |
| 0.62.0 | La tienda de sobres de cartas (`card_market.*`), con una fila y un id por ajuste, y su orden `card_market_action`; la opción `card_shop`; `options.available(name)`: si está instalado el contenido que cambia una opción (`options.available.<name>`) |
| 0.61.0 | `ui.frames()`: los fotogramas dibujados hasta ahora, para que una página con tiempo cuente solo lo que estuvo en pantalla; la mesa de cartas (`card_duel.*`), con una fila y un id por ajuste |
| 0.60.0 | `title.hour`: la hora del ordenador del jugador al mostrarse la portada (0 a 23), para una primera pantalla que sigue el momento del día |
| 0.59.0 | Cada pantalla que muestra el juego tiene la suya en el contrato, con su índice en `contract.ids`: también las 12 cuyas entradas son de un espacio de nombres (`story_textbox`, `naming_box`, `pause_box`, `panel_home`, `care_hud`, `care_achievements`, `bug_report` y las cinco en línea). `save_slots` declara su argumento `fresh`. `options.value_of` también acepta el nombre de una opción. Un backend del header C recibe los argumentos de pantalla, los campos de los eventos, las respuestas de las consultas y las acciones por las claves del contrato, y las claves de texto, los enums, los assets y los números enteros como tales si los pide ([respuestas](../architecture/modules.md#ui-answers)) |
| 0.57.0 | Los ajustes que la interfaz clásica ya leía sin fila están en el contrato, cada uno con su id: las tiendas, los intercambios, la sala cooperativa, las ranuras y la máquina de guardado, el título y la partida nueva, el guardaobjetos, la caja de descartar, la rocola, las filas de las colecciones, el mapa del mundo, las cajas del entrenamiento, el curling, la inscripción a la copa y su cuadro, la pesca, la caja de huevos, los números del campo y el menú de desarrollo |
| 0.56.0 | Cada consulta que da una tabla dice sus campos en el contrato ([resultados](#results)), con una clase por cada una en las definiciones de Lua y una interface en TypeScript; `bag.slot()` da `care`, como ya decía el contrato |
| 0.55.0 | Las casillas de herramientas de la página del jugador como datos: `player.tools()` (id, owned, sprite, icon, icon_rect, gauge, gauge_full) a partir de los ajustes `player.tool.count` y `player.tool.<n>.<id>`; con más de cuatro herramientas se pasan de cuatro en cuatro; la pista de campo del kit de cacas en `carer.state()` (`hint`, `hint_x`, `hint_y`, `hint_angle`; ajustes `poop_care.hint*`) y el glifo de la acción `scoop` para `set_prompt`; la entrada Cuidador de `pause_menu` (clase `has-top-row` del panel en la rejilla del original) que abre `care_achievements` en su nueva sección `carer` (nivel, siguiente premio, racha limpia y medalla de cuidador maestro), con `carer.next_reward()`, `streak` y `streak_next` en `carer.state()` (ajustes `poop_care.streak*` y `poop_care.next_reward.*`); la recompensa de cada logro en `carer.achievements()` (`reward`; ajustes `poop_care.achievement.<n>.reward.*`); y `field.panels_shown()`, si se ven los paneles de estado del campo (ajuste `hud.shown`) |
| 0.54.0 | `Element:pixel_ratio()`: los píxeles de la ventana en un dp, para que un script ponga una caja en píxeles enteros (la burbuja de necesidades del HUD no se deforma mientras el compañero anda) |
| 0.53.0 | El tamaño y la opacidad de los botones táctiles y la frecuencia de actualización de la pantalla: las opciones `touch_scale`, `touch_opacity` y `refresh_rate`, y los ajustes `touch.available` y `refresh_rate.available` que dicen si la ejecución tiene botones táctiles o una frecuencia que pedir |
| 0.52.0 | `ui.upper` y `ui.lower` aceptan un idioma opcional y escriben las mayúsculas como él (İ e ı del turco, mayúsculas griegas sin tildes), y conocen las letras del vietnamita |
| 0.49.0 | El espacio de nombres `weather`: `weather.battle()` da el clima del campo en el combate en curso (`kind`, y las especialidades que favorece, `up`, y frena, `down`, como claves de texto), de los ajustes `battle.weather.kind`, `battle.weather.up.<n>.name` y `battle.weather.down.<n>.name`; la opción `weather_effects` |
| 0.50.0 | Los ajustes `partner.weather.likes` y `partner.weather.dislikes`: el clima que le gusta y el que no a la especie del compañero, para la página de estado (la opción `weather_effects`) |
| 0.48.0 | La página `traits` del menú del compañero: los ajustes `partner.traits.on` (el conjunto de reglas tiene rasgos) y la lista `partner.trait.<n>` con `id`, `name` y `description` (las claves de texto `trait_names.<id>` y `trait_descs.<id>`) y `species` (la forma de la que viene); la pestaña `perks` de la página del jugador: los ajustes `player.perks.on` (el conjunto de reglas tiene ventajas por nivel del jugador) y `player.perks.level.<n>` para los niveles 1 a 10, cada uno una lista `clave=valor` de las ventajas que fija ese nivel (claves de texto `pause_menu.perk.<clave>`) |
| 0.51.0 | `partner.profile.level`, la etapa del compañero (1 Bebé I a 6 Mega), y `evolution_notice.stage`, la etapa de la nueva forma cuando la escena de evolución la dibuja, para sus insignias de etapa, coloreadas con la tabla de colores de etapa de la skin (clases `.stage-<etapa>`, ver [skins](skins.md#colores-de-etapa)) |
| 0.47.0 | `carer.achievements()` da a cada logro que cuenta algo su `progress` y su `goal` (nil para uno sin contador), de los ajustes `poop_care.achievement.<n>.progress` y `poop_care.achievement.<n>.goal` (-1 si no tiene); la pantalla `care_achievements` pasa a ser una lista con una ficha de detalle y secciones |
| 0.46.0 | La pantalla `collections` entra en el contrato: sus ajustes `collections.medals.*` y `collections.cups.*`, el argumento `page` y el informe `collections.cup_filter`. Abierta desde el mostrador de la arena (argumento `counter`), confirmar envía `collections_enter_cup` con el id de la copa (`collections.cup.<n>.id`) y el rechazo del mostrador vuelve como la clave de texto `collections.notice`, subiendo `collections.notice_count` cada vez. El informe `collections.medal` nombra la medalla base conseguida que el juego gira en 3D en la ficha |
| 0.45.0 | Flechas de daño: `battle.numbers()` da a cada número un `advantage` (2 y 1 para una ventaja, -1 y -2 para una desventaja, 0 si no hay o con la nueva opción `damage_arrows` apagada), desde `battle.damage.advantages`. La opción `wild_evolution` ([combate](../modules/game/battle.md#extras-del-ruleset)). Los iconos de especialidades añadidas en la tira de versus: `versus.f.<n>.menu.<n>.icon_image` e `icon_images` en `versus.fighters()` |
| 0.44.0 | Las técnicas que añaden los paquetes: `partner.technique.pages` (las páginas de 56 celdas de la rejilla; de la celda 56 en adelante están ellas), `partner.technique.row.<n>.special` (la especialidad de cada fila pasada la primera página) y `partner.specialty.<n>.name` / `icon` (las especialidades añadidas de un ruleset); `battle.menu.<n>.icon_image` e `icon_image` en `battle.commands()`: el icono de una especialidad añadida |
| 0.43.0 | `player.city.ids`: los habitantes de la pestaña Ciudad por id de especie, para que una especie de un pack de la lista encuentre su casilla del gráfico por id |
| 0.42.0 | `options.value_of(option, value)`: el valor que toma una opción para un valor publicado, según sus reglas tal como las da `options.list()`, las que aplica `options.get`; una pantalla que lista filas propias junto a las opciones del juego las lee igual |
| 0.41.0 | Todos los comandos que envían las pantallas del juego entran al contrato, cada uno en su pantalla: el título (`main_menu`: `play`, `continue`, `erase`, `versus`, `title_options`, `title_skin_picker`, `title_landing`; `save_slots`, `new_game_mode`, `new_game_rules`, `new_game_randomizer`), las cajas del campo (`sleep_menu`, `save_machine`, `egg_box`, `destination_choice`, `fishing_bait`, `world_map`), las tiendas (`shop_menu`, `shop_haggle`, `shop_job_rules`, `card_shop`, `merit_shop`, `item_keeper`, `jukebox`, `trade_menu`, `discard_menu`, `tournament_schedule`), el `ds_settings` de la consola táctil y el `dev_menu` oculto (`dev_menu_run`, `dev_menu_close` y los interruptores `dev_tools` y `free_exploration`); `coop_open`, `coop_connect` y `coop_close` del lobby cooperativo, `battle_throw` del combate y la opción antigua `minimap_visible`. El `ui.send` de un addon ahora también los deja pasar. `ui/api/commands.lua` nombra además cada opción por su id en la tabla `option_ids`: `ui.send(option_ids.Vsync, true)` |
| 0.40.0 | La pantalla `bird_transport` entra al contrato: sus ajustes `bird.*` y el comando `bird_action`. La tabla `commands` (`ui/api/commands.lua`, generada) nombra cada comando por su id: `ui.send(commands.BirdAction, "up")` |
| 0.39.0 | `set_prompt` acepta `key:<nombre>` (`key:enter`, `key:backspace`): esa misma tecla, solo en el teclado; `help_prompt` en `options.list()`: la acción cuyo control nombra `{key}` en la ayuda de la opción |
| 0.38.0 | `free_exploration` y `dev_tools` dejan las opciones de `pause_menu`: son interruptores de desarrollo, en el menú de desarrollo oculto (Ctrl+Shift+F9); la pantalla `coop_duel` de los duelos amistosos entre jugadores en cooperativo, con sus ajustes `coop_duel.*` y los comandos `coop_duel_challenge`, `coop_duel_answer` y `coop_duel_cancel`; el espacio `carer`: la bolsita, el aviso de la tecla y la puntuación de cuidador de la recogida de cacas en `carer.state()` con `prompt_x` y `prompt_y` (ajustes `poop_care.prompt_x` y `poop_care.prompt_y`: dónde está en la ventana la caca o la papelera del aviso), sus avisos en `carer.notice()`, `carer.achievements()` y `carer.legacy()`, los eventos `carer.changed` y `carer.notice`, y las pantallas `care_hud` y `care_achievements`; los avisos de la evolución: el documento `evolution_notice` con `evolution_notice.cancel`, `evolution_notice.fill` y `evolution_notice.life`; `partner.evolution.hours_left` y `partner.life_short` en la página del compañero; `evoreq.random` para la evolución elegible al azar; las opciones `hold_to_cancel_evolution`, `evolution_timer_info` y `random_eligible_evolution`; `hard` como valor de la opción `difficulty`; el ajuste `battle_start_stance` (la opción Postura inicial de la pestaña Juego), y `battle.command` aceptando una postura durante la entrada de un combate Folder; se quitan las opciones `choice_cancel_closes`, `fair_sickness_chance`, `fair_evolution_average`, `fair_move_forgetting`, `fair_card_stock` y `art_fixes`: esos fallos del original se corrigen siempre |
| 0.37.0 | `helper` en `battle.state()`: un invitado en cooperativo cuyo compañero no está en el combate, cuya tira indica su tecla de ánimo |
| 0.36.0 | Cómo acabó el combate del anfitrión en el cuadro final de un invitado en cooperativo: `coop_battle.outcome` (victory, fled o defeat), que el titular de `coop_battle` nombra en vez de la invitación del combate |
| 0.35.0 | El aliado al que vuela el próximo objeto de un invitado en cooperativo: `battle.ally.<n>.throw_target` y `throw_target` en `battle.allies()` (las skins iluminan su tarjeta con la clase `throw-target`), y `bag.throw_pick`, activo mientras la bolsa es la de combate de un invitado, cuyas Q y E lo eligen (la bolsa enseña esa pista) |
| 0.34.0 | La razón del aviso gráfico: `software_notice.kind`, `software_notice.reason` y sus valores `software_notice.<valor>` ([diagnóstico gráfico](../architecture/graphics-diagnosis.md)) |
| 0.33.0 | El panel de órdenes del combate Folder: `battle.folder()` y sus ajustes `battle.folder.*` (la orden activa, su fase, las órdenes en espera, el objetivo, el enemigo de cada orden en espera, la barra de defensa y la ruptura, la postura, el punto de compromiso, las letras de los enemigos y a qué enemigos apuntan las órdenes, la técnica que reemplazó una orden), la opción `battle_system` y la opción de layout `strip` de las skins ([Combate Folder](../architecture/folder-battle.md)); la orden en curso de cada aliado en cooperativo (`order_key` en `battle.allies()`) |
| 0.32.0 | Modo software ([modo software](../architecture/software-mode.md)): las opciones `auto_quality`, `render_scale` y `frame_limit`, y el aviso `software_notice` con el ajuste `software_mode` |
| 0.31.0 | El menú del compañero marca su técnica potenciada (`partner.technique.<n>.boosted`, `partner.technique.choice.<n>.boosted`: su poder y su MP ya son los potenciados), y llega la opción `boosted_techniques` ([combate](../modules/game/battle.md#técnicas-potenciadas)) |
| 0.30.0 | Los medidores de necesidades y el aviso de peligro del campo: `partner.gauges()` (el hambre, el baño y el cansancio según se acumulan: `hud.gauge.<n>.label`, `need`, `value`, `max` y `fill`), `field.dangers()` y su evento `field.danger` (las marcas sobre los monstruos salvajes que aplastarían al compañero: `hud.danger.<n>.visible`, `x`, `y` y `hud.danger.revision`), y las opciones `need_meters` y `danger_alert` |
| 0.29.0 | La pantalla `coop_battle` dice a quien no puede cerrar el cuadro final a quién espera (`coop_battle.waiting`, y `coop_battle.starter.name`, `name_key` y `number` de quien la empezó) |
| 0.28.0 | Variantes de juego: `options.variant()` nombra la variante de la partida en juego (la clave del nombre de su modo, nil en el título) y `options.locked(name)` dice si esa variante fija una opción (ajustes `options.variant` y `options.locked.<name>`); `options.set` rechaza una opción fija ([variantes de juego](../architecture/game-variants.md)) |
| 0.27.0 | La sala muestra la dificultad cooperativa del anfitrión antes de que un invitado se marque listo (`online.current.coop_difficulty`, `coop_difficulty` y `coop_difficulty_key` de `online.room()`), y llega la opción `coop_open_to_join`: si una partida cooperativa que aloja el jugador admite jugadores nuevos con la partida en marcha, aplicada al momento a la sala que aloja |
| 0.26.0 | Nueve idiomas: el cuadro de nombre pasa páginas de letras (`naming_box.pages`, `naming_box.page`, `naming_box.page_name`, `page` en `naming.state()`), y `ui.upper` y `ui.lower` conocen las letras acentuadas, griegas y cirílicas |
| 0.25.0 | La etiqueta cooperativa dice cuándo un jugador entrena en el gimnasio (`coop_hud.tag.training`, `coop_hud.tag.<n>.training`) |
| 0.24.0 | Una partida en curso admite jugadores: la lista de salas muestra una partida en marcha con plaza libre como `in_progress` (las salas de `online.list()` ganan `in_progress`), la sala dice si su partida está en marcha y si admite jugadores nuevos (`online.current.in_progress`, `online.current.open_to_join`, `in_progress` y `open_to_join` de `online.room()`), y el anfitrión la abre o la cierra a jugadores nuevos (`online.set_open_to_join`, `online_open_to_join`) |
| 0.23.0 | Todos los compañeros luchan en un combate cooperativo: la tarjeta de un aliado cuenta atrás hasta que se levanta (`battle.ally.<n>.revive_seconds`, `revive_seconds` en `battle.allies()`), y la pantalla `coop_battle` enseña la cuenta atrás de cada compañero caído (`coop_battle.fighter.<n>.revive_seconds`) y deja elegir a qué compañero van los objetos del jugador (`coop_battle.target`, el comando `coop_battle_target`). Llega la opción `coop_difficulty` (off, standard o hard) |
| 0.22.0 | La pantalla `coop_trade` intercambia objetos entre dos jugadores cooperativos: la fase (`coop_trade.phase`), el otro jugador (`coop_trade.other.*`), la bolsa de este jugador (`coop_trade.bag.<n>.*`), las dos ofertas (`coop_trade.own.<n>.*`, `coop_trade.their.<n>.*`) y las dos marcas de listo, con los comandos `coop_trade_answer`, `coop_trade_add`, `coop_trade_take`, `coop_trade_confirm` y `coop_trade_cancel`. La etiqueta de `coop_hud` dice cuándo se le puede pedir al otro jugador (`coop_hud.tag.trade`) |
| 0.21.0 | Salas de hasta cuatro jugadores: cada miembro dice cuándo su plaza está ocupada mientras su conexión aún se establece (`online.member.<n>.arriving`), y el HUD cooperativo muestra una etiqueta sobre cada uno de los otros jugadores (`coop_hud.tag.<n>.*` para el segundo y el tercero) |
| 0.20.0 | Los dos compañeros luchan en un combate cooperativo: la pantalla de combate lista los compañeros de los otros jugadores que luchan junto al de este (`battle.ally.<n>.*`, `battle.allies()`), y su compañero, su tira, su remate y su bolsa son los de este jugador. La pantalla `coop_battle` gana el papel `ally`, el MP de los luchadores, su bando y si uno es el de este jugador (`coop_battle.fighter.<n>.mp`, `.max_mp`, `.side`, `.mine`); las órdenes y los objetos van a su propio compañero |
| 0.19.0 | La pantalla `coop_battle` enseña el combate del anfitrión en la pantalla del invitado cooperativo: su papel (`coop_battle.role`), la fase, la vida de los luchadores (`coop_battle.fighter.<n>.*`), las órdenes del que empezó (`coop_battle.order.<n>.*`) y los objetos de su propia bolsa que puede lanzar (`coop_battle.item.<n>.*`), con los comandos `coop_battle_order`, `coop_battle_cheer`, `coop_battle_item` y `coop_battle_close` |
| 0.18.0 | Las salas enseñan datos reales: `online.room()` sigue la fase de la sala tal como la lleva la red (abierta, conectada, lista, jugando, cerrada) y el invitado ve el nombre del anfitrión. Las salas de la lista traen el nombre del anfitrión y el modo, las que ya juegan salen de la lista y la lista puede decir que se actualizó demasiadas veces (`list_limit`). El «solo por relevo» del perfil en línea (`online.profile().relay_only`, `online.set_relay_only(on)`, comando `online_profile_relay`) conecta las salas por el relé del servidor, así el otro jugador nunca sabe la dirección de esta máquina. Errores nuevos: `server_refused`, `no_relay`, `list_limit` (en línea) y `versus.error.refused`, `versus.error.no_relay` |
| 0.17.0 | Llega el espacio `online`: la lista de salas públicas (`online.list()`), la sala en la que está el jugador (`online.room()`), los modos (`online.modes()`) y el estado de las pantallas (`online.state()`), con sus pasos (`online.host`, `online.join`, `online.join_by_code`, `online.quick_match`, `online.set_ready`, `online.start`, `online.leave`...) y el evento `online.changed`. Los pasos de la sala son los comandos del lobby cooperativo (`coop_host`, `coop_join` con código, `coop_ready`, `coop_start`). El perfil en línea del jugador (`online.profile()`, `online.icons()`, `online.save_name`, `online.set_icon`) y `online.retry` tras un fallo. Las pantallas nuevas `online_hub`, `online_profile`, `online_status`, `online_rooms` y `online_room` solo leen por él. La pantalla `coop_hud` enseña la etiqueta sobre el otro jugador de la partida cooperativa (`coop_hud.tag.*`) y sus avisos (`coop_hud.notice.*`) |
| 0.16.0 | El trabajo en la tienda mejorado: la barra gana `shop_job.top`, `shop_job.bonus`, `shop_job.bonus_icon`, `shop_job.bonus_icon_rect`, `shop_job.tier` y `shop_job.improved` (también en `field.shop_job()`), y el comando `shop_job_rules` (el botón ? que abre el panel de reglas). Llega la opción `shop_job_mode`. Las pantallas nuevas `shop_haggle` y `shop_job_rules` se describen en la [referencia del trabajo](../reference/shop-job.md#interfaz) |
| 0.15.0 | Llegan los espacios `story` (el cuadro de texto de la historia: `story.textbox()`, `story.choice()`, `story.input()`; las acciones `story.advance`, `story.choose` y `story.cancel`; los eventos `story.changed`, `story.text` y `story.input`), `dialog` (el diálogo de guardar: `dialog.state()`, `dialog.options()`, `dialog.answer`, `dialog.cancel`, el evento `dialog.changed`) y `naming` (la caja del nombre: `naming.state()`, `naming.cell`, `naming.write`, `naming.erase`, `naming.accept`, el evento `naming.changed`). Nuevos ajustes `story_textbox.speaker`, `speaker_kind`, `options`, `first_option`, `input` y `page`, y los comandos `story_advance`, `story_choose`, `story_cancel`, `naming_write`, `naming_erase` y `naming_accept`. Las pantallas `story_textbox`, `dialog` y `naming_box` solo leen por ellos. Un addon solo los manda mientras su cuadro espera al jugador |
| 0.14.0 | Llega el espacio `battle`: el estado del combate, los luchadores, la tira de órdenes, el golpe final, la apertura, los números, las barras de los enemigos, el grito, la caja del final y lo que enseña un combate de copa (`battle.match()`), con sus acciones (`battle.command`, `battle.charge`, `battle.open_bag`, `battle.close_bag`, `battle.close`, `battle.end_count`, `battle.end_counted`) y eventos (`battle.started`, `battle.ended`, `battle.phase`, `battle.changed`...). Las pantallas `battle` y `tournament_match` solo leen por él. Llega el espacio `versus`: cada vista del versus en línea (`versus.state()`, `versus.setup()`, `versus.lineup()`, `versus.fighters()`, `versus.score()`...), sus pasos (`versus.step`, `versus.pick`) y su evento (`versus.changed`); la pantalla `versus` solo lee por él y por `battle.intro()`. Un addon solo manda las órdenes del combate en su momento: las del combate en la fase `fight`, cerrar la bolsa con la bolsa abierta y las de la caja del final en la fase `end` |
| 0.13.0 | Llega la pantalla `battle` con la tira de órdenes (`battle.menu.<n>.*`, con `mp_cost`, los PM que cuesta cada técnica), las barras de los luchadores y lo que el combate manda de vuelta |
| 0.12.0 | Los avisos entran en el contrato: `pause_box`, `field_item_notice`, `award_notice`, `fishing_notice`, `save_indicator`, `money_box`, `lives_box` y `ui_notice`, con sus ajustes y comandos |
| 0.11.0 | Complementos (addons de tipo `plugin`, [interfaces](ui-addons.md)): documentos sobre cualquier interfaz. Opción `ui_plugins` y ajuste `ui_plugins.count` |
| 0.10.0 | Addons de interfaz ([interfaces](ui-addons.md)): `ui_addon`, `ui_addons`, `ui_addon.name.<id>`, `ui_addon.safe`, `ui_addon.problem` y `ui_addon_reload`; el aviso `ui_notice`. El `ui.send` de un addon solo deja pasar los comandos y opciones del contrato |
| 0.9.0 | La API propia del motor (`ui`, `hooks`, `t`, `document_name`, los manejadores `on_*` y los métodos de elementos y eventos) entra en el contrato como funciones. Se generan definiciones para el servidor de Lua en `packages/content/schemas/ui_api/ui_api.d.lua` |
| 0.8.0 | Pantallas: el juego pide una pantalla y la interfaz activa decide qué documento la enseña. La interfaz por defecto se describe en `ui/addon.yaml` del paquete del juego |
| 0.7.0 | Llegan los estados (`ui.report`): los menús cuentan al juego qué retrato en 3D dibujar (`pause_menu.portrait`, `pause_menu.medal`, `partner_menu.portrait`) en vez de que el juego lea sus clases |
| 0.6.0 | Llegan los espacios `clock`, `field`, `partner`, `bag`, `player` y `options` con sus consultas, acciones y eventos, y `hooks.on`/`hooks.off`. El HUD y las opciones de los menús ya leen por ellos |
| 0.5.0 | El HUD lee del juego sus reglas: `hud.clock.night`, `hud.clock.phase` y `hud.meter.<n>.mood`. Su script se parte en `presenter.lua` (qué enseña) y `view.lua` (cómo lo dibuja) |
| 0.4.0 | Llega la pantalla `skin_picker`, la caja del primer arranque que pregunta el aspecto: `ui_skin`, `ui_skin_preview` y `skin_picker_done` |
| 0.3.0 | Llegan los argumentos de `ui.show` y `on_show(document, args)`. Se va `pause_menu.start_entry`: el menú del compañero le pasa `entry` al menú de pausa al volver |
| 0.2.0 | Llega `ui.layout`. Se van `pause_menu.evolutions` y `open_evolutions`, la pestaña de evoluciones del menú del compañero que ya no usa ningún aspecto, y la opción `ui_skin` del menú del compañero, que ahora pregunta por su maquetación |
| 0.1.0 | La lista de lo que usan hoy el HUD, el menú de pausa y el menú del compañero |

La lista sale de `packages/content/packs/ui/contract.yaml` y sus archivos por pantalla, de los que `packages/tooling/codegen/ui_contract.py` genera la tabla del juego, sus ids de comando y `ui/api/commands.lua`. Un test la compara con
`packages/content/schemas/ui_api/ui_api.json` (la misma lista para herramientas y editores, de la que este sitio hace las tablas de
abajo) y con lo que leen y mandan los scripts de cada pantalla; `DWE_WRITE_API_DOC=1` al correr los tests del juego reescribe el
JSON. Lo que aún no tiene texto en español sale en inglés. Cubre todas
las pantallas del juego. La que solo usa entradas de otra, como el cuadro de texto de la historia, no tiene tabla
propia: la primera tabla de la referencia dice de cuál las usa.

## Referencia

<!--@include: ../../.vitepress/lists/ui-api.es.md-->
