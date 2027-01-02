# Raising the partner, and how it evolves

Your partner is alive by the game's clock. It gets hungry, sleepy and tired, needs a toilet, falls sick, grows, changes
form, grows old and dies, and then hatches again. What you do with it on the way decides what it becomes.

## What the player notices

- Each need shows up as a bubble, and you have a while to answer. Let it pass and it counts as a **care mistake**.
- Three things count as a mistake: not feeding it in time, a night without sleep, and letting it go on the ground.
- Every so many hours of its life it may change form. The **Chart** in the player menu says what each form asks for and how
  close you are. The hours of each stage are in [common questions](../player/questions.md#my-partner-did-not-evolve).
- It has three lives. A lost battle or a sickness nobody treats takes one.
- It starts with fifteen days to live. Keep it unhappy and it has fewer; reaching the last stage gives it
  four more.

## The rules that do not move

- **A form asks for four things:** care mistakes, weight, stats and one extra. Three of the four are enough.
- **Nothing is lost by being late.** If no form fits, it looks again and again until one does. Only the Rookie has a limit:
  at 96 hours with nothing to become, it takes a form of last resort.
- **Dying of old age leaves something.** The next one starts with a part of its stats, larger the higher your player
  level. After losing the three lives it leaves nothing.
- **Going fast does not change the result.** Each rule is applied at its exact moment of the day, even if a whole day goes
  by at once.
- **A change of form by item gives no stats.** Its worth is the form.

## How it is built

```mermaid
flowchart TB
  clock["the clock"] --> partner["partner:<br/>needs, mood, health, age"]
  partner -->|"what it is like now"| session["session"]
  session --> evolution["evolution:<br/>is it time, and into what"]
  evolution -->|"the new form"| session
  session --> partner
```

They are two modules that do not know each other:
[`packages/game/partner`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/game/partner) and
[`packages/game/evolution`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/game/evolution). The
session hands one what it needs from the other. Neither draws: they say what happened (it is hungry, it got sick, it
evolved) and the screens and sounds answer to that.

The numbers are data, in `rules/original/` of the game's pack. Some decisions can also be swapped whole: whether a need
counts as a mistake, which egg comes next, or which form wins when several fit.

## Classic and Folder Mode

Classic Enhanced keeps the forms of the original. In Folder Mode you choose when you start: every species can be a partner,
which is how it comes, and there are hidden forms and one more step after the last stage. The species that were never
partners are only tried when none of the original's forms fit, so they never take its place.

## Why it is so

- The rules are data so that a new idea can be tried by changing a number, not the program
  ([ADR 0010](../adr/0010-own-rules-with-rulesets.md)).
- The original is the least the game must offer: what it did well stays and what it did badly is repaired
  ([ADR 0034](../adr/0034-original-as-minimum-reference.md)).
- A community species may go one stage past the last one because its makers asked for a longer line. The original's own
  forms do not change ([ADR 0029](../adr/0029-mega-level-for-community-species.md)).

## Where to change it

| To change | Go to |
|---|---|
| Hunger, sleep, toilet, sickness | `rules/original/care.yaml` |
| Life, death and the next egg | `rules/original/life.yaml` |
| Hours and special evolutions | `rules/original/evolution.yaml` |
| What a species becomes | [Species](../modding/species.md), in a pack of your own |

Check it with the tests of both modules. To see what comes out of many raisings at once, `dwe-sim` plays them without a
screen ([simulations](../guides/simulations.md)).

**The long pages:** [every care rule](../modules/game/partner.md), [every evolution
rule](../modules/game/evolution.md), [all species as a partner](../modules/game/extra-evolutions.md) and [how evolutions
work, for players](../guides/evolutions.md).
