import * as THREE from 'three';
import { GameObject } from './GameObject.js';
import { MyBalloon } from './MyBalloon.js';
import { MyObstacle } from './MyObstacle.js';

class MyPowerUp extends GameObject{
  /**
   * Constructs a power-up
   * @param {object} config - Configuration for the power-up
   * @param {THREE.Vector3} config.position - The position of the power-up in 3D space
   * @param {number} [config.size=1] - The size (radius/scale) of the power-up
   * @param {string} [config.type='sphere'] - The type of power-up: 'sphere', 'box', etc.
   * @param {THREE.Color | number | string} [config.color=0x00ff00] - The color of the power-up
   * @param {boolean} [config.glow=false] - Whether the power-up should glow
   */
  constructor(config = {}) {
    super();
    const {
      position = new THREE.Vector3(0, 0, 0),
      size = 1,
      type = 'sphere',
      color = 0x00ff00,
      glow = false,
    } = config;

    this.type = type; // Type of power-up
    this.size = size; // Size of the power-up
    this.position = position; // Position of the power-up
    this.collected = false; // Tracks if the power-up has been collected

    // Create the 3D representation of the power-up
    this.object = this.createPowerUp(type, size, color);

    // Set the position
    this.object.position.copy(position);

    // Add glow effect if enabled
    if (glow) {
      this.addGlowEffect(color);
    }
  }

  /**
   * Creates the 3D object for the power-up based on its type
   * @param {string} type - Type of power-up ('sphere', 'box', etc.)
   * @param {number} size - Size of the power-up
   * @param {THREE.Color | number | string} color - Color of the power-up
   * @returns {THREE.Object3D} - The 3D object representing the power-up
   */
  createPowerUp(type, size, color) {
    let geometry;
    switch (type) {
      case 'sphere':
        geometry = new THREE.SphereGeometry(size, 16, 16);
        break;

      case 'box':
        geometry = new THREE.BoxGeometry(size, size, size);
        break;

      case 'cylinder':
        geometry = new THREE.CylinderGeometry(size, size, size * 2, 16);
        break;

      case 'pyramid':
        geometry = new THREE.ConeGeometry(size, size * 2, 4);
        break;

      default:
        console.warn(`Unknown power-up type: ${type}, defaulting to sphere.`);
        geometry = new THREE.SphereGeometry(size, 16, 16);
    }

    const material = new THREE.MeshStandardMaterial({ color });
    return new THREE.Mesh(geometry, material);
  }

  /**
   * Adds a glow effect to the power-up
   * @param {THREE.Color | number | string} color - The color of the glow
   */
  addGlowEffect(color) {
    const glowMaterial = new THREE.MeshBasicMaterial({
      color,
      opacity: 0.5,
      transparent: true,
    });
    const glowGeometry = new THREE.SphereGeometry(this.size * 1.5, 16, 16);
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    this.object.add(glow);
  }

  /**
   * Updates the power-up (e.g., for animations)
   * @param {number} delta - Time since the last frame (in seconds)
   */
  update(delta) {
    // Example: Rotate the power-up for a dynamic effect
    this.object.rotation.y += delta * Math.PI * 0.5; // Rotate around Y-axis
  }

  /**
   * Checks if a given position is near this power-up
   * @param {THREE.Vector3} position - The position to check
   * @param {number} [threshold=1] - Proximity threshold
   * @returns {boolean} - True if the position is near the power-up
   */
  isNear(position, threshold = 1) {
    const distance = this.object.position.distanceTo(position);
    return distance <= this.size + threshold;
  }

  /**
   * Marks the power-up as collected and emits an event to remove it from the scene
   */
  collect() {
    if (this.collected) return; // Prevent double collection
    this.collected = true;
    console.log('Power-up collected!');

    // Remove from the scene
    this.eventEmitter.emit('remove', {object: this});
  }

  onCollision(otherObject) {
    if (this.collected) return;

    if (otherObject instanceof MyBalloon) {
      console.log('PowerUp collected by Balloon!');
      this.collect();
    }
  }
}

export { MyPowerUp };
