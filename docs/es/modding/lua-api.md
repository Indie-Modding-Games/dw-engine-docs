# API de Lua

Lo que un mod puede hacer desde Lua: su script de entrada, los eventos del juego que escucha y las funciones que el
juego le publica. Cómo está hecho por dentro (sandbox, presupuestos, registro de funciones y eventos) está en
[script](../modules/engine/script.md).

> **Versión 1.4.0 (2026-11-07).** Llegan el script de entrada de los mods, los eventos del juego y sus tablas
> versionadas (abajo), y `api` pasa a ser obligatoria en los paquetes de las capas `mods` y `user`. Nada de lo que ya
> existía cambia: un mod escrito para la 1.3 sigue funcionando si declara `api: "1.x"` o `api: "1.3"`.
>
> **Versión 1.5.0 (2026-12-11).** `story.warp_to` acepta también el id de un mapa, llega `story.map_number` y los
> mapas que añade un paquete corren su propio módulo de historia ([mapas nuevos](new-maps.md#historia)). Un mod escrito
> para la 1.4 sigue funcionando.
>
> **Versión 1.6.0 (2026-12-11).** Llegan las [órdenes de servicio](story.md#órdenes-de-servicio) de la historia, con
> los [registros anchos y las reclutas por id](story.md#registros-y-reclutas-de-paquete). Un mod escrito para la 1.5
> sigue funcionando.
>
> **Versión 1.7.0 (2026-12-12).** Llegan las órdenes del [dialecto extendido](story.md#dialecto-extendido) (aritmética
> de registros anchos, `partner_species`, las gemelas anchas de las órdenes de especie y de viaje,
> `spawn_daily_item`), y las órdenes y lecturas de objetos de la historia aceptan el [id de un
> objeto](story.md#objetos-por-id) además del número del original. Un mod escrito para la 1.6 sigue funcionando.
>
> **Versión 1.8.0 (2026-12-23).** Llegan las [órdenes de figuras](story.md#figuras) de la historia y su
> [vista entera](story.md#vista-entera). Un mod escrito para la 1.7 sigue funcionando.
>
> **Versión 1.9.0 (2026-12-24).** Sin órdenes nuevas: es la versión que pide un paquete cuyos mapas son
> [imágenes terminadas](packs.md#imágenes-terminadas). Un mod escrito para la 1.8 sigue funcionando.
>
> **Versión 1.10.0 (2026-12-25).** Llegan las [piezas que miran a un lugar](story.md#piezas-que-miran-a-un-lugar), con
> `story.hours` y `story.shows_facing`. Un mod escrito para la 1.9 sigue funcionando.

## El script de entrada

Si un paquete trae `scripts/main.lua`, el juego lo ejecuta una vez por partida, al empezar una nueva o al cargar una,
en el entorno del paquete y antes de lanzar `game.new_game` o `game.loaded`. Es el sitio para registrar los
manejadores de eventos:

```lua
-- scripts/main.lua de mi_mod
local dias = 0

hooks.on("clock.new_day", function(t)
  dias = dias + 1
  print("día " .. t.day .. " del año " .. t.year .. "; llevo " .. dias)
end)
```

- Los scripts de entrada corren en el orden de la pila, del paquete más bajo al más alto.
- El entorno de cada paquete es suyo: sus globales son estrictas (todo con `local`), `print` escribe en el log como
  `mod <paquete>: ...` y las tablas de la API son de solo lectura ([entornos](../modules/engine/script.md#entornos-de-los-mods)).
- Si el script falla, el error va al log con el nombre del paquete y la partida sigue.
- Lo que el script guarda en variables de Lua no pasa a la partida guardada: para eso están los disparadores y las
  variables de la historia ([capacidad](story.md#capacidad)).

## Eventos del juego

`hooks.on(evento, función)` registra un manejador. Cada manejador recibe **una tabla** con los campos del evento y
`version`, la versión de la tabla: un campo nuevo sube la versión menor de la API y no cambia `version`; quitar o
cambiar uno sube las dos. Cada manejador recibe su propia copia de la tabla, así que cambiarla no afecta a los demás.
Un evento que el juego no publica es un error de `hooks.on`.

| Evento | Cuándo |
|---|---|
| `field.map_entered` | El jugador está en un mapa: al empezar la partida (`previous` es nil) y tras cada cambio de mapa |
| `field.map_left` | El jugador deja un mapa por otro (`next`), justo antes de `field.map_entered` del nuevo |
| `battle.started` | Empieza un combate. `kind`: `normal`, `tournament`, `arena` o `versus`; `enemies`, cuántos rivales; `first_enemy`, el id de la especie del primero; `scripted`, si lo abre la historia |
| `battle.ended` | Termina un combate y ya se dieron sus premios. `outcome`: `victory`, `fled` o `defeat`; `recruit`, el residente que se une a la ciudad, si hay uno |
| `evolution.evolved` | El compañero evoluciona de una especie (`from`) a otra (`to`), por id |
| `clock.new_day` | Empieza un día nuevo (la medianoche del compañero) |
| `inventory.item_used` | El jugador usa un objeto con el compañero; `context` es `field` (en combate todavía no se lanza) |
| `game.new_game` | Empieza una partida nueva con el compañero `partner` |
| `game.loaded` | Se cargó una partida y el juego sigue |

Los manejadores de un paquete tienen un presupuesto por evento y otro por fotograma; uno que falla va al log y los
demás siguen ([presupuestos](../modules/engine/script.md#presupuestos-de-un-script-para-quien-hace-mods)).

## Funciones publicadas

El juego publica en la VM de la historia la tabla `story`, la de los scripts de eventos: un mod la usa con los mismos
nombres ([API de historia](story.md)). Las que esperan (mostrar un texto, mover un personaje) solo se pueden
llamar desde una sección de historia, que el motor avanza fotograma a fotograma; desde un manejador de evento, la
llamada falla. Leer y cambiar disparadores y variables (`story.trigger`, `story.set_trigger`, `story.var`,
`story.set_var`…) funciona en cualquier sitio:

```lua
hooks.on("battle.ended", function(t)
  if t.won then
    -- 300: una variable extra que el ruleset del mod añade (story.md, «Capacidad»)
    story.set_var(300, story.var(300) + 1)
  end
end)
```

## Referencia generada

El sitio hace esta parte con `packages/content/schemas/lua_api/lua_api.json`, que los tests de sesión del motor comparan
con el código (`packages/session/tests/game_hooks_tests.cpp`): con `DWE_WRITE_API_DOC=1` lo reescriben. Un evento nuevo
también necesita su fila en la tabla de esta página; sin ella el sitio no compila.

<!--@include: ../../.vitepress/lists/lua-api.es.md-->
