# Capas de un mapa

El mapa de un paquete puede traer su imagen terminada en capas en vez de un solo fondo: el suelo a cada hora, lo que
tapa a los personajes, las piezas que se mueven, la luz de las lámparas y los planos de detrás y de delante. Un mapa
sin `layers.yaml` funciona como siempre, y un paquete puede tener de los dos.

```
map/<paquete>/<mapa>/data.yaml              el mapa, como siempre
map/<paquete>/<mapa>/background_day.png     su imagen reducida, de 255 colores
map/<paquete>/<mapa>/layers.yaml            las capas
map/<paquete>/<mapa>/layers/<nombre>.webp   sus imágenes (también se lee .png)
```

- `background_dusk.png` y `background_night.png` no hacen falta. La imagen reducida es la que enseña un juego más
  antiguo, y la que usa el juego, con un aviso en el registro, cuando no puede leer las capas.
- Los nombres llevan minúsculas, cifras y `_`, sin carpeta ni extensión.
- Todos los sitios y medidas van en **píxeles del fondo**, 128 por casilla, desde la esquina superior izquierda.
- `dwx validate` lee el archivo, decodifica sus imágenes y dice cuál falta o no encaja.
- Un mapa con capas es una [imagen terminada](../modding/packs.md): se enseña tal como está dibujada.

```yaml
hours:
  day: {picture: day}
  dusk: {relight: dusk, top: 1.00}
  night: {relight: night, top: 1.23}
cover: {picture: cover, near: 1500, far: 5200}
lights:
- {id: lamps, picture: lamps, strength: {day: 1, night: 1.32}, flicker: 0.05, speed: 0.7}
pieces:
- {picture: pieces, box: [120, 300, 64, 80], from: [0, 0], depth: 2210, move: swing, pivot: [152, 302], amount: 2.5}
- {picture: pieces, box: [400, 520, 90, 60], from: [64, 0], foot: [445, 578], move: sway, pivot: [445, 578], amount: 3}
far:
- {picture: sky, factor: 0.1, drift: [2, 0], repeat: true}
front:
- {picture: mist, factor: 1.2, opacity: {day: 0.6, night: 1}, breathe: 0.15}
points:
- {kind: fireflies, box: [100, 200, 500, 300], count: 24, hours: [night]}
```

## Horas

La imagen de día mide de una a cuatro veces el mapa; los mapas propios usan dos. El suelo es la imagen terminada menos
lo que se mueve y lo que cuelga por delante. Cada una de las otras horas es de una de estas dos formas:

- `relight` y `top`: una imagen de luz pequeña con la misma forma, la mitad de la de día o menos. En cada canal de los
  valores guardados, de 0 a 1, `hora = clamp((día + 0.08) * top * luz² - 0.08)`, con la luz repartida con filtro
  bilineal y elevada al cuadrado después. `top` va de 1 a 6.
- `picture`: una imagen entera del tamaño de la de día, para los mapas donde la pequeña se queda corta. Las
  piezas y los planos sin imagen de esa hora siguen necesitando su luz: `relight` y `top` van a su lado.

Un mapa con solo `day` se ve igual a todas las horas. Una hora se funde en la siguiente como en cualquier otro mapa.
Donde se puede dar un número por hora (`strength`, `opacity`), la hora que no se nombra sigue como la anterior.

## Lo que tapa

`cover` es lo que puede tapar a un personaje, una sola imagen para todas las horas, de una a cuatro veces el mapa y sin
pérdida: el alfa es cuánto tapa, con bordes suaves si quiere, y el rojo su profundidad de vista, 0 en `near` y 255 en
`far`. El juego vuelve a dibujar los píxeles del propio suelo sobre el personaje, así que la imagen no lleva colores.
Los cuadros de 32 píxeles sin nada no se dibujan. Hay que guardarla conservando el color bajo los píxeles
transparentes (`exact` en libwebp). Nunca tapa una pieza, solo a los personajes: la lámina de una pieza lleva solo lo
que se ve de ella.

## Luces

Lo que un grupo de lámparas añade al suelo en luz lineal, `lineal(con ellas) - lineal(sin ellas)`, guardado en sRGB. Las
imágenes de las horas llevan las lámparas encendidas, `strength` veces la imagen a cada hora; el juego solo suma la
diferencia cuando su nivel no es 1, así que una lámpara en reposo es la propia imagen terminada. `flicker` es cuánto se
aparta el nivel, de 0 a 1, y `speed` cuántas veces por segundo. Un mapa lleva cuatro como mucho: las lámparas que nunca
cambian por separado van en uno.

## Piezas

`box` es dónde está la pieza y `from` su esquina superior izquierda en la lámina, cuyos píxeles son los de la imagen de
día; sin `from`, la lámina va encima del mapa. `depth` es su profundidad de vista; `foot`, el píxel donde toca el suelo,
la calcula con la cámara. Una pieza con una sola imagen recibe la luz de la hora en el sitio donde descansa.

| `move` | Qué hace | `amount` | Necesita |
|---|---|---|---|
| `still` | nada | | |
| `swing` | va y viene girando sobre `pivot` | grados | `pivot` |
| `sway` | se dobla desde `pivot`, que no se mueve | píxeles en la punta | `pivot` |
| `spin` | gira sin parar sobre `pivot` | | `pivot` |
| `bob` | sube y baja | píxeles | |
| `drift` | va y vuelve | píxeles, `[x, y]` | |
| `turn` | pasa los fotogramas de la lámina, uno al lado del otro hacia la derecha | | `frames`, de 2 a 64 |

`speed` es veces por segundo y `phase`, de 0 a 1, en qué punto del movimiento empieza.

## Planos

Los planos `far` van detrás del suelo, desde el más lejano, y se ven donde la imagen de día es transparente. Los `front`
van por encima de los personajes.

| Clave | Qué es | Si falta |
|---|---|---|
| `factor` | Cuánto se desliza por cada píxel del suelo: menos de 1 está más lejos y más de 1 más cerca | 1 |
| `scale` | Sus píxeles por píxel del fondo | los que la tienden sobre el mapa si tiene su forma, y si no, los de la imagen de día |
| `offset` | A qué distancia del centro del mapa está, `[x, y]` | `[0, 0]` |
| `drift` | Píxeles por segundo, `[x, y]` | `[0, 0]` |
| `repeat` | Si continúa hacia los lados | `false` |
| `opacity` | De 0 a 1, un número o uno por hora | 1 |
| `breathe` | Cuánta de su opacidad va y viene | 0 |

Un plano está en su sitio cuando la cámara está en el centro del mapa, así que tiene que ser más grande que el mapa en
`(mapa - pantalla) * |1 - factor|`.

## Puntos

`fireflies` (luciérnagas), `dust` (polvo) y `leaves` (hojas), hasta 200 en una caja (`box`), a las horas de `hours` o a
todas.

Esquema: `packages/content/schemas/map_layers.schema.json`. Lector: `parseMapLayers` y `loadMapLayers` en
`packages/engine/assets`.
