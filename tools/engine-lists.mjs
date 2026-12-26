// Writes the reference tables of the Lua API and the interface API from the lists dw-engine keeps next to its code and
// checks with its own tests. The pages in docs/modding/ include them (docs/.vitepress/lists/, never committed), so the
// tables always show the engine as it is now. It fails, naming it, when a page does not explain an event of the Lua API.
//
// Usage: node tools/engine-lists.mjs [--ref <branch or commit>] [--engine <dw-engine checkout>] [--published <url>]
//   --ref        what to read from GitHub (default: main)
//   --engine     read a checkout on this computer instead, to see a change before it is merged
//   --published  the engine-lists.json of the published site: says whether the lists changed since it was built
import { createHash } from "node:crypto";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { luaApiMarkdown, unexplainedEvents } from "./lists/lua-api.mjs";
import { uiApiMarkdown, untranslated } from "./lists/ui-api.mjs";

const repository = "Indie-Modding-Games/dw-engine";
const listFiles = [
  "packages/content/schemas/ui_api/ui_api.json",
  "packages/content/schemas/lua_api/lua_api.json",
];
const languages = [
  { language: "en", folder: "" },
  { language: "es", folder: "es" },
];

const toolsFolder = dirname(fileURLToPath(import.meta.url));
const docsFolder = join(toolsFolder, "..", "docs");
const listsFolder = join(docsFolder, ".vitepress", "lists");
const requestTimeout = 30_000;
const attempts = 5;

const { values: options } = parseArgs({
  options: {
    ref: { type: "string", default: "main" },
    engine: { type: "string" },
    published: { type: "string" },
  },
});

async function get(url, headers = {}) {
  for (let attempt = 1; ; attempt++) {
    const answer = await fetch(url, { headers, signal: AbortSignal.timeout(requestTimeout) }).catch((error) => error);
    if (answer.ok) {
      return answer.text();
    }
    const problem = answer.status ? `answered ${answer.status}` : answer.message;
    const passing = !answer.status || answer.status === 429 || answer.status >= 500;
    if (!passing || attempt === attempts) {
      throw new Error(`${url} ${problem}`);
    }
    console.log(`${url} ${problem}, trying again`);
    await wait(attempt * 2_000);
  }
}

// GitHub's API, not raw.githubusercontent.com: that one turns the Actions runners away with a 503 for minutes at a time.
function api(path, accept) {
  const token = process.env.GITHUB_TOKEN;
  return get(`https://api.github.com/repos/${repository}/${path}`, {
    accept,
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  });
}

async function listReader() {
  if (options.engine) {
    return { commit: "local", read: (file) => readFile(join(options.engine, file), "utf8") };
  }
  // One commit for both lists, so a merge in the middle of the run cannot mix two versions.
  const commit = (await api(`commits/${options.ref}`, "application/vnd.github.sha")).trim();
  return { commit, read: (file) => api(`contents/${file}?ref=${commit}`, "application/vnd.github.raw+json") };
}

async function publishedHash(url) {
  try {
    return JSON.parse(await get(url)).hash;
  } catch (error) {
    console.log(`The published site does not say which lists it has (${error.message})`);
    return null;
  }
}

const { commit, read } = await listReader();
const texts = await Promise.all(listFiles.map(read));
const hash = createHash("sha256").update(texts.join("\0")).digest("hex");
const [uiApi, luaApi] = texts.map((text) => JSON.parse(text));
const spanish = JSON.parse(await readFile(join(toolsFolder, "lists", "ui-api.es.json"), "utf8"));

await mkdir(listsFolder, { recursive: true });
const missing = [];
for (const { language, folder } of languages) {
  const summaries = language === "es" ? spanish : undefined;
  await writeFile(join(listsFolder, `ui-api.${language}.md`), uiApiMarkdown(uiApi, language, summaries));
  await writeFile(join(listsFolder, `lua-api.${language}.md`), luaApiMarkdown(luaApi, language));
  const page = join(folder, "modding", "lua-api.md");
  const unexplained = unexplainedEvents(luaApi, await readFile(join(docsFolder, page), "utf8"));
  missing.push(...unexplained.map((event) => `docs/${page} does not explain the event ${event}`));
}
await mkdir(join(docsFolder, "public"), { recursive: true });
await writeFile(join(docsFolder, "public", "engine-lists.json"), `${JSON.stringify({ commit, hash }, null, 2)}\n`);
console.log(`Interface API ${uiApi.version} and Lua API ${luaApi.version} from ${repository} at ${commit}`);
console.log(`${untranslated(uiApi, spanish).length} texts of the interface API have no Spanish yet and show in English`);

if (options.published) {
  const changed = (await publishedHash(options.published)) !== hash;
  console.log(changed ? "They changed since the site was published" : "The published site already has them");
  if (process.env.GITHUB_OUTPUT) {
    await appendFile(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
  }
}
if (missing.length > 0) {
  console.error(missing.join("\n"));
  process.exitCode = 1;
}
