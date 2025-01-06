import * as THREE from 'three';
import { GameObject } from '../GameObject.js';
import { MyBalloon } from './MyBalloon.js';

class MyPowerUp extends GameObject {
  /**
   * Constructs a power-up
   * @param {object} config - Configuration for the power-up
   * @param {THREE.Vector3} config.position - The position of the power-up in 3D space
   * @param {number} [config.size=1] - The size (radius/scale) of the power-up
   * @param {boolean} [config.glow=false] - Whether the power-up should glow
   */
  constructor(config = {}) {
    super();
    const {
      position = new THREE.Vector3(0, 0, 0),
      size = 1,
      glow = false,
    } = config;

    this.size = size;
    this.position = position;
    this.collected = false;

    // Clock for shader animation.
    this.clock = new THREE.Clock();

    // Load the gold texture
    const textureLoader = new THREE.TextureLoader();
    this.goldTexture = textureLoader.load('assets/textures/gold.jpg');

    // Create the 3D representation of the power-up.
    this.object = this.createPowerUpWithShader(size);

    // Set the position.
    this.object.position.copy(position);

    // Add glow effect if enabled.
    if (glow) {
      this.addGlowEffect();
    }
  }

  /**
   * Creates a flat cylindrical 3D object with a pulsating shader effect for the power-up.
   * @param {number} size - Size of the power-up
   * @returns {THREE.Object3D} - The 3D object representing the power-up
   */
  createPowerUpWithShader(size) {
    const geometry = new THREE.CylinderGeometry(size, size, size * 0.7, 16); // Flat cylinder geometry

    // Shader material to create a pulsating effect and use a texture.
    const material = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        varying vec2 vUv;
        uniform float uTime;

        void main() {
          // Apply the pulsating effect to the vertex positions.
          float pulse = sin(uTime) * 0.1 + 1.0;
          vec3 transformedPosition = position * pulse;

          vUv = uv;
          vNormal = normal;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(transformedPosition, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec2 vUv;
        uniform sampler2D uTexture;

        void main() {
          // Simple directional lighting for a 3D effect.
          vec3 light = normalize(vec3(0.5, 1.0, 0.8)); // Light direction.
          float lighting = max(dot(normalize(vNormal), light), 0.0);

          // Sample the texture and combine with lighting.
          vec4 textureColor = texture2D(uTexture, vUv);
          vec3 finalColor = textureColor.rgb * lighting;

          gl_FragColor = vec4(finalColor, textureColor.a);
        }
      `,
      uniforms: {
        uTime: { value: 0.0 }, // Time uniform for pulsation.
        uTexture: { value: this.goldTexture }, // Gold texture uniform.
      },
    });

    const powerUpMesh = new THREE.Mesh(geometry, material);
    powerUpMesh.castShadow = true;
    powerUpMesh.receiveShadow = true;

    powerUpMesh.rotation.x = Math.PI / 2;

    return powerUpMesh;
  }

  /**
   * Adds a glow effect to the power-up.
   */
  addGlowEffect() {
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffcc, // Amarelo esbranquiçado
      opacity: 0.4,
      transparent: true,
    });

    // Use a sphere geometry for the glow effect.
    const glowGeometry = new THREE.SphereGeometry(this.size * 1.5, 32, 32); // Spherical glow
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    this.object.add(glow);
  }

  /**
   * Updates the power-up object, including animations or dynamic effects.
   * @param {number} delta - Time elapsed since the last frame (in seconds).
   */
  update(delta) {
    const elapsedTime = this.clock.getElapsedTime();

    // Update the time uniform for the shader material to animate the pulsating effect.
    if (this.object.material.uniforms && this.object.material.uniforms.uTime) {
      this.object.material.uniforms.uTime.value = elapsedTime;
    }

    // Rotate the power-up around its Y-axis for a dynamic effect.
    this.object.rotation.z += delta * Math.PI * 0.5;
  }

  /**
   * Checks if a given position is near this power-up.
   * @param {THREE.Vector3} position - The position to check.
   * @param {number} [threshold=1] - Proximity threshold.
   * @returns {boolean} - True if the position is within the threshold.
   */
  isNear(position, threshold = 1) {
    const distance = this.object.position.distanceTo(position);
    return distance <= this.size + threshold;
  }

  /**
   * Marks the power-up as collected and emits an event to remove it from the scene.
   */
  collect() {
    if (this.collected) return;
    this.collected = true;
    console.log('Power-up collected!');
    this.eventEmitter.emit('remove', { object: this });
  }

  /**
   * Handles collisions with other objects.
   * @param {GameObject} otherObject - The object that collided with this power-up.
   */
  onCollision(otherObject) {
    if (this.collected) return;

    if (otherObject instanceof MyBalloon) {
      console.log('Power-up collected by Balloon!');
      this.collect();
    }
  }
}

export { MyPowerUp };
