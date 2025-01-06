import * as THREE from 'three';

/**
 * Manages wind vectors and speeds for multiple atmospheric layers.
 */
class WindSystem {
  constructor(windSpeed = 1) {
    /**
     * Initializes the wind system with predefined layers.
     */
    this.layers = [
        { direction: new THREE.Vector3(0, 0, 0), speed: 0 }, // Layer 0: No wind
        { direction: new THREE.Vector3(0, 0, 1), speed: windSpeed }, // Layer 1: North
        { direction: new THREE.Vector3(0, 0, -1), speed: windSpeed }, // Layer 2: South
        { direction: new THREE.Vector3(1, 0, 0), speed: windSpeed }, // Layer 3: East
        { direction: new THREE.Vector3(-1, 0, 0), speed: windSpeed }, // Layer 4: West
    ];
  }

  /**
   * Gets the wind vector for a specific layer.
   * @param {number} layer - The layer index (0-4).
   * @returns {THREE.Vector3} - The wind vector for the specified layer.
   */
  getWindForLayer(layer) {
    if (layer < 0 || layer >= this.layers.length) {
      console.warn('Invalid layer:', layer);
      return new THREE.Vector3(0, 0, 0);
    }
    const wind = this.layers[layer];
    return wind.direction.clone().multiplyScalar(wind.speed);
  }

  /**
   * Sets a uniform wind speed across all layers.
   * @param {number} windSpeed - The new wind speed.
   */
  setWindSpeed(windSpeed) {
    for (const layer of this.layers) {
      layer.speed = windSpeed;
    }
  }
}

export { WindSystem };