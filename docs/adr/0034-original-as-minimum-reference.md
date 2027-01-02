# 0034. The original is the minimum reference, not the goal

- **Status:** Accepted
- **Date:** 2026-11-28
- **Supersedes:** [ADR 0022](0022-first-ruleset-faithful-to-the-original.md)

## Context

[ADR 0022](0022-first-ruleset-faithful-to-the-original.md) asked the first ruleset to reproduce the original, its
oddities included. It was the right way to start: it gave a whole game to play and something to measure against. Once the
original was whole, from the title to the credits, reproducing its faults stopped being useful. Players reported them
as faults of ours, and they were right.

## Decision

**The original is the least the game must offer.** What it did well stays; what it did badly is repaired.

- A fault of the original is **repaired in the code, for everybody**, with no option to bring it back. Its module's page
  lists it as *Fixed*.
- An oddity that was design (the slower second warning of the toilet, for example) stays as a `quirks` flag of the
  ruleset, and another ruleset may change it ([rulesets](../architecture/rulesets.md#quirks-quirks)).
- An improvement may go further than the original, and the design owner approves it. Where taste matters, the
  original is kept as an option.
- The [reference sheets](../reference/index.md) still say how the original did it: you need to know it in order to
  decide.

What ADR 0022 said about the new design arriving as other rulesets, and about who approves it, still holds.

## Consequences

- A difference with the original is no longer a fault by itself. The question is whether the game is better.
- Nobody spends time on copying a fault, nor on an option to turn it on.
- A comparison with the original still finds our own faults, but each difference has to be judged.

## Alternatives rejected

- **An option for each fault:** dozens of options nobody would use, and twice the cases to test.
- **Go on reproducing the faults:** players live them as faults of this game.
