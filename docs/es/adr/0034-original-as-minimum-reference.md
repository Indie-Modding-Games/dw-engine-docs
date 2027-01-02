# 0034. El original es la referencia mínima, no la meta

- **Estado:** Aceptada
- **Fecha:** 2026-11-28
- **Sustituye a:** [ADR 0022](0022-first-ruleset-faithful-to-the-original.md)

## Contexto

El [ADR 0022](0022-first-ruleset-faithful-to-the-original.md) pedía que el primer ruleset reprodujera el original, con sus
rarezas. Era la forma correcta de empezar: daba un juego completo y algo con qué medir. Cuando el original estuvo entero,
del título a los créditos, reproducir sus fallos dejó de servir. Los jugadores los reportaban como fallos nuestros, y
tenían razón.

## Decisión

**El original es lo mínimo que el juego debe ofrecer.** Lo que hizo bien se queda; lo que hizo mal se arregla.

- Un fallo del original se **arregla en el código, para todos**, sin opción para recuperarlo. La página de su módulo lo
  lista como *Corregido*.
- Una rareza que era diseño (el segundo aviso del baño, que tarda más, por ejemplo) se queda como una marca `quirks` del
  ruleset, y otro ruleset puede cambiarla ([rulesets](../architecture/rulesets.md)).
- Una mejora puede ir más allá del original, y la aprueba la persona responsable de diseño. Donde es cuestión de gusto, lo
  original se conserva como opción.
- Las [fichas de referencia](../reference/index.md) siguen diciendo cómo lo hacía el original: hay que saberlo para poder
  decidir.

Lo que el ADR 0022 decía sobre que el diseño nuevo llega como otros rulesets, y sobre quién lo aprueba, sigue en pie.

## Consecuencias

- Una diferencia con el original ya no es un fallo por sí sola. La pregunta es si el juego es mejor.
- Nadie gasta tiempo en copiar un fallo ni en una opción para encenderlo.
- Comparar con el original sigue encontrando fallos nuestros, pero cada diferencia hay que juzgarla.

## Alternativas descartadas

- **Una opción por cada fallo:** decenas de opciones que nadie usaría, y el doble de casos que probar.
- **Seguir reproduciendo los fallos:** los jugadores los viven como fallos de este juego.
