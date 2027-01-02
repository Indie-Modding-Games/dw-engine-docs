# Interfaz

Todo lo que se dibuja encima del juego: los menús, el HUD, los diálogos, el minimapa, los idiomas y los controles. Una interfaz es una pieza que se puede cambiar, y el motor les ofrece a todas la misma API. Hay dos: **Clásica**, con la que empieza el juego, y **Orion**, que viene dentro del juego en Linux y Windows y se elige en las opciones.

**Código:** [dw-ui-classic](https://github.com/Indie-Modding-Games/dw-ui-classic) (Clásica) y [dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern) (Orion), cada una en su repositorio; su base, en `packages/engine/ui` y `packages/screens`.

## Una fuente de verdad

| Pregunta | La página que la responde |
|---|---|
| Por qué hay dos, y qué pasa cuando una falla | [Las dos interfaces](../how/interfaces.md) |
| Cómo se hablan la interfaz y el motor | [UI](../architecture/ui.md) |
| Cambiar un menú de la Clásica | [Editar los menús](../guides/edit-menus.md) y [Editar pantallas](https://github.com/Indie-Modding-Games/dw-ui-classic/blob/main/docs/es/editing-screens.md), en su repositorio |
| Escribir una pantalla de Orion y cuáles están hechas | [dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern/blob/main/docs/es/screens.md), en su repositorio |
| Hacer una skin | [Skins](../modding/skins.md) |
| Hacer una interfaz completa | [Interfaces de la comunidad](../modding/ui-addons.md) y su [API](../modding/ui-api.md) |
| Qué hace cada tecla y botón | [Controles](../architecture/controls.md) |
| Textos e idiomas | [Los idiomas](../how/languages.md) en corto, [Localización](../architecture/localization.md) y [Traducir](../guides/translate.md) |

Cuando dos páginas no coinciden, manda la de esta tabla y se corrige la otra.

**Decisiones detrás:** [RmlUi](../adr/0009-rmlui.md) para la Clásica, [dos interfaces detrás de un mismo contrato](../adr/0031-two-interfaces-behind-one-contract.md) y [acciones, nunca teclas](../adr/0014-gamepads-and-input.md).
