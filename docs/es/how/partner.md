# Criar al compañero, y cómo evoluciona

Tu compañero vive con el reloj del juego. Le da hambre, sueño y cansancio, necesita ir al baño, se enferma, crece, cambia
de forma, envejece y muere, y después vuelve a nacer. Lo que hagas con él por el camino decide en qué se convierte.

## Lo que nota el jugador

- Cada necesidad sale en una burbuja, y tienes un rato para atenderla. Si la dejas pasar, cuenta como **error de
  cuidado**.
- Tres cosas cuentan como error: no darle de comer a tiempo, una noche sin dormir y que lo haga en el suelo.
- Cada cierto número de horas de su vida puede cambiar de forma. El **Árbol** del menú del jugador dice qué pide cada forma
  y cuánto te falta. Las horas de cada etapa están en [preguntas comunes](../player/questions.md#mi-compañero-no-evolucionó).
- Tiene tres vidas. Un combate perdido o una enfermedad que nadie trata le quita una.
- Empieza con quince días de vida. Si vive infeliz tiene menos; llegar a la última etapa le da cuatro más.

## Las reglas que no se mueven

- **Una forma pide cuatro cosas:** errores de cuidado, peso, estadísticas y un extra. Con tres de las cuatro alcanza.
- **No se pierde nada por llegar tarde.** Si ninguna forma encaja, vuelve a mirar una y otra vez hasta que una encaje. Solo
  el novato tiene un límite: a las 96 horas sin nada en qué convertirse, toma una forma de último recurso.
- **Morir de viejo deja algo.** El siguiente empieza con una parte de sus estadísticas, mayor cuanto más alto sea tu nivel
  de jugador. Si perdió las tres vidas, no deja nada.
- **Ir rápido no cambia el resultado.** Cada regla se aplica en su momento exacto del día, aunque pase un día entero de una
  vez.
- **Cambiar de forma con un objeto no da estadísticas.** Lo que vale es la forma.

## Cómo está hecho

```mermaid
flowchart TB
  clock["el reloj"] --> partner["partner: necesidades,<br/>ánimo, salud, edad"]
  partner -->|"cómo está ahora"| session["la sesión"]
  session --> evolution["evolution:<br/>si ya toca, y en qué"]
  evolution -->|"la forma nueva"| session
  session --> partner
```

Son dos módulos que no se conocen:
[`packages/game/partner`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/game/partner) y
[`packages/game/evolution`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/game/evolution). La sesión
le da a uno lo que necesita del otro. Ninguno dibuja: dicen qué pasó (tiene hambre, se enfermó, evolucionó) y las pantallas
y los sonidos responden a eso.

Los números son datos, en `rules/original/` del paquete del juego. Algunas decisiones también se pueden cambiar enteras: si
una necesidad cuenta como error, qué huevo sale después o qué forma gana cuando encajan varias.

## Clásico y Modo Folder

Clásico Mejorado conserva las formas del original. En el Modo Folder eliges al empezar: cualquier especie puede ser
compañero, que es como viene, y hay formas ocultas y un paso más después de la última etapa. Las especies que nunca fueron
compañeros solo se prueban cuando no encaja ninguna del original, así que nunca le quitan el lugar.

## Por qué es así

- Las reglas son datos para poder probar una idea cambiando un número y no el programa
  ([ADR 0010](../adr/0010-own-rules-with-rulesets.md)).
- El original es lo mínimo que el juego debe ofrecer: lo que hizo bien se queda y lo que hizo mal se repara
  ([ADR 0034](../adr/0034-original-as-minimum-reference.md)).
- Una especie de la comunidad puede llegar una etapa más allá de la última porque quienes las hacen querían una línea más
  larga. Las formas del original no cambian ([ADR 0029](../adr/0029-mega-level-for-community-species.md)).

## Dónde cambiarlo

| Para cambiar | Ve a |
|---|---|
| Hambre, sueño, baño, enfermedad | `rules/original/care.yaml` |
| Vida, muerte y el siguiente huevo | `rules/original/life.yaml` |
| Horas y evoluciones especiales | `rules/original/evolution.yaml` |
| En qué se convierte una especie | [Especies](../modding/species.md), en un paquete tuyo |

Compruébalo con las pruebas de los dos módulos. Para ver qué sale de muchas crianzas a la vez, `dwe-sim` las juega sin
pantalla ([simulaciones](../guides/simulations.md)).

**Las páginas largas:** [todas las reglas del cuidado](../modules/game/partner.md), [todas las de la
evolución](../modules/game/evolution.md), [todas las especies como compañero](../modules/game/extra-evolutions.md) y [cómo
funcionan las evoluciones, para jugadores](../guides/evolutions.md).
