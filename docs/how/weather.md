# The weather and the seasons

It rains, snows and blows on the island, and every few days the season changes. The original had none of it. By itself it is
only a look; whether it also changes how you play is another option.

## What the player notices

- Each region has its own weather: it snows in the cold ones, never in the jungle, and the driest have no fog. Inside houses and caves there is none.
- It can change every three hours of the game, little by little. Mornings bring fog, and evenings storms.
- A front can travel: if it rains here, it may rain next door two hours later.
- Spring, summer, autumn and winter last three days each. They change the colours, the petals and leaves in the air and
  what falls from the sky.

With **Weather effects** on, it also counts:

| Where | What changes |
|---|---|
| Battles outdoors | Each weather helps some kinds of technique and hinders others |
| Your partner's mood | It is happier under the weather it likes, and sadder under the one it doesn't |
| A long time under rain or snow | It gets tired and may fall sick; any roof stops the count |
| Who you meet | Some creatures come out more under their weather, and a few only then |
| Fishing and the farm | Rain brings more bites and a better harvest |

## The rules that do not move

- **Without the effects, it changes nothing.** With that option off, not a single rule of the game asks about the weather.
- **The sky and the rules always agree.** In your own game, if you see rain, the rules see rain. Hiding the weather with
  the **Weather** option does not change what the effects see.
- **Loading again does not change it.** The weather of a place and an hour is already decided when your adventure starts.
- **It doesn't touch the game's luck.** Its rolls are its own, so nothing else comes out different because of it.
- **Tournaments and duels have no weather.**
- **In co-op everybody sees the host's sky.**

## How it is built

```mermaid
flowchart TB
  seed["the adventure's number"] --> roll["weather:<br/>region + hour + number"]
  rules["field/weather.yaml:<br/>regions, seasons, hours"] --> roll
  roll --> look["the field:<br/>rain, colours, sound"]
  roll --> effects["weather_effects.yaml:<br/>battle, mood, fishing"]
```

The heart is one calculation in
[`packages/game/weather`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/game/weather): give it the
adventure's number, a region and an hour, and it says what the weather is. It keeps nothing and depends on nothing else, so
whoever asks gets the same answer. The field asks it to draw; the session asks it for the rules.

The save only keeps that one number.

## Classic and Folder Mode

Both have weather and seasons. Classic Enhanced starts with the effects off, so that it plays like the original; Folder
Mode starts with them on. In either one you can change it in the options.

## Why it is so

- We may go further than the original, but where taste matters it is kept as an option. So the look, the seasons and the
  effects can each be turned off ([ADR 0034](../adr/0034-original-as-minimum-reference.md)).
- A season lasts three days because a partner lives about fifteen: each one gets to see all four
  ([seasons](../modules/game/weather.md#seasons)).
- The rolls are apart from the game's so that the game comes out the same with weather or without it, and can still be
  compared with the original step by step ([determinism](../modules/game/weather.md#determinism)).

## Where to change it

| To change | Go to |
|---|---|
| The weather of a region, the seasons, the hours | `field/weather.yaml` in the game's pack |
| What each weather does to the game | `rules/original/weather_effects.yaml` |
| Where the rain does not fall | `field/weather_shelters.yaml` |
| A weather of your own | [Weather for mods](../modding/weather-kinds.md) |

Check it with the tests in `packages/game/weather/tests`. To see one without waiting, start the game with
`--weather storm` or `--season winter`.

**The long page:** [every region, number and season](../modules/game/weather.md).
