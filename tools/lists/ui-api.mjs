// The interface API's reference as Markdown, from dw-engine's ui_api.json: the version, the screens without entries of
// their own and one table per screen.
import { escapeText } from "./text.mjs";

const words = {
  en: {
    version: "UI API version",
    emptyScreens: "Screens without entries of their own",
    screenColumns: "| Screen | What it shows | What it uses |",
    entryColumns: "| Name | Kind | Value | What it is |",
    source: "Comes from",
    kinds: {},
    values: { none: "—", boolean: "yes/no", any: "number or text" },
  },
  es: {
    version: "Versión de la API de la interfaz",
    emptyScreens: "Pantallas sin entradas propias",
    screenColumns: "| Pantalla | Qué enseña | Qué usa |",
    entryColumns: "| Nombre | Tipo | Valor | Qué es |",
    source: "Sale de",
    kinds: {
      setting: "ajuste",
      command: "comando",
      option: "opción",
      query: "consulta",
      action: "acción",
      function: "función",
      event: "evento",
      report: "estado",
      argument: "argumento",
    },
    values: { none: "—", boolean: "sí/no", number: "número", text: "texto", any: "número o texto", table: "tabla" },
  },
};

export const entryKey = (entry) => `${entry.kind} ${entry.name}`;

// texts: the summaries in the page's language, by screen and `kind name`; one that is missing shows in English.
export function uiApiMarkdown(list, language, texts = { entries: {}, screens: {} }) {
  const word = words[language];
  const lines = [`${word.version}: **${list.version}**.`];

  const emptyScreens = Object.entries(list.screens_without_entries);
  if (emptyScreens.length > 0) {
    lines.push("", `### ${word.emptyScreens}`, "", word.screenColumns, "|---|---|---|");
    for (const [screen, { summary, uses }] of emptyScreens) {
      const used = uses.split(", ").filter(Boolean).map((name) => `\`${name}\``);
      lines.push(`| \`${screen}\` | ${escapeText(texts.screens[screen] ?? summary)} | ${used.join(", ") || "—"} |`);
    }
  }

  for (const [screen, entries] of Object.entries(list.screens)) {
    lines.push("", `### \`${screen}\``, "", word.entryColumns, "|---|---|---|---|");
    for (const entry of entries) {
      const summary = escapeText(texts.entries[screen]?.[entryKey(entry)] ?? entry.summary);
      const source = entry.source ? ` ${word.source} \`${entry.source}\`.` : "";
      const kind = word.kinds[entry.kind] ?? entry.kind;
      const value = word.values[entry.value] ?? entry.value;
      lines.push(`| \`${entry.name}${entry.signature ?? ""}\` | ${kind} | ${value} | ${summary}${source} |`);
    }
  }
  return `${lines.join("\n")}\n`;
}

export function untranslated(list, texts) {
  const entries = Object.entries(list.screens).flatMap(([screen, all]) =>
    all.filter((entry) => !texts.entries[screen]?.[entryKey(entry)]).map((entry) => `${screen}: ${entryKey(entry)}`),
  );
  const screens = Object.keys(list.screens_without_entries).filter((screen) => !texts.screens[screen]);
  return [...screens, ...entries];
}
