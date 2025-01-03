import * as THREE from 'three';
import { GameObject } from './GameObject.js';
import { MyBalloon } from './MyBalloon.js';
import { MyPowerUp } from './MyPowerUp.js';

class MyObstacle extends GameObject{
  /**
   * Constructs an obstacle
   * @param {object} config - Configuration for the obstacle
   * @param {THREE.Vector3} config.position - The position of the obstacle in 3D space
   * @param {THREE.Color | number | string} [config.color=0xff0000] - The color of the obstacle
   * @param {number} [config.size=1] - The size (radius/scale) of the obstacle
   * @param {string} [config.type='sphere'] - Type of obstacle: 'sphere', 'box', etc.
   */
  constructor(config = {}) {
    super();
    const {
      position = new THREE.Vector3(0, 0, 0),
      color = 0xff0000,
      size = 1,
      type = 'sphere',
    } = config;

    this.type = type; // Type of obstacle
    this.size = size; // Size of the obstacle
    this.position = position; // Position of the obstacle

    // Create the 3D representation of the obstacle
    this.object = this.createObstacle(type, size, color);

    // Set the position
    this.object.position.copy(position);
  }

  /**
   * Creates the 3D object for the obstacle based on its type
   * @param {string} type - Type of obstacle ('sphere', 'box', etc.)
   * @param {number} size - Size of the obstacle
   * @param {THREE.Color | number | string} color - Color of the obstacle
   * @returns {THREE.Object3D} - The 3D object representing the obstacle
   */
  createObstacle(type, size, color) {
    let geometry;
    switch (type) {
      case 'sphere':
        geometry = new THREE.SphereGeometry(size, 16, 16);
        break;

      case 'box':
        geometry = new THREE.BoxGeometry(size, size, size);
        break;

      case 'cone':
        geometry = new THREE.ConeGeometry(size, size * 2, 16);
        break;

      case 'cylinder':
        geometry = new THREE.CylinderGeometry(size, size, size * 2, 16);
        break;

      case 'pyramid':
        geometry = new THREE.ConeGeometry(size, size * 2, 4);
        break;

      default:
        console.warn(`Unknown obstacle type: ${type}, defaulting to sphere.`);
        geometry = new THREE.SphereGeometry(size, 16, 16);
    }

    const material = new THREE.MeshStandardMaterial({ color });
    return new THREE.Mesh(geometry, material);
  }


  /**
   * Updates the obstacle (e.g., for animations)
   * @param {number} delta - Time since the last frame (in seconds)
   */
  update(delta) {
    // Example: Rotate the obstacle for a dynamic effect
    this.object.rotation.y += delta * Math.PI * 0.1; // Rotate around Y-axis
  }

  /**
   * Checks if a given position is near this obstacle
   * @param {THREE.Vector3} position - The position to check
   * @param {number} [threshold=1] - Proximity threshold
   * @returns {boolean} - True if the position is near the obstacle
   */
  isNear(position, threshold = 1) {
    const distance = this.object.position.distanceTo(position);
    return distance <= this.size + threshold;
  }

  /**
   * Handles a collision with another game object
   * @param {GameObject} gameObject - The other game object
   */
  onCollision(gameObject) {
    if (gameObject instanceof MyBalloon) {
      console.log('Obstacle hit by a Balloon!');
    } else if (gameObject instanceof MyPowerUp) {
      console.log('Power-up hit an obstacle!');
    }
  }
}

export { MyObstacle };
