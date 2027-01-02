# 0033. Los textos, en 27 idiomas, en su propio repositorio

- **Estado:** Aceptada
- **Fecha:** 2026-12-28

## Contexto

El juego se puede jugar en 27 idiomas, y sus textos estaban repartidos entre el motor, los paquetes y cada interfaz. Para
corregir una palabra, quien traduce tenía que averiguar dónde estaba, descargar un motor y abrir un pull request que lo
compilaba. Y cada interfaz nueva podía escribir otra vez el mismo texto, con sus palabras y en menos idiomas.

## Decisión

**Todo texto que lee el jugador vive en [dw-languages](https://github.com/Indie-Modding-Games/dw-languages)**, un archivo
por idioma, con una comprobación que tarda segundos.

- Un texto entra con **todos sus idiomas a la vez**, primero en inglés. Una pantalla a la que le faltan idiomas no está
  terminada.
- Una interfaz no guarda textos propios: pide una clave.
- No se pintan palabras en las imágenes: un letrero es un tablero en blanco con su texto encima
  ([letreros](../modules/engine/signs.md)).

El traslado está en marcha: dw-engine todavía lleva su propia copia de los textos, así que una corrección les llega a los
jugadores cuando se copia allí.

## Consecuencias

- Corregir una traducción no necesita compilador, solo un editor de texto.
- Una función nueva cuesta sus textos en 27 idiomas desde el primer día, y la comprobación frena lo incompleto.
- Mientras exista la copia, alguien tiene que ponerla al día.

## Alternativas descartadas

- **Dejarlos dentro de dw-engine:** corregir una palabra seguiría pidiendo el motor entero y sus comprobaciones.
- **Mostrar inglés donde falte un idioma:** nadie notaría lo que falta, y se quedaría así.
