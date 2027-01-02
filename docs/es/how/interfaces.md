# Las dos interfaces

La interfaz es todo lo que se dibuja encima del juego: los menús, las barras de vida, los diálogos, el mapa pequeño. Es
una pieza que se puede cambiar sin tocar el juego, y hay dos: **Clásica**, que conserva el espíritu del original, y
**Orion**, con un aspecto propio.

## Lo que nota el jugador

- **Opciones → Interfaz → Interfaz** elige entre ellas. Se empieza con la Clásica. Orion aparece la siguiente vez que
  abres el juego.
- Orion viene dentro del juego en Linux y Windows. En los demás sistemas, por ahora, solo está la Clásica.
- La Clásica tiene cuatro **skins**: original, cinta, pixel y devvago. Cambian el aspecto, no lo que hacen los menús.
- Los jugadores también pueden hacer interfaces enteras e instalarlas como un mod.
- Si una interfaz falla, el juego se abre igual, con la Clásica.

## Las reglas que no se mueven

- **El juego no sabe qué interfaz se dibuja.** A todas les ofrece la misma lista: lo que se puede leer, lo que se puede
  pedir y lo que puede pasar.
- **Esa lista solo crece.** Lo que una interfaz ya usa no se quita nunca, así que una vieja sigue funcionando.
- **Ninguna regla del juego vive en una interfaz.** Ella muestra y pide; el juego decide. Un menú no puede darte un
  objeto por su cuenta.
- **Una pantalla nueva sale en las dos.**
- **Siempre hay una interfaz.** Ningún fallo de una puede dejar al jugador sin menús.

## Cuando una falla

| Qué pasa | Qué hace el juego |
|---|---|
| El archivo de Orion falta, está dañado o es de otra versión | Se abre con la Clásica y deja una línea en el registro |
| La interfaz de un jugador no carga, o falla tres veces | Cambia a la Clásica y avisa; tu elección sigue guardada |
| No se ve nada y no puedes llegar a las opciones | Abre el juego con `Shift` pulsado, o con `--safe-ui`: usa la Clásica |

## Cómo está hecho

```mermaid
flowchart TB
  game["el juego"] <--> contract["el contrato:<br/>leer, pedir, oír"]
  contract <--> classic["Clásica<br/>RmlUi y Lua"]
  contract <--> orion["Orion<br/>TypeScript y React"]
```

Cada interfaz vive en su repositorio: [dw-ui-classic](https://github.com/Indie-Modding-Games/dw-ui-classic) y
[dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern), que es el de Orion.

| Parte | Dónde, en dw-engine |
|---|---|
| El contrato: cada ajuste, orden y evento | `packages/content/packs/ui/contract.yaml` y su carpeta `contract` |
| Lo mismo en C, para una interfaz que trae su propio código | `packages/ui_backend/include` |
| Elegir una al arrancar, y qué hacer si falla | `packages/engine/ui/src/UiBackendChoice.cpp` |

El contrato le da un número a cada cosa, en `contract.ids`. Ese archivo lo escribe un script, y un número no se usa dos
veces.

## Por qué es así

- La Clásica fue la primera y a los jugadores les gusta. Pero el juego llamaba directamente a su biblioteca, así que nadie
  podía escribir otra interfaz sin cambiar el motor ([ADR 0031](../adr/0031-two-interfaces-behind-one-contract.md)).
- Orion se escribe con las herramientas que ya conoce la mayoría de quienes hacen interfaces.
- Las interfaces reciben acciones («aceptar», «volver») y nunca teclas. Por eso el teclado, el mando y el dedo funcionan en
  todas ([ADR 0014](../adr/0014-gamepads-and-input.md)).

## Dónde cambiarlo

| Quieres | Empieza en |
|---|---|
| Cambiar un menú de la Clásica | [Editar los menús](../guides/edit-menus.md) |
| Hacer una skin | [Skins](../modding/skins.md) |
| Hacer una interfaz entera | [Interfaces de la comunidad](../modding/ui-addons.md) y [lo que pueden usar](../modding/ui-api.md) |
| Añadir algo al contrato | La carpeta del contrato; luego `python3 packages/tooling/codegen/ui_contract.py ids` le da su número |

Cada interfaz tiene sus pruebas en su repositorio. Cuando algo nuevo entra en el contrato, míralo en las dos.

**La página larga:** [UI](../architecture/ui.md), con cada pantalla y cada skin de la Clásica.
