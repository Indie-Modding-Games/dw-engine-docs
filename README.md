# dw-engine-docs

The documentation of [dw-engine](https://github.com/Indie-Modding-Games/dw-engine), in English and Spanish.

**Read it at [docs.project-folder.com](https://docs.project-folder.com/).**
Only here to play? Go to [project-folder.com](https://project-folder.com/) or read the
[player guide](https://docs.project-folder.com/player/).

## Change a page

The pages are in `docs/`, with the Spanish ones under `docs/es/` and the same file names. With Node 24:

```sh
npm ci
npm run dev      # the site at http://localhost:5173, reloading as you type
```

Before a pull request, `npm run build` and `npm run links` check that no link is broken (`npm run
engine` first if you skipped `dev`). A merge to `main` publishes the
site.

Change both languages at once. If the change goes with code in dw-engine, link the two pull requests and merge this one
right after the other.

## Where a page goes

`docs/.vitepress/map.mjs` is the one list of pages: the sidebar and the labels over each title come from it, in both
languages. A new page needs a line there, or the build stops and names it. The line says which part of the project the
page belongs to and, if it is the case, that it only talks about one way of playing or about something not built yet.

One fact lives in one page. The first page of each part (`docs/parts/`) says which page answers each question; any other
page links to it instead of repeating it. What only concerns a part with its own repository is written in that repository.

## Tables that come from the engine

The reference tables of the Lua API and the interface API are made from two lists that dw-engine keeps next to its code
and checks with its own tests. `tools/engine-lists.mjs` reads them from dw-engine's `main` on every build, so nobody
copies them here, and a change there is on the site within the hour. The text around the tables is ordinary text of this
repository.

- A new event of the Lua API needs a row in `docs/modding/lua-api.md` and in the Spanish page: without it the build stops
  and names the event, and the site stays as it was.
- The Spanish texts of the interface API are in `tools/lists/ui-api.es.json`. What has none yet is shown in English.
- `npm run engine -- --engine ../dw-engine` reads a checkout of yours, to see a change before it is merged.

The port coverage and the extra species animations are written by scripts of dw-engine that take this repository's folder:
`python3 packages/tooling/port_coverage.py --docs ../dw-engine-docs/docs`. Run them and commit the result here.

## License

[MIT](LICENSE), like the engine. Nothing here comes from the original game.
