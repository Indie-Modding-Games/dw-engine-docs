# 0031. Una skin de Orion es un conjunto de pantallas que respetan el contrato del juego

- **Estado:** Propuesta
- **Fecha:** 2027-01-01

## Contexto

Las skins de Orion, la interfaz de [dw-ui-modern](https://github.com/Indie-Modding-Games/dw-ui-modern), empezaron como
colores, hojas de estilo e imágenes sobre la misma distribución. Astra podía verse distinta, pero no funcionar distinta:
una bolsa en dos columnas o un árbol de evolución que se recorre por ramas necesitan otra distribución y otras teclas.

## Decisión

Lo fijo es el contrato: lo que publica el juego y las órdenes que espera. Lo demás es de la skin. Una skin puede dibujar
ella misma cualquier pantalla y toma las otras de su base. Las ventanas nuevas se diseñan en Astra, y Retro conserva su
aspecto.

## Consecuencias

- Lo que una pantalla sabe y hace está en código compartido, aparte de cómo se dibuja, para que cada skin la dibuje a su
  manera.
- Cada pantalla que dibuja una skin la mantiene ella: lo que la base le añada después hay que llevarlo.
- Una skin de la comunidad puede hacer lo mismo desde su propio repositorio, y su comprobación dice qué no respeta el
  contrato.
- Las ventanas se diseñan en el simulador, donde cada escena se abre en las dos skins, y luego se prueban en el juego.

## Alternativas descartadas

- **Solo colores, hojas de estilo e imágenes:** cada skin sería la misma interfaz con otra ropa.
- **Una interfaz completa por cada aspecto:** la lógica de cada pantalla se escribiría otra vez en cada una.
- **Opciones dentro de las pantallas compartidas:** cada pantalla se llenaría de condiciones por skin, y una skin podría
  romper otra.
