# La interfaz: cómo llegó hasta aquí (2026)

::: warning Esto es historia
Decisiones y cambios de la interfaz Clásica de octubre a diciembre de 2026, que se conservan por sus razones. Cómo funciona ahora está en [UI](../architecture/ui.md), y por qué hay dos interfaces en el [ADR 0031](../adr/0031-two-interfaces-behind-one-contract.md).
:::

## El aspecto original por defecto (21 de octubre)

Hasta entonces `ui/ui_skin.yaml` decía `default: modern`; ahora dice `default: original` con `fallback: modern`. Lo que
cambia y lo que no:

- Un jugador que ya eligió un aspecto lo conserva: el `ui_skin` guardado en `settings.yaml` manda sobre el de los
  paquetes. Solo quien no ha elegido ninguno (sin `ui_skin` guardado) empieza con el original. Lo prueban
  `apps/game/tests/core/skins/UiSkinSettingTests.cpp` (los dos casos) y `packages/engine/ui_rmlui/tests/SkinCatalogTests.cpp`.
- El original necesita las imágenes que extrae `dwx extract` desde la versión 2 del extractor (el paquete
  `ui_original` y las imágenes de la base que agranda). Con un contenido extraído antes, o sin él (los tests sin
  disco), el original no se ofrece y el juego empieza con el moderno, el de reserva, con un aviso en el log.
- `--ui-skin` y la consola siguen igual. Las rutas de autotest no leen los ajustes del jugador, así que corren con
  el original salvo que pidan otro; `route-skins.yaml` empieza ahora en el original y pasa al de prueba y al moderno.
- Un mod que reemplaza `ui/ui_skin.yaml` sigue mandando sobre el del paquete `game`.

El cambio llegó con el aspecto original completo (todas las pantallas que había; el cuadro de texto, `story_textbox`,
llegó después con el intérprete de historia y también tiene su hoja en el aspecto original), como se pidió.

## El nombre del mapa (20 de octubre)

| Decisión | Qué hace el motor |
|---|---|
| La fuente del nombre del mapa es un ajuste del jugador: la de mapa de bits del original o la moderna. Por defecto, la de mapa de bits desde la revisión de menús (QA-M08, 2026-10-30): el aspecto original escribe con ella todas sus ventanas; hasta entonces, la moderna (decisión del 2026-10-20) | Ajuste `text_font`; `default: original` en `original_look.yaml` |
| El HUD del motor se desvanece con alfa durante el cambio de mapa. El original no tiene HUD fijo en el campo: lo que dibuja (personajes, barras de estado de `partner_impl.c: renderStatusBars`, ventanas) queda detrás del rectángulo del fundido (capa 1 del orden, `fade.c: renderFade`) y se oscurece restándole el mismo gris; solo el nombre del mapa va delante (capa 0). Desviación aprobada (decisión del responsable de diseño, 2026-10-20) | `screen_fade` en el HUD, que baja la opacidad de sus paneles |
| El nombre del mapa va centrado exacto, sin imitar el desvío de unos píxeles del original (`x = 12 − (largo / 2) × 8` con los espacios de relleno), y sin opción para imitarlo (decisión del responsable de diseño, 2026-10-20) | `text-align: center` en `#map-title` |

La entrada de la fuente en las opciones se llamaba «Fuente del texto» hasta que llegó el aspecto original. Desde el 13 de
diciembre la opción `original` dibuja con la fuente proporcional, y un fichero de antes que decía `original` también; la
del propio juego es `classic`.

## Aspectos: una forma genérica (21 de octubre)

Un aspecto marca elementos de un documento compartido con `document_classes`, y nombra un aspecto de reserva
(`fallback`). Las dos cosas se añadieron al contrato sin romper los `skin.yaml` de antes. Se eligió el mecanismo genérico
en vez de copiar el documento del HUD para el aspecto original, o de darle un ajuste propio.

## Cómo se midió el aspecto original

En las capturas de referencia el campo sale 6 líneas más abajo que las
coordenadas de la descompilación y el combate 6 más arriba; las hojas usan lo que se ve (la captura) y lo dicen. Medido
de nuevo con los menús (2026-11-03, capturas de `dw-original` y de `local/ref-duckstation/ref`): las capturas
estiran en vertical las 228 líneas que se ven a 240 (×1,053 respecto al centro de la pantalla) y no tocan la
horizontal. Con esa corrección, los bordes de la caja del menú (40 a 150), de la ficha y del jugador (31 a 221) y de
la bolsa (16 a 126 y 197 a 225) caen donde dice la descompilación (`createMenuBox`, `createInventoryView`) y donde
los dibuja el aspecto, a un píxel; sin ella parecen 5 o 6 píxeles más altos. Para comparar, la captura se encoge a 228
líneas y se centra antes de medir. Las cifras de la ficha (HP, MP y los parámetros, la edad y el peso) van a la derecha de
sus campos, como las escribe `renderNumber` en la ficha del compañero (`game_menu.c`): una edad de una cifra queda en
la segunda celda; medidas contra la captura, la última cifra acaba en el mismo píxel (antes, 9 píxeles a la derecha
en HP y MP, 5 en los demás y la edad 8 a la izquierda). La
rejilla de la bolsa con varias filas sale de la descompilación (`createInventoryView`) y sus medidas de la captura con
un objeto.

## El aspecto DevVago, de #308 al contrato

- Lo que no volvió: la pestaña «Evoluciones» del menú del compañero, que llevaba al árbol del menú de pausa y volvía.
  Necesitaba un comando y un ajuste propios del juego (`open_evolutions`, `pause_menu.evolutions`), que la API de la
  interfaz quitó en su 0.2.0. Por eso el árbol tiene su pestaña «Árbol» en la tira mínima, entre Jugador y
  Prosperidad; la de Cartas no se ofrece, como en su versión.
- Arreglos sobre su versión: la tira mínima recorre sus pestañas sin el `nil + 1` de cuando la página abierta no
  estaba en ella (`index_of(...) or 1`); el mensaje de las técnicas no se borra al mover el foco; las barras de PV y PM
  de los demás aspectos siguen siendo las del máximo; y los nombres de la ciudad («Prosperidad») y de las páginas del
  compañero se escriben en cada refresco, así que un cambio de aspecto en vivo deja el nombre correcto. Sus clases de
  documento de entonces (`player-minimal-tabs`, `player-medals-on-profile`, `partner-compact`, `new-partner`) son
  ahora las opciones de `layout` y las clases `layout-*` del `<body>`; ninguna regla de su hoja depende de
  una clase que el código ya no pone. Las cajas de una carta (`card-detail`, `card-count-box`) se cierran también
  sin la animación del original (`menu: original` con `box: modern`), y se quitaron las reglas de ids que ya no
  existen (`#balance` del gimnasio, la tecla de la pestaña Evoluciones, `.on-options` de la portada).
- Arreglos de su diseño: el menú de la portada usa letra de 22dp, porque «Continuar partida» se salía de la caja, y
  «Nueva partida» solo se rellena de amarillo bajo el cursor (antes había dos filas marcadas); la comida favorita es
  una fila más del perfil del compañero, no el texto grande encima del retrato y de los parámetros; en el editor de
  técnicas, las técnicas equipadas van bajo la cuadrícula y no detrás; y en una ventana ancha la tienda se aparta a la
  derecha de la caja del dinero, que tapaba.
