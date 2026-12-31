# How to contribute

## Before you start

1. Read the [documentation home page](index.md) and the page for your role.
2. Read the [legal asset policy](legal/assets.md). It is not optional: a single file from the original game in the
   repository puts the whole project at risk.

## Workflow

- **A single branch, `main`.** Work starts from a branch off `main` and goes into `main` through a pull request. The
  merge is always a *squash*: one commit per pull request, with the pull request title as the message (write it like
  a commit). The branch is deleted automatically on merge.
- **A pull request is a batch.** Each pull request groups several functions and fixes that are already tested, not one
  per small fix: every merge publishes a release that reaches every player, so one pull request is one release. Inside the branch there can
  be as many commits as needed; the pull request description lists what it brings.
- **Checks** (`.github/workflows/ci.yml`). `main` requires a single check, `checks`, which passes when every job
  below passed or had nothing to do, and pull requests go in through GitHub's **merge queue**: it squashes the pull
  request onto the newest `main`, runs the required jobs on that commit and merges it only if they pass, so a pull
  request no longer has to be brought up to date by hand. What runs when:

  | When | What runs |
  |---|---|
  | Draft pull request | `linux`: format and lint of the changed files and the debug build (warnings as errors) of the packages the change reaches; `linux-test (1..3)`: their tests, in three parts on three machines |
  | Pull request ready for review | the same, plus `windows` (the build cross-compiled with clang-cl, tests built but not run), `release-scripts` and `release-dry-run` when the release scripts change, and `perf` when the change touches what it measures or carries the `perf` label |
  | Merge queue | `package (<computer>)`: the release's game packages for Linux and Windows (the merge publishes those same files); macOS never holds a merge, and `platform-check.yml` checks it by hand. `linux` and `linux-test` run again on the squashed commit only when no run of the pull request passed that very tree (main moved since); `windows` only when no Windows package is built |
  | Every night (and by hand) | everything on `main`: every test and `perf` |
  | Every Monday | `platform-check.yml` (clang-tidy, the tests on a real Windows) and `release.yml`'s full build without publishing, the Intel Mac included |

  A pull request that only touches documentation builds nothing: its jobs show as skipped, which counts as passed.
  `linux` and `windows` build and test only the packages the change touches and the ones that depend on them
  (`packages/tooling/packages.py affected`); everything when it touches a global input (the build, the toolchain,
  `packages/testing/`), `ci.yml` or the scripts that build and split its tests, or carries the `full-ci` label. A
  change only to the release and packaging scripts runs just their own tests (the `repo` package and `release-scripts`). The
  content packs' data is not a global input: a change there runs the packages that read the packs. The tests
  of every screen in every skin and language are not here but in the UI's own repository ([dw-ui-classic](https://github.com/Indie-Modding-Games/dw-ui-classic), `tests/`). Pull requests
  and the merge queue compile in unity batches (`DWE_UNITY`), the night each source on its own; no run keeps a compiler
  cache, since ccache caches nothing with the precompiled headers.
  A new push repeats only what it can affect: the tests, `windows` and `perf` each compare the files with the ones they
  last passed with in the same pull request (`packages/tooling/ci/since_green.py`, artifacts `ci-green-<job>-<pull
  request>`), so a change to a text or a document does not compile Windows again. `windows` compiles the tests without
  running them, so the packs' data never starts it. The format and lint still look at the whole pull request, and
  `full-ci` repeats everything.
  The Intel Mac game is never built for a pull request or in the merge queue: only in the full builds (by hand and
  every Monday) and with the **Intel Mac** workflow, by hand
  ([Publishing a release](modules/apps/launcher.md#publishing-a-release)). The launcher still updates on Intel Macs from
  every release (the macOS bundle is universal) and keeps the newest game that has an Intel package.
- **Test parts.** `linux` builds once and `linux-test` runs the tests on three machines at once.
  `packages/tooling/ci/test_shards.py` deals the tests into the parts by the seconds each took on a runner
  (`packages/tooling/ci/test_timings.json`), longest first, and checks that every test runs exactly once. A long test
  suite is split in slices (`TEST_SHARDS` in its CMake call) so no single entry holds a part back. Every part keeps
  its JUnit file for 30 days (artifact `test-times-<n>`); to refresh the timings, download them from a recent run and
  run `packages/tooling/ci/test_shards.py timings --junit junit-1.xml ... --junit junit-3.xml > new.json`, then
  replace `packages/tooling/ci/test_timings.json` with `new.json` (it starts from the current file).
  `packages/tooling/ci/ci_minutes.py` reports how long the workflows took from GitHub's run history (wall minutes,
  the slowest job, runner minutes per run).
- **Runs GitHub never started:** when a `Release` or `Platform check` run fails only because a hosted runner was never
  acquired (the annotation "The job was not acquired by Runner", common on macOS), `rerun.yml` waits five minutes and
  re-runs its failed jobs, up to two times (`packages/tooling/ci/rerun_unstarted.py`). A publish that failed only
  because such a job left a computer missing counts as part of it; any other failure is never re-run.
- **Releases:** every merge into `main` publishes a release on its own and every player gets it: there is no trial
  channel. A bad one is withdrawn by hand and the fix goes out the same way. Details in
  [Publishing a release](modules/apps/launcher.md#publishing-a-release).
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), `type(scope): what changes` (see
  [commit conventions](conventions/commits.md)).

## A PR is done when

- it passes the required checks; locally, `packages/tooling/dev.sh check-commit` builds and runs the tests and
  `packages/tooling/dev.sh check-full` adds format, lint and clang-tidy
  ([Setting up the environment](getting-started/setup.md#check-before-a-pr)); while you work,
  `packages/tooling/dev.sh test --affected` runs only the tests of the packages you touched and of those that depend on them,
  and `packages/tooling/dev.sh test --filter <package>` those of one package ([build and test a package](getting-started/setup.md#build-and-test-one-package));
- the launcher it ships only changes through `packages/tooling/package/launcher-version`
  ([Shipping a new launcher](modules/apps/launcher.md#shipping-a-new-launcher));
- it raises the version when what it brings asks for it ([The versions](modules/apps/launcher.md#the-versions));
- it brings tests for the behavior it changes;
- it **updates the documentation** if an architecture, an API, a format or a rule changes: a second pull request in
  [dw-engine-docs](https://github.com/Indie-Modding-Games/dw-engine-docs), linked from this one and merged right after it.
  The tables of the [Lua API](modding/lua-api.md) and the [interface API](modding/ui-api.md) follow the engine by themselves,
  but a new Lua event needs its row written there, or the site stops being published;
- it brings an ADR if it makes an architecture decision (see [how ADRs work](adr/index.md));
- it adds no original asset ([legal policy](legal/assets.md)).

## Language

- Code, identifiers, comments and commit messages: **English**.
- Documentation: **English**, with the Spanish translation in `docs/es/` of dw-engine-docs (same file names and headings).

## Code comments

Keep comments in code rare: the docs explain how things work. No file or function header comments, no decomp or issue
citations and no step-by-step narration; a short line is fine only where the code would mislead without its "why".
