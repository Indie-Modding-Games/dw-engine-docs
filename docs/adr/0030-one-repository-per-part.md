# 0030. One repository for each part

- **Status:** Accepted
- **Date:** 2026-12-20
- **Supersedes:** [ADR 0006](0006-three-repositories.md)

## Context

[ADR 0006](0006-three-repositories.md) kept all the code in one repository, apart from the design and the art. The
project grew: an engine, two interfaces, a launcher, a map editor, a server, the phones, the disc reader, the
documentation and the texts in 27 languages were all in the same place. Every change went through the checks of
everything, however small it was, and somebody who only wanted to correct a text had to download a whole engine.

## Decision

**Each part that can be built or used on its own has its own repository.** The
[map of the repositories](../architecture/repositories.md) says which they are and how they are joined.

- What the game needs in order to be built is **pinned** by dw-engine at an exact commit (the Classic interface and the
  disc reader) or downloaded from a release with its fingerprint (the Orion interface).
- The tools and the servers pin dw-engine when they need its formats. dw-engine does not depend on their code.
- **Each repository tests what it owns.** The tests of the screens are in the interface's repository, and those of the
  disc reader in its own.
- The design and the source art stay in their own repositories, as before, and so does the reason for it: if somebody
  asks for content to be taken down, the code survives.

## Consequences

- A change runs only the checks of its part, and a contributor downloads only what they will touch.
- A change that crosses parts needs more than one pull request, in order: first the one the others depend on.
- What two repositories share is a contract. Breaking one is not seen where it is changed, so the contracts are listed
  in one place.
- Some pairs pin each other (the Classic interface pins the engine for its tests, and the engine pins the interface):
  their submodules are not brought recursively.

## Alternatives rejected

- **Keep one repository and run only the checks of what changed:** it was done, and it helped, but it did not solve
  the size of the download nor let each part publish at its own pace.
