// Reads map.mjs: which part, mode and state each page has, and the sidebar of each language.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { modes, parts, sections, states } from "./map.mjs";

const docsRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const unlisted = new Set(["adr/template"]);

function pagesIn(folder) {
  return readdirSync(join(docsRoot, folder), { withFileTypes: true }).flatMap((entry) => {
    const path = folder ? `${folder}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      return entry.name.startsWith(".") || path === "es" || path === "public" ? [] : pagesIn(path);
    }
    return entry.name.endsWith(".md") ? [path.replace(/\.md$/, "")] : [];
  });
}

// "formats/*": the folder's index first, then the rest by name.
function expand(path) {
  if (!path.endsWith("/*")) {
    return [path];
  }
  const folder = path.slice(0, -2);
  const names = readdirSync(join(docsRoot, folder)).filter((name) => name.endsWith(".md")).sort();
  const isIndex = (name) => name === "index.md";
  return [...names.filter(isIndex), ...names.filter((name) => !isIndex(name))].map(
    (name) => `${folder}/${name.replace(/\.md$/, "")}`,
  );
}

function resolve(entries, inherited) {
  return entries.flatMap((entry) => {
    if (entry.pages) {
      return [{ title: entry.title, items: resolve(entry.pages, inherited) }];
    }
    const [path, marks] = Array.isArray(entry) ? entry : [entry, {}];
    return expand(path).map((page) => ({ page, ...inherited, ...marks }));
  });
}

const tree = sections.map((section) => ({
  title: section.title ?? parts[section.part],
  open: section.open ?? false,
  items: resolve(section.pages, { part: section.part, state: section.state }),
}));

const flat = (items) => items.flatMap((item) => (item.items ? flat(item.items) : [item]));
const marksOf = new Map();
for (const item of tree.flatMap((section) => flat(section.items))) {
  if (marksOf.has(item.page)) {
    throw new Error(`docs/.vitepress/map.mjs lists ${item.page} twice`);
  }
  marksOf.set(item.page, item);
}
const absent = ["", "es"].flatMap((dir) =>
  [...marksOf.keys()].map((page) => join(dir, `${page}.md`)).filter((file) => !existsSync(join(docsRoot, file))),
);
if (absent.length > 0) {
  throw new Error(`docs/.vitepress/map.mjs lists pages that do not exist: ${absent.join(", ")}`);
}
const missing = pagesIn("").filter((page) => !marksOf.has(page) && !unlisted.has(page));
if (missing.length > 0) {
  throw new Error(`docs/.vitepress/map.mjs has no place for: ${missing.join(", ")}`);
}

// What the labels over a page's title say: { part, mode, state, decision }, already in the page's language.
export function labelsOf(relativePath) {
  const spanish = relativePath.startsWith("es/");
  const language = spanish ? "es" : "en";
  const page = relativePath.replace(/^es\//, "").replace(/\.md$/, "");
  const marks = marksOf.get(page);
  if (!marks || page === "index") {
    return undefined;
  }
  return {
    part: marks.part,
    partText: parts[marks.part][language],
    decision: page.startsWith("adr/") ? (spanish ? "Decisión" : "Decision") : undefined,
    modeText: marks.mode && modes[marks.mode][language],
    state: marks.state,
    stateText: marks.state && states[marks.state][language],
  };
}

// `dir` is the language's folder: "" or "es/".
export function sidebarOf(dir, homeText) {
  const language = dir ? "es" : "en";

  function link(item) {
    const heading = readFileSync(join(docsRoot, dir, `${item.page}.md`), "utf8").match(/^# (.+)$/m);
    const text = item.short?.[language] ?? (item.page === "index" ? homeText : heading?.[1].replaceAll("`", ""));
    return { text: text ?? item.page, link: `/${dir}${item.page.replace(/(^|\/)index$/, "$1")}` };
  }

  const links = (items) =>
    items.map((item) =>
      item.items ? { text: item.title[language], collapsed: true, items: links(item.items) } : link(item),
    );
  return tree.map((section) => ({ text: section.title[language], collapsed: !section.open, items: links(section.items) }));
}
