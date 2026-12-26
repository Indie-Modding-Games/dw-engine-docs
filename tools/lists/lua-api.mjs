// The Lua API's reference as Markdown, from dw-engine's lua_api.json: the version, each game event with its fields and
// the names of the story functions.
const words = {
  en: {
    version: "API version",
    tables: "Each event's table: version",
    columns: "| Event | Table fields, besides `version` |",
    optional: " or nil",
    noFields: "only `version`",
    functions: "`story` functions",
  },
  es: {
    version: "Versión de la API",
    tables: "Tabla de cada evento: versión",
    columns: "| Evento | Campos de la tabla, además de `version` |",
    optional: " o nil",
    noFields: "solo `version`",
    functions: "Funciones de `story`",
  },
};

export function luaApiMarkdown(list, language) {
  const word = words[language];
  const fieldText = ({ name, type }) => `\`${name}\` (${type.replace(/\?$/, word.optional)})`;
  return [
    `${word.version}: **${list.version}**. ${word.tables} ${list.event_table_version}.`,
    "",
    word.columns,
    "|---|---|",
    ...list.events.map(({ name, fields }) => `| \`${name}\` | ${fields.map(fieldText).join(", ") || word.noFields} |`),
    "",
    `${word.functions} (${list.story.length}):`,
    "",
    ...list.story.map((name) => `- \`story.${name}\``),
    "",
  ].join("\n");
}

// The events a page does not explain: each needs a row of its own in a table, `| `event` | when |`.
export function unexplainedEvents(list, page) {
  return list.events.map(({ name }) => name).filter((name) => !page.includes(`\n| \`${name}\` | `));
}
