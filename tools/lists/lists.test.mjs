import assert from "node:assert/strict";
import { test } from "node:test";

import { luaApiMarkdown, unexplainedEvents } from "./lua-api.mjs";
import { uiApiMarkdown, untranslated } from "./ui-api.mjs";

const uiApi = {
  version: "1.2.3",
  screens: {
    hud: [
      { name: "hud.meter.<n>.value", kind: "setting", value: "number", summary: "The meter <n>; `a<b>` stays code." },
      { name: "clock.now", kind: "query", value: "table", summary: "The time.", signature: "(): table", source: "clock" },
    ],
  },
  screens_without_entries: { textbox: { summary: "The text box.", uses: "story, clock" } },
};
const spanish = { entries: { hud: { "query clock.now": "La hora." } }, screens: { textbox: "El cuadro de texto." } };
const luaApi = {
  version: "1.4.0",
  event_table_version: 1,
  events: [
    { name: "field.map_entered", fields: [{ name: "map", type: "string" }, { name: "previous", type: "string?" }] },
    { name: "game.loaded", fields: [] },
  ],
  story: ["trigger"],
};

test("the interface API lists every entry, and a placeholder outside code is not an HTML tag", () => {
  const page = uiApiMarkdown(uiApi, "en");
  assert.match(page, /^UI API version: \*\*1\.2\.3\*\*\.\n/);
  assert.ok(page.includes("| `hud.meter.<n>.value` | setting | number | The meter &lt;n&gt;; `a<b>` stays code. |"));
  assert.ok(page.includes("| `clock.now(): table` | query | table | The time. Comes from `clock`. |"));
  assert.ok(page.includes("| `textbox` | The text box. | `story`, `clock` |"));
});

test("a text without Spanish shows in English and is counted", () => {
  const page = uiApiMarkdown(uiApi, "es", spanish);
  assert.ok(page.includes("| `clock.now(): table` | consulta | tabla | La hora. Sale de `clock`. |"));
  assert.ok(page.includes("| ajuste | número | The meter &lt;n&gt;"));
  assert.deepEqual(untranslated(uiApi, spanish), ["hud: setting hud.meter.<n>.value"]);
});

test("the Lua API lists every event with its fields and every story function", () => {
  const page = luaApiMarkdown(luaApi, "en");
  assert.ok(page.includes("| `field.map_entered` | `map` (string), `previous` (string or nil) |"));
  assert.ok(page.includes("| `game.loaded` | only `version` |"));
  assert.ok(page.includes("`story` functions (1):\n\n- `story.trigger`"));
});

test("an event a page does not explain is named", () => {
  assert.deepEqual(unexplainedEvents(luaApi, "\n| `game.loaded` | A game was loaded |\n"), ["field.map_entered"]);
});
