# 0031. Dos interfaces detrás de un mismo contrato

- **Estado:** Aceptada
- **Fecha:** 2026-12-21
- **Modifica:** el [ADR 0009](0009-rmlui.md), que ataba la interfaz a RmlUi

## Contexto

El [ADR 0009](0009-rmlui.md) eligió RmlUi con su lógica en Lua, y toda la interfaz se escribió así. Funciona y a los
jugadores les gusta. Pero el juego llamaba a RmlUi directamente, así que quien quisiera otra interfaz tenía que cambiar el
motor, y no había forma de escribir una con las herramientas que conoce la mayoría de quienes hacen interfaces.

## Decisión

**El motor no sabe qué interfaz se dibuja.** Ofrece una interfaz en C, `dwe_ui_host.h`, con lo que una interfaz puede leer,
lo que puede ordenar y cómo dibuja, y un contrato que lista cada ajuste, orden y evento ([UI](../architecture/ui.md)).
Sobre él hay dos interfaces:

- **Clásica**, en RmlUi y Lua, la del ADR 0009. Conserva el espíritu del original.
- **Orion**, en TypeScript y React, dibujada por un runtime propio.

Las reglas son:

- El contrato **solo crece**: lo que una interfaz ya usa no se quita.
- Una pantalla nueva sale en las **dos** interfaces.
- Ninguna regla del juego vive en una interfaz. Ella muestra y pide; el juego decide.
- Si una interfaz no consigue arrancar, el juego se abre con la Clásica.

## Consecuencias

- Cada interfaz cambia y se prueba en su propio repositorio.
- Una pantalla cuesta el doble. A cambio, el contrato lo prueban dos interfaces distintas, y cualquiera puede escribir una
  tercera sin tocar el motor ([interfaces de la comunidad](../modding/ui-addons.md)).
- En la frontera va C, y no C++: una interfaz se puede escribir en cualquier lenguaje que hable C.

## Alternativas descartadas

- **Reemplazar la Clásica por Orion:** los jugadores perderían la interfaz que conocen y las skins hechas para ella.
- **Solo skins sobre RmlUi:** una skin cambia cómo se ve, no cómo está hecha.
