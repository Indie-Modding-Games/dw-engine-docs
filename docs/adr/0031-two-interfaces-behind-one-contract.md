# 0031. Two interfaces behind one contract

- **Status:** Accepted
- **Date:** 2026-12-21
- **Amends:** [ADR 0009](0009-rmlui.md), which tied the interface to RmlUi

## Context

[ADR 0009](0009-rmlui.md) chose RmlUi with its logic in Lua, and the whole interface was written that way. It works and
players like it. But the game called RmlUi directly, so anybody who wanted a different interface had to change the
engine, and there was no way to write one with the tools that most people who make interfaces know.

## Decision

**The engine does not know which interface is drawn.** It offers a C interface, `dwe_ui_host.h`, with what an
interface may read, what it may order and how it draws, and a contract that lists every setting, command and event
([UI](../architecture/ui.md)). Two interfaces stand on it:

- **Classic**, in RmlUi and Lua, the one of ADR 0009. It keeps the spirit of the original.
- **Orion**, in TypeScript and React, drawn by a runtime of its own.

The rules are:

- The contract **only grows**: what one interface already uses is not removed.
- A new screen goes out in **both** interfaces.
- No rule of the game lives in an interface. It shows and it asks; the game decides.
- If an interface fails to start, the game opens with Classic.

## Consequences

- Each interface changes and is tested in its own repository.
- A screen costs twice. In exchange, the contract is tested by two different interfaces, and anybody can write a third
  one without touching the engine ([community interfaces](../modding/ui-addons.md)).
- C, and not C++, at the border: an interface can be written in any language that talks C.

## Alternatives rejected

- **Replace Classic with Orion:** players would lose the interface they know, and the skins made for it.
- **Only skins over RmlUi:** a skin changes how it looks, not how it is built.
