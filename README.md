# dw-engine-docs

The documentation of [dw-engine](https://github.com/Indie-Modding-Games/dw-engine), in English and Spanish.

**Read it at [indie-modding-games.github.io/dw-engine-docs](https://indie-modding-games.github.io/dw-engine-docs/).**
Only here to play? Go to [project-folder.com](https://project-folder.com/).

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

## Pages that come from the engine

The Lua API, the interface API, the port coverage and the extra species animations are written by dw-engine's own tests
and generators, so they are edited there. `tools/engine-pages.json` lists them; the site picks up their changes within the
hour.

## License

[MIT](LICENSE), like the engine. Nothing here comes from the original game.
