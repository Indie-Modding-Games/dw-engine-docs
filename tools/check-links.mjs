// Checks the built site: every link and picture between its pages exists, anchors included.
// `vitepress build` already stops on a link to a missing page; this adds the anchors, the pictures and the files.
// A bad anchor in a page that dw-engine writes only warns: it is fixed there, and must not stop this site.
//
// Usage: node tools/check-links.mjs [--external]
//   --external  also ask every address outside the site whether it is still there (slow; some sites refuse robots)
import { existsSync } from "node:fs";
import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const siteFolder = join(dirname(fileURLToPath(import.meta.url)), "..", "build", "site");
const base = process.env.DOCS_BASE || "/";
const checkExternal = process.argv.includes("--external");
const externalTimeout = 20_000;
const externalAtOnce = 8;

const engine = JSON.parse(await readFile(new URL("engine-pages.json", import.meta.url), "utf8"));
const enginePages = new Set(engine.pages.map((page) => page.replace(/\.md$/, ".html")));

const entities = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
const plain = (text) => text.replace(/&(amp|lt|gt|quot|#39);/g, (entity) => entities[entity]);
const valuesOf = (html, attribute) =>
  [...html.matchAll(new RegExp(`\\s${attribute}="([^"]*)"`, "g"))].map((match) => plain(match[1]));

const pages = (await readdir(siteFolder, { recursive: true })).filter((name) => name.endsWith(".html"));
if (pages.length === 0) {
  throw new Error(`No pages in ${siteFolder}: build the site first`);
}
const htmlOf = new Map(await Promise.all(pages.map(async (page) => [page, await readFile(join(siteFolder, page), "utf8")])));
const anchorsOf = new Map([...htmlOf].map(([page, html]) => [page, new Set(valuesOf(html, "id"))]));

// The file a path of the site answers with, as GitHub Pages picks it; null when there is none.
async function fileOf(path) {
  const name = path.replace(/^\/+/, "");
  for (const candidate of [name, `${name}.html`, join(name, "index.html")]) {
    const file = join(siteFolder, candidate);
    if (candidate && existsSync(file) && (await stat(file)).isFile()) {
      return relative(siteFolder, file);
    }
  }
  return null;
}

const problems = [];
const external = new Map();
let checked = 0;

for (const [page, html] of htmlOf) {
  const address = new URL(base + page.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, ""), "http://site");
  for (const link of new Set([...valuesOf(html, "href"), ...valuesOf(html, "src")])) {
    if (/^(mailto|data|javascript):/.test(link)) {
      continue;
    }
    const target = new URL(link, address);
    if (target.origin !== address.origin) {
      if (/^https?:$/.test(target.protocol)) {
        target.hash = "";
        external.set(target.href, page);
      }
      continue;
    }
    checked += 1;
    const path = decodeURIComponent(target.pathname);
    const file = path.startsWith(base) ? await fileOf(path.slice(base.length)) : null;
    const anchor = decodeURIComponent(target.hash.slice(1));
    if (!file) {
      problems.push(`${page}: ${link} does not exist`);
    } else if (anchor && anchorsOf.has(file) && !anchorsOf.get(file).has(anchor)) {
      const problem = `${page}: ${link} has no such section`;
      if (enginePages.has(page)) {
        console.warn(`To fix in dw-engine: ${problem}`);
      } else {
        problems.push(problem);
      }
    }
  }
}
console.log(`${pages.length} pages, ${checked} links between them, ${external.size} addresses outside`);

async function checkAddress([address, page]) {
  try {
    const answer = await fetch(address, { signal: AbortSignal.timeout(externalTimeout) });
    if (answer.status === 404 || answer.status === 410) {
      problems.push(`${page}: ${address} answered ${answer.status}`);
    } else if (!answer.ok) {
      console.log(`Not sure about ${address}: it answered ${answer.status}`);
    }
  } catch (error) {
    console.log(`Not sure about ${address}: ${error.message}`);
  }
}

if (checkExternal) {
  const pending = [...external];
  await Promise.all(
    Array.from({ length: externalAtOnce }, async () => {
      while (pending.length > 0) {
        await checkAddress(pending.pop());
      }
    }),
  );
}

for (const problem of problems.sort()) {
  console.error(problem);
}
console.log(problems.length === 0 ? "No broken links" : `${problems.length} broken links`);
process.exitCode = problems.length === 0 ? 0 : 1;
