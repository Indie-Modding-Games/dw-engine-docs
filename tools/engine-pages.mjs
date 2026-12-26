// Brings the pages dw-engine's own tests and generators write (engine-pages.json) into docs/, so the site always shows
// the engine as it is now. They are never committed here.
//
// Usage: node tools/engine-pages.mjs [--ref <branch or commit>] [--engine <dw-engine checkout>] [--published <url>]
//   --ref        what to read from GitHub (default: main)
//   --engine     read a checkout on this computer instead, to see a change before it is merged
//   --published  the engine-pages.json of the published site: says whether the pages changed since it was built
import { createHash } from "node:crypto";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const toolsFolder = dirname(fileURLToPath(import.meta.url));
const docsFolder = join(toolsFolder, "..", "docs");
const requestTimeout = 30_000;
const attempts = 5;

const { values: options } = parseArgs({
  options: {
    ref: { type: "string", default: "main" },
    engine: { type: "string" },
    published: { type: "string" },
  },
});
const source = JSON.parse(await readFile(join(toolsFolder, "engine-pages.json"), "utf8"));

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
  return get(`https://api.github.com/repos/${source.repository}/${path}`, {
    accept,
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  });
}

async function pageReader() {
  if (options.engine) {
    return { commit: "local", read: (page) => readFile(join(options.engine, source.folder, page), "utf8") };
  }
  // One commit for every page, so a merge in the middle of the run cannot mix two versions.
  const commit = (await api(`commits/${options.ref}`, "application/vnd.github.sha")).trim();
  const root = `contents/${source.folder}`;
  return { commit, read: (page) => api(`${root}/${page}?ref=${commit}`, "application/vnd.github.raw+json") };
}

async function publishedHash(url) {
  try {
    return JSON.parse(await get(url)).hash;
  } catch (error) {
    console.log(`The published site does not say which pages it has (${error.message})`);
    return null;
  }
}

const { commit, read } = await pageReader();
const texts = await Promise.all(source.pages.map(read));
const hash = createHash("sha256").update(texts.join("\0")).digest("hex");

for (const [index, page] of source.pages.entries()) {
  const file = join(docsFolder, page);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, texts[index]);
}
await mkdir(join(docsFolder, "public"), { recursive: true });
await writeFile(join(docsFolder, "public", "engine-pages.json"), `${JSON.stringify({ commit, hash }, null, 2)}\n`);
console.log(`${source.pages.length} pages from ${source.repository} at ${commit}`);

if (options.published) {
  const changed = (await publishedHash(options.published)) !== hash;
  console.log(changed ? "They changed since the site was published" : "The published site already has them");
  if (process.env.GITHUB_OUTPUT) {
    await appendFile(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
  }
}
