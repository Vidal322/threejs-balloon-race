import * as THREE from 'three';
import { GameObject } from './GameObject.js';
import { MyBalloon } from './MyBalloon.js';

class MyPowerUp extends GameObject {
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

    this.type = type;
    this.size = size;
    this.position = position;
    this.collected = false;

    // Clock for shader animation
    this.clock = new THREE.Clock();

    // Create the 3D representation of the power-up
    this.object = this.createPowerUpWithShader(type, size, color);

    // Set the position
    this.object.position.copy(position);

    // Add glow effect if enabled
    if (glow) {
      this.addGlowEffect(color);
    }
  }

  /**
   * Creates a 3D object with a pulsating shader effect for the power-up
   * @param {string} type - Type of power-up ('sphere', 'box', etc.)
   * @param {number} size - Size of the power-up
   * @param {THREE.Color | number | string} color - Color of the power-up
   * @returns {THREE.Object3D} - The 3D object representing the power-up
   */
  createPowerUpWithShader(type, size, color) {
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
      default:
        console.warn(`Unknown power-up type: ${type}, defaulting to sphere.`);
        geometry = new THREE.SphereGeometry(size, 16, 16);
    }

    const material = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        varying vec2 vUv;
        uniform float uTime;
        void main() {
          // Pulsating effect
          float pulse = sin(uTime) * 0.1 + 1.0;
          vec3 newPosition = position * pulse;
          vUv = uv;
          vNormal = normal;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec2 vUv;
        uniform vec3 uColor;
        void main() {
          vec3 light = normalize(vec3(0.5, 1.0, 0.8)); // Light direction
          float lighting = max(dot(normalize(vNormal), light), 0.0);
          gl_FragColor = vec4(uColor * lighting, 1.0);
        }
      `,
      uniforms: {
        uTime: { value: 0.0 },
        uColor: { value: new THREE.Color(color) },
      },
    });

    const powerUpMesh = new THREE.Mesh(geometry, material);
    powerUpMesh.castShadow = true;
    powerUpMesh.receiveShadow = true;

    return powerUpMesh;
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
    const elapsedTime = this.clock.getElapsedTime();

    // Update shader time uniform
    if (this.object.material.uniforms && this.object.material.uniforms.uTime) {
      this.object.material.uniforms.uTime.value = elapsedTime;
    }

    // Example: Rotate the power-up for a dynamic effect
    this.object.rotation.y += delta * Math.PI * 0.5;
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
    if (this.collected) return;
    this.collected = true;
    console.log('Power-up collected!');
    this.eventEmitter.emit('remove', { object: this });
  }

  onCollision(otherObject) {
    if (this.collected) return;

    if (otherObject instanceof MyBalloon) {
      console.log('Power-up collected by Balloon!');
      this.collect();
    }
  }
}

export { MyPowerUp };
