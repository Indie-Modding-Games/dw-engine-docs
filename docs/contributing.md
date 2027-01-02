# How to contribute

These are the rules for a pull request in dw-engine. If it is your first time here, read
[Start contributing](getting-started/onboarding.md) first: it says what there is to do and where.

## Before you start

1. Read the first page of the [part](index.md) you are going to touch and the [decisions](adr/index.md) it names.
2. Read the [legal asset policy](legal/assets.md). It is not optional: a single file from the original game in the
   repository puts the whole project at risk.

## Workflow

- **A single branch, `main`.** Work starts from a branch off `main` and goes into `main` through a pull request. The
  merge is always a *squash*: one commit per pull request, with the pull request title as the message (write it like
  a commit). The branch is deleted automatically on merge.
- **A pull request is a batch.** Each pull request groups several functions and fixes that are already tested, not one
  per small fix: every merge publishes a release that reaches every player, so one pull request is one release. Inside the branch there can
  be as many commits as needed; the pull request description lists what it brings.
- **Checks.** `main` requires a single check, `checks`, which passes when every job passed or had nothing to do. Pull requests
  go in through GitHub's **merge queue**, which tries each one on the newest `main` first, so you don't have to bring yours
  up to date by hand. What runs, when and why: [the checks of dw-engine](getting-started/checks.md).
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
