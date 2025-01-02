import * as THREE from 'three';

class WindVisualization {
  constructor({
    scene,
    windSystem,
    particleCount = 500,
    width = 100,
    height = 10,
    depth = 100,
    layerHeight = 10,
    particleColor = 0xffffff,
    center = new THREE.Vector3(0, 0, 0), // Default to center at (0, 0, 0)
  }) {
    this.scene = scene;
    this.windSystem = windSystem;
    this.particleCount = particleCount;
    this.width = width;
    this.height = height;
    this.depth = depth;
    this.layerHeight = layerHeight;
    this.particleColor = particleColor;
    this.center = center;

    this.particleSystems = [];
    this.init();
  }

  init() {
    for (let i = 1; i < this.windSystem.layers.length; i++) {
      const wind = this.windSystem.getWindForLayer(i);
      const particleSystem = this.createParticleSystem(wind, i);
      this.particleSystems.push(particleSystem);
      this.scene.add(particleSystem);
    }
  }

  createParticleSystem(windDirection, layerIndex) {
    const positions = [];
    const velocities = [];
    const layerY = layerIndex * this.layerHeight;

    for (let i = 0; i < this.particleCount; i++) {
      const x = Math.random() * this.width - this.width / 2 + this.center.x;
      const y = layerY + Math.random() * this.layerHeight - this.layerHeight / 2 + this.center.y;
      const z = Math.random() * this.depth - this.depth / 2 + this.center.z;

      positions.push(x, y, z);
      velocities.push(windDirection.clone());
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3)
    );

    // Store velocities and layerIndex in the geometry's user data
    geometry.userData = { velocities, layerIndex };

    const material = new THREE.PointsMaterial({
      color: this.particleColor,
      size: 0.5,
      transparent: true,
      opacity: 0.8,
    });

    return new THREE.Points(geometry, material);
  }

  update(delta) {
    for (const particleSystem of this.particleSystems) {
      const positions = particleSystem.geometry.attributes.position.array;
      const velocities = particleSystem.geometry.userData.velocities;
      const layerIndex = particleSystem.geometry.userData.layerIndex;

      for (let i = 0; i < velocities.length; i++) {
        const velocity = velocities[i];

        // Update particle position
        positions[i * 3] += velocity.x * delta;
        positions[i * 3 + 1] += velocity.y * delta;
        positions[i * 3 + 2] += velocity.z * delta;

        // Reset particle if it moves out of bounds in the parallelepiped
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
