# Las comprobaciones de dw-engine

Qué corre solo cuando abres un pull request en dw-engine (`.github/workflows/ci.yml`) y por qué cada parte corre cuando
corre. No necesitas esta página para contribuir: basta con [la versión corta](../contributing.md#flujo-de-trabajo). Los demás
repositorios tienen su propia lista, más corta, en su `.github/workflows`.

## Qué corre y cuándo

`main` exige una sola comprobación, `checks`, que pasa cuando cada
trabajo de abajo pasó o no tenía nada que hacer, y los pull requests entran por la **cola de fusión** (merge queue) de
GitHub: junta el pull request aplastado sobre el `main` más nuevo, corre los trabajos obligatorios en ese commit y
lo fusiona solo si pasan, así que ya no hace falta poner el pull request al día a mano. Qué corre y cuándo:

| Cuándo | Qué corre |
|---|---|
| Pull request en borrador | `linux`: formato y lint de los archivos cambiados y la compilación debug (avisos como errores) de los paquetes a los que llega el cambio; `linux-test (1..3)`: sus pruebas, en tres partes en tres máquinas |
| Pull request listo para revisión | lo mismo, más `windows` (la compilación cruzada con clang-cl, pruebas compiladas pero no ejecutadas), `release-scripts` y `release-dry-run` cuando cambian los scripts de publicación, y `perf` cuando el cambio toca lo que mide o lleva la etiqueta `perf` |
| Cola de fusión | `package (<ordenador>)`: los paquetes del juego de la versión para Linux y Windows (la fusión publica esos mismos archivos); macOS nunca retrasa una fusión, y `platform-check.yml` lo comprueba a mano. `linux` y `linux-test` vuelven a correr sobre el commit aplastado solo si ninguna ejecución del pull request pasó ese mismo árbol (main se movió desde entonces); `windows` solo si no se compila el paquete de Windows |
| Cada noche (y a mano) | todo sobre `main`: todas las pruebas y `perf` |
| Cada lunes | `platform-check.yml` (clang-tidy, las pruebas en un Windows real) y la compilación completa de `release.yml` sin publicar, Mac Intel incluido |

Un pull request que solo toca documentación no compila nada: sus trabajos salen como omitidos, lo que cuenta como
aprobado. `linux` y `windows` compilan y prueban solo los paquetes que toca el cambio y los que dependen de ellos
(`packages/tooling/packages.py affected`); todo cuando toca una entrada global (la compilación, la cadena de
herramientas, `packages/testing/`), `ci.yml` o los scripts que compilan y reparten sus pruebas, o lleva la etiqueta
`full-ci`. Un cambio solo en los scripts de publicación y empaquetado corre solo sus propias pruebas (el paquete
`repo` y `release-scripts`). Los datos de los packs de contenido no son una entrada global: un cambio ahí corre los
paquetes que leen los packs. Las pruebas de cada
pantalla en cada skin e idioma no están aquí sino en el repositorio de la interfaz ([dw-ui-classic](https://github.com/Indie-Modding-Games/dw-ui-classic), `tests/`). Los pull requests y la cola de fusión compilan en lotes unity
(`DWE_UNITY`), la noche cada fuente por separado; ninguna ejecución guarda caché del compilador, porque con las
cabeceras precompiladas ccache no guarda nada.
Una subida nueva repite solo lo que puede afectar: las pruebas, `windows` y `perf` comparan cada uno los archivos con
los de su última pasada en verde en el mismo pull request (`packages/tooling/ci/since_green.py`, artefactos
`ci-green-<job>-<pull request>`), así que un cambio en un texto o un documento no vuelve a compilar Windows. `windows`
compila las pruebas sin correrlas, así que los datos de los packs nunca lo arrancan. El formato y el lint siguen
mirando todo el pull request, y `full-ci` lo repite todo.
El juego para Mac Intel nunca se compila para un pull request ni en la cola de fusión: solo en las compilaciones
completas (a mano y cada lunes) y con el flujo **Intel Mac**, a mano
([Publicar una versión](../modules/apps/launcher.md#publicar-una-versión)). El launcher igual se actualiza en los Mac
Intel desde cada versión (el paquete de macOS es universal) y se queda en el juego más nuevo que tiene paquete Intel.

## Partes de las pruebas

`linux` compila una vez y `linux-test` corre las pruebas en tres máquinas a la vez.
`packages/tooling/ci/test_shards.py` reparte las pruebas en las partes según los segundos que tardó cada una en un
runner (`packages/tooling/ci/test_timings.json`), las más largas primero, y comprueba que cada prueba corre una sola
vez. Una suite larga se parte en porciones (`TEST_SHARDS` en su llamada de CMake) para que ninguna entrada sola
retrase una parte. Cada parte guarda su archivo JUnit 30 días (artefacto `test-times-<n>`); para refrescar los
tiempos, descárgalos de una ejecución reciente y corre
`packages/tooling/ci/test_shards.py timings --junit junit-1.xml ... --junit junit-3.xml > new.json`, y luego
reemplaza `packages/tooling/ci/test_timings.json` por `new.json` (parte del archivo actual).
`packages/tooling/ci/ci_minutes.py` informa cuánto tardaron los flujos según el historial de ejecuciones de GitHub
(minutos de reloj, el trabajo más lento, minutos de runner por ejecución).

## Ejecuciones que GitHub nunca empezó

Cuando una ejecución de `Release` o `Platform check` falla solo porque nunca
se consiguió un runner alojado (la anotación «The job was not acquired by Runner», habitual en macOS), `rerun.yml`
espera cinco minutos y vuelve a lanzar sus trabajos fallidos, hasta dos veces
(`packages/tooling/ci/rerun_unstarted.py`). Una publicación que falló solo porque ese trabajo dejó un ordenador sin
archivos cuenta como parte de lo mismo; cualquier otro fallo nunca se repite.
