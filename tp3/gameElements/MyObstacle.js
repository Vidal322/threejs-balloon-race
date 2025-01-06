import * as THREE from 'three';
import { GameObject } from '../core/GameObject.js';
import { MyBalloon } from './MyBalloon.js';
import { MyPowerUp } from './MyPowerUp.js';

class MyObstacle extends GameObject {
  /**
   * Constructs an obstacle
   * @param {object} config - Configuration for the obstacle
   * @param {THREE.Vector3} config.position - The position of the obstacle
   * @param {number} [config.size=1] - The size (scale) of the obstacle
   * @param {string} [config.type='rock'] - The type of obstacle ('rock' or 'cloud')
   * @param {string} [config.texturePath='scene/textures/rock.jpg'] - Path to the rock texture (for rocks only)
   */
  constructor(config = {}) {
    super();

    const {
      position = new THREE.Vector3(0, 0, 0),
      size = 1,
      type = 'rock', // Default to 'rock' if type is not provided
      texturePath = 'scene/textures/rock.jpg', // Default texture path
    } = config;

    this.type = type;
    this.size = size;
    this.position = position;
    this.texturePath = texturePath;

    // Clock for animation
    this.clock = new THREE.Clock();

    // Create the 3D object based on the provided type
    this.object = this.createObstacle(this.type, size, texturePath);

    // Set the position
    this.object.position.copy(position);
  }

  /**
   * Creates the 3D object for the obstacle based on its type
   * @param {string} type - The type of obstacle ('rock' or 'cloud')
   * @param {number} size - The size of the obstacle
   * @param {string} texturePath - The texture path (for rocks)
   * @returns {THREE.Object3D} - The obstacle object
   */
  createObstacle(type, size, texturePath) {
    if (type === 'rock') {
      return this.createRockWithShader(size, texturePath);
    } else if (type === 'cloud') {
      return this.createCloud(size);
    }
  }

  /**
   * Creates a rock obstacle with a shader material.
   * @param {number} size - Size of the rock.
   * @param {string} texturePath - Path to the rock texture.
   */
  createRockWithShader(size, texturePath) {
    const textureLoader = new THREE.TextureLoader();
    const rockTexture = textureLoader.load(texturePath);

    const geometry = new THREE.SphereGeometry(size, 24, 24);
    this.addSmoothIrregularities(geometry, size);

    const material = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        varying vec2 vUv;
        uniform float uTime;
        void main() {
          // Pulsating effect
          float pulse = sin(uTime) * 0.2 + 1.0;
          vec3 newPosition = position * pulse;
          vUv = uv;
          vNormal = normal;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec2 vUv;
        uniform sampler2D uTexture;
        void main() {
          // Light calculation
          vec3 light = vec3(1, 1, 1.0);
          light = normalize(light);
          float lighting = dot(normalize(vNormal), light);

          // Combine texture and lighting
          vec4 textureColor = texture2D(uTexture, vUv);
          gl_FragColor = vec4(textureColor.rgb * lighting, textureColor.a);
        }
      `,
      uniforms: {
        uTime: { value: 0.0 },
        uTexture: { value: rockTexture },
      },
    });

    const rockMesh = new THREE.Mesh(geometry, material);
    rockMesh.castShadow = true;
    rockMesh.receiveShadow = true;

    return rockMesh;
  }

  /**
   * Creates a cloud using multiple imperfect spheres
   * @param {number} size - The base size of the cloud
   * @returns {THREE.Group} - The cloud object
   */
  createCloud(size) {
    const group = new THREE.Group();

    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.8,
      roughness: 0.9,
      depthWrite: false,
    });

    for (let i = 0; i < 10; i++) {
      const sphereSize = size * (0.4 + Math.random() * 0.6);
      const geometry = new THREE.SphereGeometry(sphereSize, 16, 16);
      this.addSmoothIrregularities(geometry, sphereSize * 0.5);

      const sphere = new THREE.Mesh(geometry, material);

      sphere.position.set(
        (Math.random() - 0.5) * size * 2,
        (Math.random() - 0.5) * size * 1,
        (Math.random() - 0.5) * size * 2
      );

      group.add(sphere);
    }

    return group;
  }

  /**
   * Adds smooth irregularities to the geometry to simulate a natural rock
   * @param {THREE.BufferGeometry} geometry - The geometry to modify
   * @param {number} size - The size of the rock
   */
  addSmoothIrregularities(geometry, size) {
    const vertices = geometry.attributes.position.array;

    for (let i = 0; i < vertices.length; i += 3) {
      vertices[i] += Math.sin(vertices[i] * 0.5) * size * 0.15; // X-axis
      vertices[i + 1] += Math.cos(vertices[i + 2] * 0.5) * size * 0.15; // Y-axis
      vertices[i + 2] += Math.sin(vertices[i + 1] * 0.5) * size * 0.15; // Z-axis
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  /**
   * Updates the obstacle (e.g., for animations)
   * @param {number} delta - Time since the last frame (in seconds)
   */
  update(delta) {
    const elapsedTime = this.clock.getElapsedTime();

    if (this.type === 'rock' && this.object.material.uniforms) {
      this.object.material.uniforms.uTime.value = elapsedTime;
      this.object.rotation.y += -delta * Math.PI * 0.2;
    }

    if (this.type === 'cloud') {
      this.object.position.x += delta * 0.2; // Add slow movement for clouds
      this.object.rotation.y += delta * Math.PI * 0.05;
    }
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
