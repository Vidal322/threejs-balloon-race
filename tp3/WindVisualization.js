import * as THREE from 'three';
import { GAME_CONSTANTS } from './Constants.js';

class WindVisualization {
    constructor(windSystem, scene) {
      this.windSystem = windSystem;
      this.scene = scene;
      this.arrows = [];
      this.init();
    }
  
    /**
     * Creates arrows for wind direction in each layer.
     */
    init() {
      const layerHeight = GAME_CONSTANTS.LAYER_HEIGHT; // Height of each layer
      const arrowLength = 10; // Length of the arrow
  
      for (let i = 0; i < this.windSystem.layers.length; i++) {
        const wind = this.windSystem.getWindForLayer(i);
        const arrowHelper = new THREE.ArrowHelper(
          wind.clone().normalize(), // Direction
          new THREE.Vector3(0, i * layerHeight + layerHeight / 2, 0), // Position
          arrowLength,
          0xffff00
        );
        this.scene.add(arrowHelper);
        this.arrows.push(arrowHelper);
      }
    }
  
    /**
     * Updates the visualization based on wind changes.
     */
    update() {
      const layerHeight = GAME_CONSTANTS.LAYER_HEIGHT;
      for (let i = 0; i < this.windSystem.layers.length; i++) {
        const wind = this.windSystem.getWindForLayer(i);
        this.arrows[i].setDirection(wind.clone().normalize());
        this.arrows[i].setLength(wind.length());
      }
    }
  }

export { WindVisualization };