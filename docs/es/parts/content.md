# Disco y contenido

Cómo el disco del propio jugador se convierte en los archivos que lee el juego, y cómo se apilan los paquetes encima. Solo `dwx`, el extractor, entiende los formatos del original: el juego nunca abre el disco.

**Código:** [`packages/extractor/dwx`](https://github.com/Indie-Modding-Games/dw-extractor/tree/main/dwx), `packages/extractor/formats`, `packages/content` y `packages/engine/assets`.

## Una fuente de verdad

| Pregunta | La página que la responde |
|---|---|
| Qué es un paquete y cómo llega al jugador | [Los paquetes](../how/packs.md) |
| El camino del disco al juego | [Pipeline de assets](../architecture/assets-pipeline.md) |
| Qué hace cada comando de `dwx` | [dwx](../modules/apps/dwx.md) |
| Qué paquete gana si dos traen el mismo archivo | [Paquetes y sistema de ficheros virtual](../architecture/vfs.md) |
| Qué hay dentro de un archivo | [Formatos](../formats/index.md) |
| En qué pueden confiar otras herramientas | [Compatibilidad con las herramientas del equipo](../architecture/external-tools.md) |
| Qué se puede publicar | [Política legal de assets](../legal/assets.md) |

Cuando dos páginas no coinciden, manda la de esta tabla y se corrige la otra.

**Decisiones detrás:** [El pipeline de assets](../adr/0005-asset-pipeline.md), [nada del original en los repositorios](../adr/0011-asset-legal-policy.md) y [archivos `.pak` cocinados](../adr/0017-cooking-and-pak-files.md).
