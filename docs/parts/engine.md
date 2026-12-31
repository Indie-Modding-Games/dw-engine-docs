# Engine

The base that knows nothing about this game: window, graphics, sound, movies, input, scripts, network and files. The game stands on it, never the other way round.

**Code:** [`packages/engine`](https://github.com/Indie-Modding-Games/dw-engine/tree/main/packages/engine), one library per module.

## One source of truth

| Question | The page that answers it |
|---|---|
| What each module does | [Modules](../modules/index.md) |
| Which module may use which | [Dependency rules](../architecture/dependency-rules.md) |
| How a frame is drawn | [Render](../architecture/render.md) |
| Why old art looks sharp | [High definition](../architecture/high-definition.md) |
| What happens on a graphics card that fails | [Graphics diagnosis](../architecture/graphics-diagnosis.md) and [Software mode](../architecture/software-mode.md) |
| Music and sound | [Audio](../architecture/audio.md) |

When two pages disagree, the one in this table wins and the other one is fixed.

**Decisions behind it:** [C++26](../adr/0002-cpp26.md), [Vulkan and SDL3](../adr/0003-vulkan-and-sdl3.md), [no exceptions](../adr/0007-no-exceptions.md), [EnTT](../adr/0012-ecs-with-entt.md), [Slang shaders](../adr/0018-slang-shaders-with-vcpkg.md) and [bindless descriptors](../adr/0019-bindless-descriptors.md).
