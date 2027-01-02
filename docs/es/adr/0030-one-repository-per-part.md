# 0030. Un repositorio para cada parte

- **Estado:** Aceptada
- **Fecha:** 2026-12-20
- **Sustituye a:** [ADR 0006](0006-three-repositories.md)

## Contexto

El [ADR 0006](0006-three-repositories.md) dejaba todo el código en un solo repositorio, aparte del diseño y del arte. El
proyecto creció: un motor, dos interfaces, un launcher, un editor de mapas, un servidor, los teléfonos, el lector del
disco, la documentación y los textos en 27 idiomas estaban en el mismo sitio. Cada cambio pasaba por las comprobaciones de
todo, por pequeño que fuera, y quien solo quería corregir un texto tenía que descargar un motor entero.

## Decisión

**Cada parte que se puede compilar o usar sola tiene su propio repositorio.** El
[mapa de los repositorios](../architecture/repositories.md) dice cuáles son y cómo están unidos.

- Lo que el juego necesita para compilarse lo **fija** dw-engine en un commit exacto (la interfaz Clásica y el lector del
  disco) o lo descarga de una versión publicada con su huella (la interfaz Orion).
- Las herramientas y los servidores fijan dw-engine cuando necesitan sus formatos. dw-engine no depende de su código.
- **Cada repositorio prueba lo suyo.** Las pruebas de las pantallas están en el repositorio de la interfaz, y las del
  lector del disco, en el suyo.
- El diseño y el arte fuente siguen en sus repositorios, como antes, y por la misma razón: si alguien pide retirar
  contenido, el código sobrevive.

## Consecuencias

- Un cambio corre solo las comprobaciones de su parte, y quien contribuye descarga solo lo que va a tocar.
- Un cambio que cruza partes necesita más de un pull request, en orden: primero aquel del que dependen los demás.
- Lo que comparten dos repositorios es un contrato. Romperlo no se ve donde se cambia, y por eso los contratos están
  listados en un solo sitio.
- Algunos se fijan entre sí (la interfaz Clásica fija el motor para sus pruebas, y el motor fija la interfaz): sus
  submódulos no se traen de forma recursiva.

## Alternativas descartadas

- **Seguir con un repositorio y correr solo las comprobaciones de lo que cambia:** se hizo, y ayudó, pero no resolvía el
  tamaño de la descarga ni dejaba que cada parte publicara a su ritmo.
