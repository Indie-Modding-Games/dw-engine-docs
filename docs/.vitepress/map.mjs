// The one list of where every page goes. The sidebar and the labels over each title come from here, in both languages,
// and the build stops when a page is missing or listed twice.
//
// A page is "path", or ["path", { ...marks }]:
//   mode   which way of playing it talks about: classic, folder, coop, versus. Without it, all of them.
//   state  proposal (not built), partial (built in part), history (kept for its reasons; the page it links wins).
//   part   for pages that hang together but belong to different parts: the decisions and "How it works and why".
//   short  the text of the sidebar, when the title is long: { en, es }.

const proposal = "proposal";
const partial = "partial";
const history = "history";
const adr = (name, part) => [`adr/${name}`, { part }];
const short = (en, es) => ({ en, es });
const start = (page) => [page, { short: short("Start here", "Empieza aquí") }];

export const parts = {
  player: { en: "Playing", es: "Jugar" },
  general: { en: "Whole project", es: "Todo el proyecto" },
  engine: { en: "Engine", es: "Motor" },
  game: { en: "Game", es: "Juego" },
  interface: { en: "Interface", es: "Interfaz" },
  launcher: { en: "Launcher", es: "Launcher" },
  android: { en: "Android", es: "Android" },
  content: { en: "Disc and content", es: "Disco y contenido" },
  modding: { en: "Mods", es: "Mods" },
  testing: { en: "Tests and tools", es: "Pruebas y herramientas" },
  original: { en: "Original game", es: "Juego original" },
};

export const modes = {
  classic: { en: "Classic", es: "Clásico" },
  folder: { en: "Folder mode", es: "Modo Folder" },
  coop: { en: "Co-op", es: "Cooperativo" },
  versus: { en: "Versus", es: "Versus" },
};

export const states = {
  proposal: { en: "Proposal: not built", es: "Propuesta: sin programar" },
  partial: { en: "Built in part", es: "Programado en parte" },
  history: { en: "History", es: "Histórico" },
};

export const sections = [
  {
    part: "player",
    open: true,
    pages: ["player/index", "player/new-places", "player/days-and-hours", "player/whats-new", "player/questions", "downloads"],
  },
  {
    part: "general",
    open: true,
    pages: [
      "index",
      "roadmap",
      "architecture/overview",
      "glossary",
      {
        title: { en: "How it works and why", es: "Cómo funciona y por qué" },
        pages: [
          ["how/partner", { part: "game" }],
          ["how/battle", { part: "game" }],
          ["how/co-op", { part: "game" }],
          ["how/maps", { part: "game" }],
          ["how/saves", { part: "game" }],
          ["how/weather", { part: "game" }],
          ["how/card-game", { part: "game" }],
          ["how/interfaces", { part: "interface" }],
          ["how/languages", { part: "interface" }],
          ["how/packs", { part: "content" }],
          ["how/launcher", { part: "launcher" }],
        ],
      },
      {
        title: { en: "How we work", es: "Cómo trabajamos" },
        pages: [
          "getting-started/onboarding",
          "contributing",
          "getting-started/setup",
          "getting-started/play",
          "getting-started/checks",
          "architecture/repositories",
          "architecture/repository-layout",
          "architecture/dependency-rules",
          "architecture/modules",
          "conventions/*",
        ],
      },
      {
        title: { en: "Decisions", es: "Decisiones" },
        pages: [
          "adr/index",
          adr("0001-native-reimplementation", "general"),
          adr("0002-cpp26", "engine"),
          adr("0003-vulkan-and-sdl3", "engine"),
          adr("0004-lua-and-sol2", "modding"),
          adr("0005-asset-pipeline", "content"),
          ["adr/0006-three-repositories", { part: "general", state: history }],
          adr("0007-no-exceptions", "engine"),
          adr("0008-headers-before-modules", "engine"),
          adr("0009-rmlui", "interface"),
          adr("0010-own-rules-with-rulesets", "game"),
          adr("0011-asset-legal-policy", "general"),
          adr("0012-ecs-with-entt", "engine"),
          adr("0013-native-pc-game", "general"),
          adr("0014-gamepads-and-input", "engine"),
          adr("0015-container-development", "testing"),
          adr("0016-yaml-with-libyaml", "engine"),
          adr("0017-cooking-and-pak-files", "content"),
          adr("0018-slang-shaders-with-vcpkg", "engine"),
          adr("0019-bindless-descriptors", "engine"),
          adr("0020-map-camera-and-depth-layers", "engine"),
          adr("0021-cpu-animation-and-gpu-skinning", "engine"),
          ["adr/0022-first-ruleset-faithful-to-the-original", { part: "game", mode: "classic", state: history }],
          ["adr/0023-remaster-pipeline", { part: "content", state: history }],
          ["adr/0024-co-op-with-authoritative-host", { part: "game", mode: "coop" }],
          adr("0025-high-definition-in-the-engine", "engine"),
          adr("0026-game-variants-as-modes", "game"),
          adr("0027-android-as-a-target", "android"),
          ["adr/0028-co-op-free-roam", { part: "game", mode: "coop" }],
          adr("0029-mega-level-for-community-species", "modding"),
          adr("0030-one-repository-per-part", "general"),
          adr("0031-two-interfaces-behind-one-contract", "interface"),
          adr("0032-one-release-channel", "general"),
          adr("0033-texts-in-their-own-repository", "general"),
          adr("0034-original-as-minimum-reference", "game"),
          adr("0035-renewed-maps-with-the-original-as-option", "content"),
        ],
      },
      { title: { en: "Legal", es: "Legal" }, pages: ["legal/*"] },
    ],
  },
  {
    part: "game",
    pages: [
      start("parts/game"),
      "architecture/game-variants",
      "architecture/rulesets",
      "modules/game/modes",
      {
        title: { en: "Battle", es: "Combate" },
        pages: [
          ["modules/game/battle", { short: short("How it works", "Cómo funciona") }],
          ["modules/game/battle-parity", { mode: "classic", short: short("Compared with the original", "Comparado con el original") }],
          ["architecture/folder-battle", { short: short("The two systems", "Los dos sistemas") }],
          ["architecture/combat-design", { mode: "folder", state: partial, short: short("Folder: design", "Folder: diseño") }],
          ["architecture/costo-mp", { mode: "folder", state: partial, short: short("Folder: MP cost", "Folder: costo de MP") }],
          ["architecture/tecnicas", { mode: "folder", short: short("Folder: techniques", "Folder: técnicas") }],
          ["history/battle", { mode: "classic", state: history, short: short("Early decisions", "Primeras decisiones") }],
        ],
      },
      {
        title: { en: "Partner", es: "Compañero" },
        pages: [
          "modules/game/partner",
          "modules/game/evolution",
          "guides/evolutions",
          ["modules/game/extra-evolutions", { short: short("Every species as a partner", "Todas las especies como compañero") }],
          "modules/game/gym",
          "guides/check-training",
          "modules/game/carer",
          ["architecture/training-minigames", { mode: "folder", state: proposal, short: short("Training minigames", "Minijuegos de entrenamiento") }],
        ],
      },
      {
        title: { en: "World and story", es: "Mundo e historia" },
        pages: [
          "modules/game/field",
          "modules/game/story",
          "architecture/story-interpreter",
          "architecture/script-warps",
          "modules/game/weather",
          "modules/game/ambience",
          "modules/game/world_chart",
          "architecture/world-space",
        ],
      },
      {
        title: { en: "Items, cards and activities", es: "Objetos, cartas y actividades" },
        pages: [
          "modules/game/inventory",
          "modules/game/collections",
          "modules/game/card_duel",
          "modules/game/card_market",
          "modules/game/tournament",
          "modules/game/fishing",
          "modules/game/curling",
          "modules/game/shop_job",
          "modules/game/randomizer",
          "guides/quality-of-life",
        ],
      },
      {
        title: { en: "Saving", es: "Guardado" },
        pages: ["architecture/save-and-load", "architecture/save", "modules/game/save"],
      },
      {
        title: { en: "Online", es: "En línea" },
        pages: [
          ["architecture/multiplayer", { mode: "coop", short: short("Co-op: how it works", "Cooperativo: cómo funciona") }],
          ["architecture/coop-free-roam", { mode: "coop", short: short("Co-op: free roam", "Cooperativo: exploración libre") }],
          ["architecture/coop-combat", { mode: "coop", state: partial, short: short("Co-op: battle", "Cooperativo: combate") }],
          ["architecture/coop-difficulty", { mode: "coop", short: short("Co-op: difficulty", "Cooperativo: dificultad") }],
          ["architecture/coop-training", { mode: "coop", short: short("Co-op: training", "Cooperativo: entrenamiento") }],
          ["history/co-op", { mode: "coop", state: history, short: short("Co-op: the first plan", "Cooperativo: el primer plan") }],
          ["modules/game/versus", { mode: "versus" }],
          ["plan/online-rooms", { state: partial, short: short("Rooms and matchmaking", "Salas y búsqueda de partida") }],
          ["modules/services/versus-signal", { short: short("Signaling server", "Servidor de señalización") }],
        ],
      },
      {
        title: { en: "How the game is put together", es: "Cómo se arma el juego" },
        pages: ["modules/apps/game", "modules/apps/session", "architecture/composition", "architecture/optional-content"],
      },
    ],
  },
  {
    part: "interface",
    pages: [
      start("parts/interface"),
      "architecture/ui",
      "modules/apps/screens",
      "modules/engine/ui",
      "architecture/controls",
      "modding/skins",
      "modding/ui-addons",
      "modding/ui-api",
      "guides/edit-menus",
      ["history/interface", { state: history, short: short("How it got here", "Cómo llegó hasta aquí") }],
      {
        title: { en: "Languages", es: "Idiomas" },
        pages: [
          "architecture/localization",
          "guides/translate",
          "guides/signs",
          "modules/engine/localization",
          "modules/engine/signs",
          ...["de", "fr", "ja", "ko", "pt", "ru", "spanish", "uk", "vi", "zh"].map((name) => `guides/${name}-glossary`),
        ],
      },
    ],
  },
  {
    part: "engine",
    pages: [
      start("parts/engine"),
      "modules/index",
      {
        title: { en: "Graphics", es: "Gráficos" },
        pages: [
          "architecture/render",
          "modules/engine/render",
          "modules/engine/rhi",
          "modules/shaders",
          "architecture/high-definition",
          "architecture/models",
          "modules/engine/animation",
          "architecture/graphics-diagnosis",
          "architecture/software-mode",
          "guides/perf-budget",
        ],
      },
      {
        title: { en: "Sound and movies", es: "Sonido y películas" },
        pages: ["architecture/audio", "modules/engine/audio", "architecture/movies", "modules/engine/video"],
      },
      {
        title: { en: "Controls", es: "Mandos y teclado" },
        pages: [
          "modules/engine/input",
          "modules/engine/input_keyboard_mouse",
          "modules/engine/input_gamepad",
          "modules/engine/input_touch",
        ],
      },
      {
        title: { en: "Base", es: "Base" },
        pages: [
          "modules/engine/core",
          "modules/engine/platform",
          "modules/engine/scene",
          "modules/engine/ruleset",
          "modules/engine/script",
          "modules/engine/net",
          "modules/engine/debug",
        ],
      },
    ],
  },
  {
    part: "content",
    pages: [
      start("parts/content"),
      "architecture/assets-pipeline",
      "architecture/vfs",
      "modules/engine/assets",
      "modules/apps/content",
      "modules/apps/dwx",
      "architecture/formats",
      "modules/formats",
      "architecture/external-tools",
      "architecture/development-assets",
      "architecture/json-schema",
      { title: { en: "File formats", es: "Formatos de archivo" }, pages: ["formats/*"] },
    ],
  },
  {
    part: "modding",
    pages: [
      "modding/index",
      "modding/first-mod",
      "modding/packs",
      { title: { en: "Species", es: "Especies" }, pages: ["modding/species", "modding/new-species", "modules/content/extra-species-animations"] },
      { title: { en: "Maps and story", es: "Mapas e historia" }, pages: ["modding/maps", "modding/new-maps", "modding/story", "modding/weather-kinds", "modules/apps/mapper", "guides/mapper-mcp"] },
      { title: { en: "Rules and looks", es: "Reglas y apariencia" }, pages: ["modding/collections", "modding/modes", "modding/expansions", "modding/tamer-looks", "guides/custom-images", "guides/launcher-addons"] },
      "modding/lua-api",
    ],
  },
  {
    part: "launcher",
    pages: [start("parts/launcher"), "modules/apps/launcher", "modules/services/beta-gateway", "guides/beta-linux", "guides/beta-windows-macos"],
  },
  {
    part: "android",
    pages: ["architecture/android", "architecture/android-launcher-bridge"],
  },
  {
    part: "testing",
    pages: [
      "guides/gate",
      "guides/vertical-slice",
      "modules/tests/*",
      "guides/simulations",
      "modules/apps/sim",
      "guides/remote-control",
      "guides/state-trace",
      "guides/asset-viewer",
      "modules/apps/studio",
    ],
  },
  { part: "original", pages: ["reference/*"] },
  {
    part: "general",
    title: { en: "Archive", es: "Archivo" },
    state: history,
    pages: ["plan/index", "architecture/story-s3", ["architecture/coop-browser-4p", { mode: "coop" }], ["architecture/audits/*", { mode: "coop" }]],
  },
];
