# Interface

Everything drawn over the game: menus, the HUD, dialogs, the minimap, the languages and the controls. An interface is a piece that can be swapped, and the engine offers all of them the same API. There are two: **Classic**, the one the game starts with, and **Orion**, which comes inside the game on Linux and Windows and is chosen in the options.

**Code:** [dw-ui-classic](https://github.com/Indie-Modding-Games/dw-ui-classic) (Classic) and [dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern) (Orion), each in its own repository; what they stand on, in `packages/engine/ui` and `packages/screens`.

## One source of truth

| Question | The page that answers it |
|---|---|
| Why there are two, and what happens when one fails | [The two interfaces](../how/interfaces.md) |
| How the interface and the engine talk | [UI](../architecture/ui.md) |
| Changing a Classic menu | [Editing menus](../guides/edit-menus.md) and [Editing screens](https://github.com/Indie-Modding-Games/dw-ui-classic/blob/main/docs/en/editing-screens.md), in its repository |
| Writing an Orion screen, and which are done | [dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern/blob/main/docs/en/screens.md), in its repository |
| Making a skin | [Skins](../modding/skins.md) |
| Making a whole interface | [Community interfaces](../modding/ui-addons.md) and its [API](../modding/ui-api.md) |
| What each key and button does | [Controls](../architecture/controls.md) |
| Texts and languages | [The languages](../how/languages.md) in short, [Localization](../architecture/localization.md) and [Translating](../guides/translate.md) |

When two pages disagree, the one in this table wins and the other one is fixed.

**Decisions behind it:** [RmlUi](../adr/0009-rmlui.md) for Classic, [two interfaces behind one contract](../adr/0031-two-interfaces-behind-one-contract.md) and [actions, never keys](../adr/0014-gamepads-and-input.md).
