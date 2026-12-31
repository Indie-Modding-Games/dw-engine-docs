# Motor

La base que no sabe nada de este juego: ventana, gráficos, sonido, películas, entrada, scripts, red y archivos. El juego se apoya en ella, nunca al revés.

**Código:** [`packages/engine`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/engine), una librería por módulo.

## Una fuente de verdad

| Pregunta | La página que la responde |
|---|---|
| Qué hace cada módulo | [Módulos](../modules/index.md) |
| Qué módulo puede usar a cuál | [Reglas de dependencias](../architecture/dependency-rules.md) |
| Cómo se dibuja un cuadro | [Render](../architecture/render.md) |
| Por qué el arte viejo se ve nítido | [Alta definición](../architecture/high-definition.md) |
| Qué pasa con una tarjeta gráfica que falla | [Diagnóstico gráfico](../architecture/graphics-diagnosis.md) y [Modo software](../architecture/software-mode.md) |
| Música y sonido | [Audio](../architecture/audio.md) |

Cuando dos páginas no coinciden, manda la de esta tabla y se corrige la otra.

**Decisiones detrás:** [C++26](../adr/0002-cpp26.md), [Vulkan y SDL3](../adr/0003-vulkan-and-sdl3.md), [sin excepciones](../adr/0007-no-exceptions.md), [EnTT](../adr/0012-ecs-with-entt.md), [shaders en Slang](../adr/0018-slang-shaders-with-vcpkg.md) y [descriptores bindless](../adr/0019-bindless-descriptors.md).
