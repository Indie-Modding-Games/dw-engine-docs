# Cómo contribuir

Estas son las reglas de un pull request en dw-engine. Si es tu primera vez aquí, lee antes
[Empieza a contribuir](getting-started/onboarding.md): dice qué hay para hacer y dónde.

## Antes de empezar

1. Lee la primera página de la [parte](index.md) que vas a tocar y las [decisiones](adr/index.md) que nombra.
2. Lee la [política legal de assets](legal/assets.md). No es opcional: un solo fichero del juego original en el
   repositorio pone en riesgo todo el proyecto.

## Flujo de trabajo

- **Una sola rama, `main`.** El trabajo sale de una rama desde `main` y entra por un pull request a `main`. La fusión
  es siempre *squash*: un commit por pull request, con el título del pull request como mensaje (escríbelo como un
  commit). La rama se borra sola al fusionar.
- **Un pull request es un lote.** Cada pull request junta varias funciones y arreglos ya probados, no uno por arreglo
  pequeño: cada fusión publica una versión que llega a todos los jugadores, así que un pull request es una versión. Dentro de la rama los
  commits pueden ser tantos como haga falta; la descripción del pull request lista lo que trae.
- **Comprobaciones.** `main` exige una sola, `checks`, que pasa cuando cada trabajo pasó o no tenía nada que hacer. Los pull
  requests entran por la **cola de fusión** (merge queue) de GitHub, que prueba antes cada uno sobre el `main` más nuevo, así
  que no tienes que poner el tuyo al día a mano. Qué corre, cuándo y por qué:
  [las comprobaciones de dw-engine](getting-started/checks.md).
- **Versiones:** cada fusión en `main` publica sola una versión y la reciben todos los jugadores: no hay canal de
  prueba. Una mala se retira a mano y el arreglo sale por el mismo camino. Detalles en
  [Publicar una versión](modules/apps/launcher.md#publicar-una-versión).
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), `tipo(ámbito): qué cambia` (ver
  [convenciones de commits](conventions/commits.md)).

## Un PR está terminado cuando

- pasa las comprobaciones obligatorias; en local, `packages/tooling/dev.sh check-commit` compila y pasa las pruebas y
  `packages/tooling/dev.sh check-full` añade formato, lint y clang-tidy
  ([Preparar el entorno](getting-started/setup.md#comprobar-antes-de-un-pr)); mientras trabajas,
  `packages/tooling/dev.sh test --affected` pasa solo los tests de los paquetes que tocaste y de los que dependen de ellos, y
  `packages/tooling/dev.sh test --filter <paquete>` los de uno ([compilar y probar un paquete](getting-started/setup.md#compilar-y-probar-un-paquete));
- el lanzador que distribuye solo cambia con `packages/tooling/package/launcher-version`
  ([Sacar un lanzador nuevo](modules/apps/launcher.md#sacar-un-lanzador-nuevo));
- sube la versión cuando lo que trae lo pide ([Las versiones](modules/apps/launcher.md#las-versiones));
- trae tests del comportamiento que cambia;
- **actualiza la documentación** si cambia la arquitectura, una API, un formato o una regla: un segundo pull request en
  [dw-engine-docs](https://github.com/Indie-Modding-Games/dw-engine-docs), enlazado desde este y fusionado justo después.
  Las tablas de la [API de Lua](modding/lua-api.md) y la [API de interfaz](modding/ui-api.md) siguen al motor solas, pero un
  evento nuevo de Lua necesita su fila escrita allí; sin ella el sitio deja de publicarse;
- trae un ADR si toma una decisión de arquitectura (ver [cómo funcionan los ADR](adr/index.md));
- no añade ningún asset original ([política legal](legal/assets.md)).

## Idioma

- Código, identificadores, comentarios y mensajes de commit: **inglés**.
- Documentación: **inglés**, con la traducción al español en `docs/es/` de dw-engine-docs (mismos nombres de fichero y títulos).

## Comentarios en el código

Pocos comentarios en el código: cómo funcionan las cosas lo explica la documentación. Nada de comentarios de cabecera
de fichero o de función, ni citas del decomp o de issues, ni narrar los pasos; una línea corta vale solo donde el
código confundiría sin su "por qué".
