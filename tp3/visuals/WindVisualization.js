import * as THREE from 'three';

/**
 * Class responsible for visualizing wind particles in a 3D space.
 */
class WindVisualization {
  constructor({
    scene,
    windSystem,
    particleCount = 5,
    width = 100,
    height = 10,
    depth = 100,
    layerHeight = 10,
    center = new THREE.Vector3(0, 0, 0), // Default to center at (0, 0, 0)
  }) {
    this.scene = scene;
    this.windSystem = windSystem;
    this.particleCount = particleCount;
    this.width = width;
    this.height = height;
    this.depth = depth;
    this.layerHeight = layerHeight;
    this.center = center;

    this.particleSystems = [];
    this.init();
  }

  /**
   * Initializes the wind visualization by creating particle systems for each wind layer.
   */
  init() {
    for (let i = 1; i < this.windSystem.layers.length; i++) {
      const wind = this.windSystem.getWindForLayer(i);
      const particleSystem = this.createParticleSystem(wind, i);
      this.particleSystems.push(particleSystem);
      this.scene.add(particleSystem);
    }
  }

  /**
   * Creates a particle system for a specific wind layer.
   * @param {THREE.Vector3} windDirection - The wind direction for the layer.
   * @param {number} layerIndex - The index of the layer.
   * @returns {THREE.Points} - The particle system.
   */
  createParticleSystem(windDirection, layerIndex) {
    const positions = [];
    const velocities = [];
    const colors = [];
    const layerY = layerIndex * this.layerHeight;

    // Define the possible colors for particles
    const possibleColors = [
      new THREE.Color(0xffff00), // Yellow
      new THREE.Color(0xff0000), // Red
      new THREE.Color(0x00ff00), // Green
      new THREE.Color(0x0000ff), // Blue
      new THREE.Color(0xffa500), // Orange
      new THREE.Color(0xff69b4), // Pink
      new THREE.Color(0x800080), // Purple
    ];

    // Generate particles
    for (let i = 0; i < this.particleCount; i++) {
      const x = Math.random() * this.width - this.width / 2 + this.center.x;
      const y = layerY + Math.random() * this.layerHeight - this.layerHeight / 2 + this.center.y;
      const z = Math.random() * this.depth - this.depth / 2 + this.center.z;

      positions.push(x, y, z);
      velocities.push(windDirection.clone());

      // Assign a random color to each particle
      const randomColor = possibleColors[Math.floor(Math.random() * possibleColors.length)];
      colors.push(randomColor.r, randomColor.g, randomColor.b);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    // Store velocities and layerIndex in the geometry's user data
    geometry.userData = { velocities, layerIndex };

    const material = new THREE.PointsMaterial({
      vertexColors: true, // Use per-vertex colors
      size: 0.5,
      transparent: true,
      opacity: 0.5,
    });

    return new THREE.Points(geometry, material);
  }

  /**
   * Updates the position of particles based on their velocities and resets them if they go out of bounds.
   * @param {number} delta - The time elapsed since the last frame (in seconds).
   */
  update(delta) {
    for (const particleSystem of this.particleSystems) {
      const positions = particleSystem.geometry.attributes.position.array;
      const velocities = particleSystem.geometry.userData.velocities;
      const layerIndex = particleSystem.geometry.userData.layerIndex;

      // Update each particle's position
      for (let i = 0; i < velocities.length; i++) {
        const velocity = velocities[i];

        // Update particle position
        positions[i * 3] += velocity.x * delta;
        positions[i * 3 + 1] += velocity.y * delta;
        positions[i * 3 + 2] += velocity.z * delta;

        // Reset particle if it moves out of bounds
        if (
          positions[i * 3] > this.width / 2 + this.center.x ||
          positions[i * 3] < -this.width / 2 + this.center.x ||
          positions[i * 3 + 1] > (layerIndex + 1) * this.layerHeight + this.center.y || // Top of the layer
          positions[i * 3 + 1] < layerIndex * this.layerHeight + this.center.y || // Bottom of the layer
          positions[i * 3 + 2] > this.depth / 2 + this.center.z ||
          positions[i * 3 + 2] < -this.depth / 2 + this.center.z
        ) {
          // Reset position within bounds (offset by center)
          positions[i * 3] = Math.random() * this.width - this.width / 2 + this.center.x; // Random X
          positions[i * 3 + 1] =
            layerIndex * this.layerHeight +
            Math.random() * this.layerHeight - this.layerHeight / 2 + this.center.y; // Random Y within layer
          positions[i * 3 + 2] = Math.random() * this.depth - this.depth / 2 + this.center.z; // Random Z
        }
      }

      particleSystem.geometry.attributes.position.needsUpdate = true;
    }
  }
}

export { WindVisualization };
