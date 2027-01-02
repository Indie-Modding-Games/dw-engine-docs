# El cooperativo: el primer plan (2026)

::: warning Esto es historia
El plan escrito el 16 de noviembre de 2026, antes de que existiera el cooperativo, que se conserva por su razonamiento. Era para dos jugadores, las salas son de cuatro, y varias de las piezas que nombra se hicieron con otro nombre o no se hicieron. Cómo funciona ahora está en [Multijugador cooperativo en línea](../architecture/multiplayer.md).
:::

Los números de sección son los que tenía este plan cuando era parte de esa página. «Hoy» es noviembre de 2026. La
decisión a la que llevó es el [ADR 0024](../adr/0024-co-op-with-authoritative-host.md).

## 1. Idea en una frase

Los dos jugadores usan **los mismos datos de jugador**. Solo cambia **quién los controla**: el teclado del PC donde se
juega o la red. Un PC, el **host**, simula todo el mundo y es la autoridad. El otro, el **cliente**, manda sus comandos
y dibuja lo que el host le replica. Se conectan por WebRTC, con el mismo transporte y la misma señalización que el
versus.

```mermaid
flowchart TB
  subgraph Host["PC del host (autoridad)"]
    LC["LocalController<br/>teclado / mando"] --> PC["PlayerCommands<br/>un valor por jugador y tick"]
    RC["Órdenes de la red"] --> PC
    PC --> SIM["Simulación única<br/>Field con 2 FieldPlayer, historia, combate"]
    SIM --> REP["Réplica<br/>snapshots 20 Hz + eventos fiables"]
  end
  subgraph Cliente["PC del cliente"]
    IN["Entrada local"] --> ME["Mi jugador<br/>movimiento propio"]
    MIR["Copia del mundo<br/>interpola y dibuja"]
  end
  ME -- "comandos y posición (no fiable)" --> RC
  REP -- "snapshots (no fiable) + eventos (fiable)" --> MIR
```

## 2. Lo que el código asume hoy

Estudio sobre `main` en `aa27246b2`. Es lo que obliga a cambiar cosas antes de poner nada en la red.

| Tema | Estado actual | Consecuencia |
|---|---|---|
| Jugador en el campo | `game::field::Field` crea exactamente un jugador y un compañero (`player_`, `partner_`). La entrada, la ruta por clic, `playerFree`, los triggers, `cellSections` y `confirmSection` existen una sola vez. `Body::who` fija «0 = jugador, 1 = compañero». | El estado por jugador tiene que salir a `FieldPlayer` (§4.4). Un segundo `Field` no sirve, porque cada `Field` es dueño del mapa, los NPCs y los fundidos. |
| Seguimiento del compañero | `PartnerFollow` y `Field::movePartner` siguen al único jugador. El rescate fuera de pantalla usa la cámara del renderer y un aleatorio sin guardar. | Cada compañero sigue a su dueño. La prueba de fuera de pantalla pasa a la simulación (§4.5). |
| Cámara | `FieldCameraFollow` sigue al jugador en el dibujo, y `FieldFeature::followPixel` devolvía a la simulación el reposo de la cámara. | El dibujo alimenta a la simulación. Hay que cortarlo: una cámara por pantalla, fuera de la simulación. |
| Entrada | `input::InputState` es un objeto con estado y consultas por nombre. `game.cpp` arma cada tick un `field::FieldInput` (`stick`, `run`, `moveTarget`, `cancelTarget`, `confirm`), que ya es un valor plano. Los diálogos, menús, combate, objetos y minijuegos leen `InputState` directamente (`pressStory`, `pressBattle`, …). | `FieldInput` es la base de `PlayerCommands`. Lo demás se convierte en comandos (§4.2). |
| Reloj | Tick fijo de 1/60 s (`core::FixedStep`). El campo da «frames del original» a 20 fps con un acumulador float; la historia, un frame cada 3 ticks; el combate, su propio `FixedStep` a 20 fps. | Sirve tal cual en el host. El cliente no simula el mundo, así que no necesita el mismo reloj. |
| Determinismo | Las posiciones del campo son floats de glm: dan lo mismo en un binario, pero no está garantizado entre máquinas. Hay aleatorios fuera de `ruleset::Random` (`std::minstd_rand` en efectos y gimnasio, los gestos del compañero). El combate sí es determinista: enteros, `checksum()`, «misma semilla, mismo combate». | El mundo se **replica**, no se sincroniza en lockstep. El checksum del combate queda como herramienta de diagnóstico. |
| Estado del mundo | `PlaySession`/`GameSession` son dueños de todo. `SessionSaves::saveFile()` da un `SaveFile` YAML determinista con unas 30 secciones, pero solo vale con el campo libre (`savesWait`/`busyWith`). Los scripts en curso, el estado pasajero de los NPCs, los combates y los fundidos no van en el guardado. | El guardado sirve para **unirse en un punto seguro**, no para replicar en vivo. |
| Combate | `FighterId` es el índice en `fighters`: compañero 0, enemigos del 1 al 3. La IA enemiga y los golpes apuntan a `PartnerId`. La enfermedad, la bolsa, los objetos lanzados y el revivir son solo del luchador 0. | Hoy cabe **un solo compañero** por combate. Dos compañeros obligan a rehacer los lados (§6, decisión 3). |
| Red | `net::PeerLink`/`RtcPeerLink` con dos canales («control» fiable y ordenado, «inputs» sin retransmisión). `SignalClient` con códigos de sala de 4 letras sobre el Worker de señalización. `ReliableChannel`, `WireWriter`/`WireReader`, el saludo `Identity` con `contentHash` y el byte de tipo de mensaje del protocolo del versus. `Lockstep` es solo para dos lados. | Se reutiliza todo menos el lockstep, que como mucho sirve para combates. |
| Pausas | Los menús pausan la simulación según la visibilidad local de la interfaz (`PlaySession::tickSystems`, `paused()`, `screenStops()`). La pausa de Start lo congela todo. Los scripts congelan jugador, compañero, reloj y cámara (`holdForScript`, `scriptPauseGame`). | En cooperativo, abrir un menú no puede parar el mundo del otro (§6, decisión 5). |
| Quién mueve un actor | Nada hace de controlador. Lo más parecido: el autotest y el socket de control inyectan teclas en `InputState`; los scripts mueven actores directamente; el combate y el compañero tienen registros de estrategias (`BattleStrategies`, `PartnerStrategy`). | El controlador es una pieza nueva, pero sigue el mismo patrón que las estrategias. |

## 3. Principios

1. **Un solo mundo, una sola autoridad.** El host simula todo: mapa, NPCs, historia, compañeros, combate, reloj y
   aleatorios. El cliente nunca decide nada del mundo.
2. **El jugador es datos, el controlador es la interfaz.** Los dos jugadores son el mismo `FieldPlayer`. Lo que cambia
   es el `PlayerController` que les da comandos cada tick.
3. **Todo pasa por comandos.** Ningún sistema de juego lee el teclado. Leen `PlayerCommands`, vengan del teclado, de la
   red, de un autotest o de una repetición.
4. **La simulación no depende del dibujo.** La cámara, el renderer y la interfaz son de cada pantalla. Lo que la
   simulación necesita de ellos se calcula dentro de la simulación.
5. **Reutilizar la red del versus.** El mismo transporte, la misma señalización y el mismo saludo. El cooperativo solo
   añade su protocolo.
6. **Cada paso sirve sin red.** La fase C0 (§7) mejora el juego de un jugador: autotests, repeticiones y entrada más
   limpia.

## 4. Piezas

### 4.1 `PlayerController`

La interfaz que da los comandos de un jugador. Una implementación por fuente:

| Implementación | Dónde vive | Qué hace |
|---|---|---|
| `LocalController` | `apps/game` | Lee `InputState` y arma `PlayerCommands`. Sustituye el código de `game.cpp` que hoy arma `FieldInput` y reparte las pulsaciones a cada pantalla. |
| El de la red | `game/coop` (host) | Saca de un búfer los comandos que llegan por la red. Si falta el comando de un tick, repite el último movimiento y no repite acciones. |
| `ScriptedController` | `apps/game` (autotest) | Da comandos desde una ruta o una repetición. Permite probar dos jugadores sin red. |

La forma sigue a las estrategias que ya existen: una interfaz pequeña y sin estado de juego. El controlador no toca la
simulación; solo produce valores.

### 4.2 `PlayerCommands`

Un valor plano por jugador y tick, serializable con `WireWriter`:

- `field`: el `FieldInput` de hoy (`stick`, `run`, `moveTarget`, `cancelTarget`, `confirm`).
- `actions`: una lista corta de acciones discretas: avanzar o elegir en un diálogo, elegir en un menú, orden de combate
  (`battle::Command`), usar o lanzar un objeto, botones de minijuego (`FishingButtons`, curling…).

Las pantallas que hoy reciben `InputState` (`pressStory`, `pressBattle`, `pressItemKeeper`, `pressPartnerMenu`,
`pressCurling`, `pressWorldMap`, `pressDestinationChoice`) recibirán las acciones del jugador que manda en esa pantalla.
La interfaz de RmlUi sigue emitiendo `ui::UiCommand`. `LocalController` los traduce a acciones, en vez de llamar
directamente a los manejadores del juego.

### 4.3 `PlayerRegistry`

Vive en `GameSession`. Un registro por jugador:

- `id` (0 = host, 1 = invitado), nombre y si es local o remoto.
- su `PlayerController`.
- su compañero: el del host es el `Partner` de `SessionState`. El del invitado, según la decisión 1 de §6.
- su estado de conexión (conectado, esperando punto seguro, desconectado).

El máximo es `MaxPlayers`, cuatro, en `packages/protocol/netplay.yaml`.

### 4.4 `FieldPlayer`

Todo lo que hoy es único en `Field` y pertenece a un jugador pasa a un `FieldPlayer`:

- su entidad y la de su compañero (las etiquetas `PlayerTag`/`PartnerTag` llevan el id del jugador);
- su `FieldInput`, su ruta y objetivo de clic, rastro y último trigger;
- sus `cellSections` y `confirmSection`;
- su `PartnerFollow` y su prueba de fuera de pantalla.

Siguen siendo **del mundo**: el mapa, los NPCs, los fundidos, el cambio de mapa, las pausas de script
(`holdForScript`, `holdForCare`, `holdForItem`) y el filtro de salidas de `StoryLock`. `Body::who` pasa de «0/1» a
`{jugador, papel}`.

Los scripts de la historia que hablan de «el jugador» usan **el jugador que disparó el evento** (el que pisó la
casilla o habló con el NPC). `StoryAdapter` recibe ese id con cada sección de casilla.

### 4.5 Cámara y vista

- Cada pantalla tiene su `FieldCameraFollow`, que sigue a **su** jugador. El host ve el suyo; el cliente, el suyo.
- La simulación guarda por jugador un «reposo de vista» propio (lo que entonces venía de la cámara), calculado con las
  mismas reglas que la cámara, pero sin pasar por el renderer.
- La prueba de fuera de pantalla del compañero usa ese reposo de vista, no la cámara dibujada.
- La cámara de script y la que se fija en combate se aplican a todas las pantallas.

### 4.6 Paquete `game/coop`

Paquete nuevo, al lado de `game/versus` y con la misma forma:

| Pieza | Lado | Qué hace |
|---|---|---|
| `protocol` | los dos | Tipos de mensaje (un byte, en un rango propio, sin pisar los del versus ni los del lockstep), saludo con `Identity` (protocolo, versión del juego y `contentHash`) y códecs con `WireWriter`/`WireReader`. |
| `CoopLink` | los dos | Saludo, latido, tiempos de espera y motivos de salida, como `VersusLink`. La primera forma en que termina un enlace (rechazo, fallo o salida) es la que conserva: un `Leave` del anfitrión que llega junto con el cierre de su transporte sigue contando como que el anfitrión se fue, no como una caída. |
| El lado del anfitrión | host | Recibe comandos y se los da al campo. Arma los snapshots y los eventos. |
| El lado del invitado | cliente | Manda comandos. Aplica los snapshots con interpolación y los eventos en orden. Dibuja con las mismas escenas del juego, en modo espejo (sin simulación propia del mundo). |

La sesión del cliente es una `PlaySession` en **modo espejo**: carga los mapas y los modelos y dibuja la interfaz, pero
sus sistemas no avanzan; solo aplican lo que manda el host.

### 4.7 Interfaces (boceto)

Boceto para fijar la forma; los nombres finales salen de la revisión de C0. Sigue las convenciones del código:
`std::expected`, sin excepciones, inicializadores designados.

```cpp
namespace dwe::game {

using PlayerId = std::uint8_t;  // 0 = host, 1 = invitado

struct PlayerAction {
  enum class Kind : std::uint8_t { TextAdvance, TextChoice, MenuChoice, BattleCommand, UseItem, ThrowItem, Minigame };
  Kind kind;
  std::int32_t value = 0;  // opción, orden de combate, objeto…
};

struct PlayerCommands {
  std::uint32_t tick = 0;
  field::FieldInput field;
  std::vector<PlayerAction> actions;  // pocas por tick
};

class PlayerController {
public:
  virtual ~PlayerController() = default;
  // Los comandos del jugador para este tick. Nunca bloquea: si no hay nada, un PlayerCommands vacío.
  [[nodiscard]] virtual PlayerCommands next(std::uint32_t tick) = 0;
};

struct PlayerSlot {
  PlayerId id;
  std::string name;
  bool remote = false;
  std::unique_ptr<PlayerController> controller;
  enum class Link : std::uint8_t { Local, Joining, Connected, Dropped } link = Link::Local;
};

}  // namespace dwe::game

namespace dwe::game::field {

struct FieldPlayer {
  PlayerId id;
  entt::entity body;
  entt::entity partner;
  FieldInput input;
  PartnerFollow follow;
  // ruta del clic, rastro, último trigger, cellSections, confirmSection, reposo de vista…
};

}  // namespace dwe::game::field
```

En la red, cada comando se codifica con `WireWriter`: el tick (u32), el `FieldInput` empaquetado (stick en dos i8, flags
en un byte, `moveTarget` opcional) y las acciones (cantidad en u8, cada una con tipo u8 y valor i32).

## 5. Red

### 5.1 Canales

| Flujo | Dirección | Canal | Ritmo | Contenido |
|---|---|---|---|---|
| Comandos | cliente → host | «inputs» (no fiable) | cada tick | `PlayerCommands` de los últimos 3 ticks (redundancia contra pérdidas), con su número de tick. |
| Posición propia | cliente → host | «inputs» (no fiable) | 20 Hz | Posición, rumbo y animación del jugador del cliente (§5.2). |
| Snapshots | host → cliente | «inputs» (no fiable) | 20 Hz | Por entidad visible: id, posición, rumbo, animación y frame. Delta contra el último snapshot confirmado. Además, el reloj del juego y el estado de los dos compañeros que muestra el HUD. |
| Eventos | host → cliente | «control» (fiable, ordenado) | cuando pasan | Cambio de mapa, diálogo abierto/avanzado/cerrado, inicio y fin de combate, menú compartido, partida para unirse, desconexión. |
| Acciones | cliente → host | «control» (fiable, ordenado) | cuando pasan | Las `actions` que no se pueden perder (orden de combate, elección de diálogo); también van en los comandos, y el host descarta los duplicados por tick. |

Estimación: unas 20 entidades × ~20 bytes × 20 Hz ≈ **8 KB/s** de bajada, y bastante menos de subida.

### 5.2 Autoridad del movimiento

::: tip Cómo quedó
Esto es lo que se hizo: cada invitado mueve a su propio jugador y el anfitrión lo comprueba. Cómo, en [§5.7](../architecture/multiplayer.md#57-mundo-compartido-autoridad-jugadores-y-mapas). En exploración libre, un invitado sí cruza las salidas por su cuenta ([exploración libre](../architecture/coop-free-roam.md)).
:::

En la primera versión, **cada cliente mueve a su propio jugador** y manda su posición al host.

- Es inmediato en la pantalla del cliente y no hay que corregir posiciones cuando llega la respuesta.
- El host comprueba que la posición es posible (velocidad máxima y colisión con el mapa). Si no lo es, la corrige y
  avisa al cliente, que salta a la posición corregida.
- Todo lo demás es del host: triggers, casillas, NPCs, historia, compañeros y combate. Que el cliente pise una salida
  no cambia el mapa hasta que lo decida el host.
- Entre amigos, que alguien haga trampa no es un riesgo que justifique más complejidad.
- **Los jugadores no chocan entre sí (#438).** Un jugador atraviesa a los demás jugadores y a sus compañeros, y ellos a
  él, en todas las vistas: nadie puede bloquear a otro poniéndose delante, y un cuerpo oculto (un invitado en una escena
  privada) no detiene a nadie. Cada jugador sigue chocando con su propio compañero, con los NPCs, con los enemigos y con
  las paredes (`PlayerWalk`, `NpcWalk::blocks`; la prueba del compañero está en `HostPlayer`).

Más adelante se puede pasar a autoridad completa del host con predicción y reconciliación en el cliente, sin cambiar el
resto de las piezas.

### 5.3 Unirse a una partida

1. El host abre una sala: un código de 4 letras por el Worker de señalización, igual que el versus.
2. El cliente entra con el código. Saludo con `Identity`: si la versión del juego o el contenido de la base no
   coinciden, se corta con un motivo claro. Las especies instaladas se comparan aparte (§5.11).
3. El host espera al siguiente **punto seguro** (campo libre, `savesWait` sin bloqueos). Mientras tanto, el cliente ve
   «Esperando al anfitrión…».
4. El host manda su `SaveFile` por el canal fiable, más el mapa y las posiciones actuales.
5. El cliente carga el mapa en modo espejo y aparece al lado del jugador del host.
6. Empiezan los snapshots.

La reconexión sigue el mismo camino (§5.10). Si el invitado se va, su jugador y su compañero desaparecen en el siguiente
punto seguro, y el host sigue jugando solo.

## 7. Fases

El plan tal como se escribió el 2026-11-16. C0 a C3 están hechas (§5, §6.1; pelean todos los compañeros desde #377);
de C4 están hechos los nombres sobre los jugadores (`coop_hud.tag`) y el progreso del invitado de vuelta a su partida
(§5.6).

| Fase | Contenido | Criterio de cierre | Tiempo |
|---|---|---|---|
| **C0, sin red** | `PlayerCommands` y los tres controladores; pantallas por acciones; `FieldPlayer`; cámara y prueba de fuera de pantalla fuera del renderer; `PlayerRegistry`. | El juego de un jugador no cambia (cadena de la historia en verde). Un test con dos jugadores scriptados en el mismo `Field` (solo en tests, nunca como modo local). | 2–3 semanas |
| **C1, verse caminar** | `game/coop` con saludo, unión en punto seguro, snapshots, la copia del mundo del invitado, movimiento propio validado por el host. | Dos PCs en el mismo mapa se ven caminar, cada uno con su compañero detrás, con pérdidas simuladas. | ~2 semanas |
| **C2, interactuar** | NPCs y casillas por jugador, diálogos replicados, cambio de mapa en grupo, menús sin pausa, desconexión y reconexión. | Un tramo de la historia jugado entre dos PCs. | ~3 semanas |
| **C3, combate** | Según la decisión 3 (§6.1). **Hecha, primera versión:** combates en el anfitrión para los dos jugadores cuando comparten mapa (en solitario si no, #351), la vista del otro jugador, ayuda y órdenes, recompensas de vuelta al invitado, desconexión en combate; después los dos compañeros (#374) y todos los compañeros (#377). | Un combate de la historia ganado en cooperativo. | 2–6 semanas |
| **C4, invitado** | Progreso del invitado de vuelta a su partida (**hecho:** §5.6), nombres sobre los jugadores, indicador de latencia, pulido. | El invitado vuelve a su partida con lo ganado. | — |

### 7.1 Pruebas

| Nivel | Qué se prueba | Cómo |
|---|---|---|
| Unidad | Códecs de mensajes (ida y vuelta), el búfer de las órdenes de la red (pérdidas, duplicados, desorden), la comprobación de la posición de un invitado | doctest en `game/coop` |
| Simulación | Dos `FieldPlayer` en el mismo `Field` con `ScriptedController`: compañeros que siguen a su dueño, triggers por jugador, cambio de mapa en grupo | doctest en `game/field` y `session` |
| Red local | Host y cliente en el mismo proceso sobre `net::loopback`, con pérdida y retraso simulados | doctest en `game/coop` |
| Juego | Dos instancias del juego en el mismo PC (dos pantallas virtuales) unidas por sala; ruta de autotest en cada una | script nuevo junto a `story-chain.sh` |
| Regresión | El juego de un jugador no cambia | Cadena de la historia completa en verde tras cada fase |

## 8. Riesgos

- **Scripts que asumen un solo jugador.** Se resuelve pasando el id del jugador que disparó el evento (§4.4) y
  revisando las escenas que mueven al jugador.
- **Estado pasajero que no está en el guardado** (NPCs a medio camino, scripts en curso). Por eso la unión espera a un
  punto seguro, y el estado en vivo viaja en los snapshots, no en el guardado.
- **El render alimenta a la simulación** (el reposo de la cámara, la prueba de fuera de pantalla). Se corta en C0.
- **Aleatorios fuera de `ruleset::Random`.** No afectan a la réplica (solo simula el host), pero conviene pasarlos al
  aleatorio de la sesión para que las repeticiones sean exactas.
- **Coste de la fase C3** si se eligen dos compañeros en combate.
