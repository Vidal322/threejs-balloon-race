# Three.js Balloon Race

A hot-air balloon race game, plus the two 3D projects that led up to it. Built with Three.js for the Graphical Systems and Interaction (SGI) course at FEUP, 2024/25.

![Balloon race over Wind Island](tp3/screenshots/screenshot5.jpg)

## The game

Race an opponent's balloon around Wind Island. You only control your altitude: each air layer has its own wind direction, so you steer by climbing and descending.

| Layer | Wind |
| --- | --- |
| 1 (ground) | None |
| 2 | North |
| 3 | South |
| 4 | East |
| 5 | West |

- **Power-ups** give you a shield.
- **Obstacles** use up a shield. Without one, you are sent back to the nearest point on the track. Either way, you are then immune for 5 seconds.
- **The first balloon** to finish the chosen number of laps wins.

| Key | Action |
| --- | --- |
| `W` / `↑` | Climb |
| `S` / `↓` | Descend |
| `C` | Change camera |
| `Space` | Pause or resume |

To start, press **Play**, choose the balloons and a starting position, go back to the menu with **Select Balloons** in the side panel, enter a name and start. The side panel also sets the number of laps and the opponent's speed.

More details and screenshots are in [`tp3`](tp3).

## Earlier projects

### [Room scene](tp1)

A furnished room built from basic shapes, curves and NURBS surfaces, with textures, shadows and several types of light.

![Room scene](tp1/screenshots/screenshot_1.jpg)

### [Subway scene](tp2)

A scene inspired by Subway Surfers, loaded from a JSON file by our own parser. It supports a hierarchical scene graph, levels of detail, mipmaps and video textures.

![Subway scene](tp2/screenshots/screenshot_1.jpg)

## Running it

There is nothing to install or build, but the files must be served over HTTP, and you need an internet connection because Three.js loads from a CDN.

```bash
git clone https://github.com/Vidal322/threejs-balloon-race.git
cd threejs-balloon-race
python3 -m http.server 8000
```

Then open:

- Game: <http://localhost:8000/tp3/>
- Subway scene: <http://localhost:8000/tp2/>
- Room scene: <http://localhost:8000/tp1/>

## Authors

Inês Almeida and Pedro Vidal Marcelino
