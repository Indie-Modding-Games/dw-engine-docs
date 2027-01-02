# 0030. El simulador de Orion lee los textos de dw-languages

- **Estado:** Propuesta
- **Fecha:** 2027-01-01

## Contexto

Los textos del juego se mudaron a [dw-languages](https://github.com/Indie-Modding-Games/dw-languages), pero el motor
sigue trayendo su copia. El simulador de [dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern), donde se
diseñan las pantallas de Orion, tomaba los textos de la copia del motor. Un texto añadido en un sitio faltaba en el
otro: los de la libreta habían llegado al motor en 27 idiomas y nunca a dw-languages.

## Decisión

El simulador toma todos los textos de la interfaz y todas las traducciones de dw-languages, en el commit que dice
`languages.ref` de dw-ui-modern. Cuando una pantalla necesita añadir o corregir un texto del juego, se cambia primero en
dw-languages, y `languages.ref` pasa a ese commit.

## Consecuencias

- Los dos repositorios cambian juntos: una pantalla que necesita un texto tiene un pull request en cada uno. Primero se
  fusiona el de dw-languages, y `languages.ref` toma el commit que queda en `main`.
- `tools/simulator/texts.py --draft` muestra los textos tal como están en el disco, para probarlos antes del commit.
- El simulador puede mostrar un texto que el juego aún no tiene: llega al juego cuando se copia al motor. Eso termina
  cuando el motor también lea dw-languages.
- Los textos originales en inglés no están en dw-languages. Siguen saliendo del contenido que extrae cada uno.
- Las palabras que solo dicen las ventanas de Orion, las de la base y las de Astra, también están en dw-languages, en
  `orion.yaml`, en los 27 idiomas. `texts.py` las copia al pack de dw-ui-modern, y el motor las lee de ahí como las de
  cualquier pack. Solo una skin de la comunidad, que viaja aparte, lleva sus palabras dentro.

## Alternativas descartadas

- **Seguir leyendo la copia del motor:** es la que va a desaparecer, y quien corrija un texto en dw-languages no lo vería
  en las pantallas.
- **Tomar siempre lo último de dw-languages:** el mismo commit de dw-ui-modern mostraría otros textos otro día.
- **dw-languages como submódulo:** cada clon traería 27 idiomas a quien solo cambia una pantalla, y el motor y Orion
  ya se nombran con un archivo que dice su commit.
