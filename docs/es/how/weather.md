# El clima y las estaciones

En la isla llueve, nieva y sopla el viento, y cada pocos días cambia la estación. El original no tenía nada de eso. Por sí
solo es nada más aspecto; que también cambie la forma de jugar es otra opción.

## Lo que nota el jugador

- Cada región tiene su clima: nieva en las frías, nunca en la jungla, y las más secas no tienen niebla. Dentro de las casas
  y las cuevas no hay.
- Puede cambiar cada tres horas del juego, poco a poco. Las mañanas traen niebla, y las tardes tormentas.
- Un frente puede viajar: si aquí llueve, puede que dos horas después llueva al lado.
- Primavera, verano, otoño e invierno duran tres días cada uno. Cambian los colores, los pétalos y las hojas del aire y lo
  que cae del cielo.

Con **Efectos del clima** activado, además cuenta:

| Dónde | Qué cambia |
|---|---|
| Combates al aire libre | Cada clima ayuda a unos tipos de técnica y frena a otros |
| El ánimo de tu compañero | Está más feliz con el clima que le gusta, y más triste con el que no |
| Mucho rato bajo la lluvia o la nieve | Se cansa y puede enfermarse; cualquier techo para la cuenta |
| A quién encuentras | Algunas criaturas salen más con su clima, y unas pocas solo entonces |
| La pesca y la granja | Con lluvia pican más y la cosecha es mejor |

## Las reglas que no se mueven

- **Sin los efectos no cambia nada.** Con esa opción apagada, ninguna regla del juego pregunta por el clima.
- **El cielo y las reglas siempre están de acuerdo.** En tu propia partida, si ves lluvia, las reglas ven lluvia. Esconder
  el clima con la opción **Clima** no cambia lo que ven los efectos.
- **Volver a cargar no lo cambia.** El clima de un lugar y una hora ya está decidido cuando empieza tu aventura.
- **No toca la suerte del juego.** Sus tiradas son suyas, así que nada más sale distinto por su culpa.
- **Los torneos y los duelos no tienen clima.**
- **En cooperativo todos ven el cielo del anfitrión.**

## Cómo está hecho

```mermaid
flowchart TB
  seed["el número de la aventura"] --> roll["weather:<br/>región + hora + número"]
  rules["field/weather.yaml:<br/>regiones, estaciones, horas"] --> roll
  roll --> look["el campo:<br/>lluvia, colores, sonido"]
  roll --> effects["weather_effects.yaml:<br/>combate, ánimo, pesca"]
```

El corazón es un solo cálculo, en
[`packages/game/weather`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/game/weather): le das el
número de la aventura, una región y una hora, y dice qué clima hay. No guarda nada ni depende de nada más, así que
cualquiera que pregunte recibe la misma respuesta. El campo le pregunta para dibujar; la sesión, para las reglas.

El guardado solo lleva ese número.

## Clásico y Modo Folder

Los dos tienen clima y estaciones. Clásico Mejorado empieza con los efectos apagados, para jugarse como el original; el
Modo Folder empieza con ellos activados. En cualquiera de los dos se puede cambiar en las opciones.

## Por qué es así

- Podemos ir más lejos que el original, pero donde es cuestión de gusto se conserva como opción. Por eso el aspecto, las
  estaciones y los efectos se pueden apagar por separado ([ADR 0034](../adr/0034-original-as-minimum-reference.md)).
- Una estación dura tres días porque un compañero vive unos quince: así cada uno llega a ver las cuatro
  ([estaciones](../modules/game/weather.md#estaciones)).
- Las tiradas van aparte de las del juego para que salga lo mismo con clima o sin él, y se pueda seguir comparando con el
  original paso a paso ([determinismo](../modules/game/weather.md#determinismo)).

## Dónde cambiarlo

| Para cambiar | Ve a |
|---|---|
| El clima de una región, las estaciones, las horas | `field/weather.yaml` del paquete del juego |
| Lo que hace cada clima en el juego | `rules/original/weather_effects.yaml` |
| Dónde no cae la lluvia | `field/weather_shelters.yaml` |
| Un clima tuyo | [El clima para mods](../modding/weather-kinds.md) |

Compruébalo con las pruebas de `packages/game/weather/tests`. Para ver uno sin esperar, inicia el juego con
`--weather storm` o `--season winter`.

**La página larga:** [cada región, número y estación](../modules/game/weather.md).
