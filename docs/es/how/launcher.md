# El launcher, y el juego en el teléfono

El launcher es la ventana que abres para jugar. Lee tu disco, trae el juego, lo mantiene al día y lo inicia. Funciona en
Linux, Windows y macOS, y en Android es la aplicación entera: launcher y juego juntos.

## Lo que nota el jugador

- Un solo botón hace lo que toca en cada momento: instalar, actualizar o jugar.
- Las actualizaciones llegan solas, las del juego y las del launcher. Cada una tiene su interruptor en los ajustes.
- Si una versión sale mal, puedes volver a la anterior.
- Las expansiones, las especies, los complementos y tus propias imágenes se activan y se apagan desde aquí.
- Si el juego no arranca, dice por qué con palabras claras, y qué puedes hacer.

## Las reglas que no se mueven

- **Tu disco nunca sale de tu computadora.** Se lee ahí mismo y no se sube nada.
- **Nunca interrumpe una partida.** Una actualización que llega mientras juegas espera a que termines.
- **Una actualización que falla no rompe nada.** La versión nueva se prepara al lado de la que tienes y se cambia al final.
- **No se instala nada sin comprobarlo:** su tamaño, su huella y nuestra firma.
- **Los informes de fallos solo se envían si dices que sí.** Pregunta una vez, y antes quita los nombres de tus carpetas.
- **Tus partidas guardadas no son asunto suyo.** Instalar, actualizar o volver atrás no las toca.

## En el teléfono

| | Computadora | Android |
|---|---|---|
| Cómo llega el juego | Lo descarga el launcher | Dentro de la aplicación |
| Una versión nueva del juego | Sola | Instalas la aplicación nueva encima de la anterior |
| Volver atrás | El juego entero | Solo nuestros archivos: mapas, reglas, textos |
| Tus propias imágenes | Sí | Todavía no |
| Informes de fallos | Si dices que sí | No se envían |

Necesita Android 13 y un chip gráfico con Vulkan 1.3. El disco se lee en el propio teléfono, y el juego siempre se juega en
horizontal.

## Cuando fallan los gráficos

Si el juego no puede arrancar por los gráficos, el launcher baja un escalón para la próxima vez: primero la tarjeta como
siempre, luego la tarjeta en modos más antiguos y al final sin tarjeta, más lento. Te dice en qué escalón está y cómo
volver a subir.

## Cómo está hecho

```mermaid
flowchart TB
  launcher["dw-launcher:<br/>la ventana"] -->|"lee el disco con"| dwx["dwx"]
  launcher -->|"inicia"| game["dwe-game"]
  engine["dw-engine:<br/>cada versión"] --> launcher
  android["dw-android:<br/>el juego para teléfonos"] --> app["la aplicación de Android"]
  launcher --> app
```

Es un programa aparte del juego, en [dw-launcher](https://github.com/Indie-Modding-Games/dw-launcher). Por dentro está
escrito en Rust y la ventana es una página web, con [Tauri](https://v2.tauri.app/). El mismo código hace la aplicación del
teléfono; lo que un teléfono no puede hacer se esconde o lo dice.

No conoce los formatos del original: para el disco usa `dwx`, que viene con el juego. Los dos se hablan por la línea de
comandos y por el archivo de ajustes del juego.

## Por qué es así

- En Android son una sola aplicación porque dos no podrían leerse los archivos, y tendrías que instalar las dos
  ([ADR 0027](../adr/0027-android-as-a-target.md)).
- El teléfono lee el disco él mismo para que nadie necesite una computadora para prepararlo
  ([la misma decisión](../adr/0027-android-as-a-target.md)).
- Vive en su propio repositorio para que quien trabaje en él no tenga que descargar ni compilar el motor
  ([ADR 0030](../adr/0030-one-repository-per-part.md)).

## Dónde cambiarlo

| Para cambiar | Ve a |
|---|---|
| La ventana | `apps/launcher/ui` en dw-launcher |
| Descargas, disco, iniciar el juego | `apps/launcher/src-tauri` en dw-launcher |
| La parte del juego en el teléfono | `java/game` en [dw-android](https://github.com/Indie-Modding-Games/dw-android) |

Compruébalo con `packages/tooling/launcher.sh test` y con las pruebas de la ventana, en `apps/launcher/tests`. Cómo llega
una versión hasta ti está en [Paquetes](packs.md#de-nuestro-lado-al-tuyo).

**Las páginas largas:** [cómo funciona el
launcher](https://github.com/Indie-Modding-Games/dw-launcher/blob/main/docs/es/launcher.md), en su repositorio, [el juego
en Android](../architecture/android.md) y [publicar una versión](../modules/apps/launcher.md).
