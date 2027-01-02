import { parts } from "./map.mjs";
import { labelsOf, sidebarOf } from "./site-map.mjs";

const engineUrl = "https://github.com/Indie-Modding-Games/dw-engine";
const docsUrl = "https://github.com/Indie-Modding-Games/dw-engine-docs";
// The path the site is served under: "/", at its own address (docs.project-folder.com) and locally.
const sitePath = process.env.DOCS_BASE || "/";

// The site in two languages: English at the root, Spanish under es/ (the same file names in both).
const locales = {
  root: {
    dir: "",
    label: "English",
    lang: "en",
    text: {
      home: "Home",
      player: "Player guide",
      downloads: "Downloads",
      status: "Status",
      parts: "Parts",
      description: "Technical documentation of dwe, the native reimplementation of a classic raising RPG",
      outline: "On this page",
      editLink: "Edit this page",
      previous: "Previous",
      next: "Next",
      footer:
        "No assets, code or data from the original game. Not affiliated with or endorsed by its rights holders.",
      theme: "Appearance",
      menu: "Menu",
      backToTop: "Return to top",
      language: "Language",
    },
  },
  es: {
    dir: "es/",
    label: "Español",
    lang: "es",
    text: {
      home: "Inicio",
      player: "Guía del jugador",
      downloads: "Descargas",
      status: "Estado",
      parts: "Partes",
      description: "Documentación técnica de dwe, la reimplementación nativa de un clásico RPG de crianza",
      outline: "En esta página",
      editLink: "Editar esta página",
      previous: "Anterior",
      next: "Siguiente",
      footer:
        "Sin assets, código ni datos del juego original. No afiliado con los titulares de su licencia ni respaldado por ellos.",
      theme: "Tema",
      menu: "Menú",
      backToTop: "Volver arriba",
      language: "Idioma",
    },
  },
};

// The first page of each part, in the order of the sidebar.
const partPages = {
  game: "parts/game",
  interface: "parts/interface",
  engine: "parts/engine",
  content: "parts/content",
  modding: "modding/",
  launcher: "parts/launcher",
  android: "architecture/android",
};

function partLinks(locale) {
  return Object.entries(partPages).map(([part, page]) => ({
    text: parts[part][locale.lang],
    link: "/" + locale.dir + page,
  }));
}

function themeOf(locale) {
  const text = locale.text;
  const link = (path) => "/" + locale.dir + path;
  return {
    nav: [
      { text: text.player, link: link("player/") },
      { text: text.downloads, link: link("downloads") },
      { text: text.status, link: link("roadmap") },
      { text: text.parts, items: partLinks(locale) },
    ],
    sidebar: sidebarOf(locale.dir, text.home),
    outline: { level: [2, 3], label: text.outline },
    // The page carries its own address (transformPageData): VitePress runs this in the browser, without this file.
    editLink: { pattern: (page) => page.editUrl, text: text.editLink },
    docFooter: { prev: text.previous, next: text.next },
    footer: { message: text.footer },
    darkModeSwitchLabel: text.theme,
    sidebarMenuLabel: text.menu,
    returnToTopLabel: text.backToTop,
    langMenuLabel: text.language,
  };
}

function localeConfig(locale) {
  return {
    label: locale.label,
    lang: locale.lang,
    link: "/" + locale.dir,
    description: locale.text.description,
    themeConfig: themeOf(locale),
  };
}

// Anchors as GitHub makes them (accents kept, punctuation dropped), so the links between pages work the same in the
// repository and on the site.
function githubSlug(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, "")
    .replace(/\s/g, "-");
}

function escapeHtml(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

// Inline code is shown as written: v-pre keeps Vue from reading {{ }} in it as an expression. A long path or name may
// break after a slash, a :: or an underscore, so that a table with paths fits a phone; <wbr> is not copied with the text.
function literalInlineCode(md) {
  const codeInline = md.renderer.rules.code_inline;
  md.renderer.rules.code_inline = (tokens, index, options, env, self) => {
    tokens[index].attrSet("v-pre", "");
    const html = codeInline(tokens, index, options, env, self);
    const start = html.indexOf(">") + 1;
    return html.slice(0, start) + html.slice(start).replace(/(?<!<)(\/|::|_)(?=[\p{L}\p{N}])/gu, "$1<wbr>");
  };
}

// Mermaid blocks reach the page as their source, which the theme draws in the browser; v-pre keeps Vue off it.
function mermaidFences(md) {
  const fence = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens, index, options, env, self) => {
    const token = tokens[index];
    if (token.info.trim() === "mermaid") {
      return `<pre class="mermaid" v-pre>${escapeHtml(token.content)}</pre>`;
    }
    return fence(tokens, index, options, env, self);
  };
}

export default {
  base: sitePath,
  title: "dwe",
  srcExclude: ["adr/template.md", "es/adr/template.md"],
  outDir: "../build/site",
  cacheDir: "../build/cache",
  cleanUrls: true,
  transformPageData(page) {
    page.editUrl = `${docsUrl}/edit/main/docs/${page.relativePath}`;
    page.labels = labelsOf(page.relativePath);
  },
  // Mermaid is one large chunk, loaded only by the pages with a diagram.
  vite: { build: { chunkSizeWarningLimit: 4096 } },
  markdown: {
    anchor: { slugify: githubSlug },
    config(md) {
      literalInlineCode(md);
      mermaidFences(md);
    },
  },
  locales: {
    root: localeConfig(locales.root),
    es: localeConfig(locales.es),
  },
  themeConfig: {
    search: {
      provider: "local",
      options: {
        locales: {
          es: {
            translations: {
              button: { buttonText: "Buscar", buttonAriaLabel: "Buscar" },
              modal: {
                displayDetails: "Ver el detalle",
                resetButtonTitle: "Borrar la búsqueda",
                backButtonTitle: "Cerrar",
                noResultsText: "Sin resultados para",
                footer: { selectText: "abrir", navigateText: "moverse", closeText: "cerrar" },
              },
            },
          },
        },
      },
    },
    socialLinks: [{ icon: "github", link: engineUrl }],
  },
};
