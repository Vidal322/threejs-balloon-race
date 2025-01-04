import * as THREE from 'three';
import { GAME_CONSTANTS } from './Constants.js';
import { GameObject } from './GameObject.js';
import { MyPowerUp } from './MyPowerUp.js';
import { MyObstacle } from './MyObstacle.js';

class MyBalloon extends GameObject {
  /**
   * Constructs a balloon
   * @param {object} config - Configuration for the balloon
   * @param {THREE.Vector3} config.position - The initial position of the balloon
   * @param {number} [config.size=1] - The size (radius) of the balloon
   * @param {THREE.Color | number | string} [config.color=0xff0000] - The color of the balloon
   * @param {boolean} [config.isPlayer=false] - Whether the balloon is player-controlled
   */
  constructor(config = {}) {
    super();
    const {
      position = new THREE.Vector3(0, 0, 0),
      size = 1,
      texture = 'scene/textures/balloon.jpg',
      isPlayer = false,
    } = config;

    this.velocity = new THREE.Vector3(0, 0, 0);
    this.size = size; // Radius of the balloon
    this.texture = texture; // Texture of the balloon
    this.position = position; // Initial position of the balloon
    this.isPlayer = isPlayer; // Whether the balloon is player-controlled
    this.inputManager = null;

    this.windSystem = null
    this.currentLayer = 0;

    this.powerupsCollected = 0;

    this.object = this.createBalloon(size, this.texture);
    this.object.position.copy(position);


    if (isPlayer) {
      this.input = { up: false, down: false};
    }
  }


  setInputManager(inputManager) {
    this.inputManager = inputManager;
  }

  setWindSystem(windSystem) {
    this.windSystem = windSystem;
  }

  /**
   * Calculates the current layer of the balloon based on its height.
   */
    calculateLayer() {
      const layerHeight = GAME_CONSTANTS.LAYER_HEIGHT; // Define the height of each layer
      this.currentLayer = Math.min(
        Math.floor(this.object.position.y / layerHeight),
        4
      );
    }




  /**
   * Creates the 3D balloon model
   * @param {number} size - The size (radius) of the balloon
   * @param {THREE.Color | number | string} color - The color of the balloon
   * @returns {THREE.Group} - A group containing the balloon and its string
   */
  
  createBalloon(size, texture) {
    const group = new THREE.Group();
  
    // Load texture for the balloon body
    const textureLoader = new THREE.TextureLoader();
    const balloonTexture = textureLoader.load(texture);
  
    // Configure texture wrapping for better mapping
    balloonTexture.wrapS = THREE.RepeatWrapping;
    balloonTexture.wrapT = THREE.RepeatWrapping;
    balloonTexture.repeat.set(1, 2);
  
    const balloonMaterial = new THREE.MeshStandardMaterial({
      map: balloonTexture, 
      roughness: 0.4,
      metalness: 0,
      side: THREE.DoubleSide, // Ensures both sides of the balloon are visible
    });
  
    // Balloon body: Teardrop shape with an open bottom
    const balloonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(size * 0.20, 0, 0),         // Opening at the bottom
      new THREE.Vector3(size * 0.4, size * 0.2, 0), // Bulging out
      new THREE.Vector3(size * 0.7, size * 0.6, 0), // Widest part of the balloon
      new THREE.Vector3(size * 0.5, size * 1, 0),   // Tapering to the top
      new THREE.Vector3(0, size * 1.2, 0)           // Top point
    ]);
  
    const points = balloonCurve.getPoints(50).map(p => new THREE.Vector2(p.x, p.y));
    const balloonGeometry = new THREE.LatheGeometry(points, 32);
    const balloonMesh = new THREE.Mesh(balloonGeometry, balloonMaterial);
    balloonMesh.scale.x = 6.0;
    balloonMesh.scale.y = 8.8;
    balloonMesh.scale.z = 6.0;
    group.add(balloonMesh);
  
    // Load basket texture
    const basketTexture = textureLoader.load('scene/textures/basket.jpg');

    // Balloon string 
    const stringLength = size * 2; 
    const stringThickness = 0.025 * size;
    const stringOffset = 0.8;
    const stringRotation = Math.PI / 26;

    const stringMaterial = new THREE.MeshStandardMaterial({
      map: basketTexture, 
      roughness: 0.6,
      metalness: 0,
      side: THREE.DoubleSide,
    });

    function createString(position, rotation) {
      const stringGeometry = new THREE.CylinderGeometry(stringThickness, stringThickness, stringLength, 8);
      const stringMesh = new THREE.Mesh(stringGeometry, stringMaterial);

      stringMesh.position.set(position.x, position.y, position.z);
      stringMesh.rotation.set(rotation.x, rotation.y, rotation.z);

      return stringMesh;
    }

    // Define positions and rotations for each string
    const stringPositions = [
      { x: -0.65, y: -stringOffset, z: 0.55 }, // String 1
      { x: 0.65, y: -stringOffset, z: 0.55 },  // String 2
      { x: -0.65, y: -stringOffset, z: -0.55 }, // String 3
      { x: 0.65, y: -stringOffset, z: -0.55 },  // String 4
    ];

    const stringRotations = [
      { x: Math.PI / 30, y: 0, z: stringRotation },  // String 1
      { x: Math.PI / 30, y: 0, z: -stringRotation }, // String 2
      { x: -Math.PI / 30, y: 0, z: stringRotation },  // String 3
      { x: -Math.PI / 30, y: 0, z: -stringRotation },  // String 4
    ];

    // Add all strings to the group
    stringPositions.forEach((position, index) => {
      const stringMesh = createString(position, stringRotations[index]);
      group.add(stringMesh);
    });

    // Basket components
    const basketGroup = new THREE.Group();
    const basketSize = size * 1; 
    const wallThickness = size * 0.1; 

    // Bottom face of the basket 
    const bottomGeometry = new THREE.BoxGeometry(
      basketSize - 2 * wallThickness,
      wallThickness,
      basketSize - 2 * wallThickness
    );
    const basketMaterial = new THREE.MeshStandardMaterial({ map: basketTexture });
    const bottomMesh = new THREE.Mesh(bottomGeometry, basketMaterial);
    bottomMesh.position.y = -size * 1.9; // Position the bottom below the string
    bottomMesh.castShadow = true;

    // Side walls
    const sideGeometry = new THREE.BoxGeometry(
      basketSize,
      basketSize,
      wallThickness
    );

    // Front wall
    const frontMesh = new THREE.Mesh(sideGeometry, basketMaterial);
    frontMesh.position.set(0, -size * 1.5, basketSize / 2 - wallThickness / 2);
    basketGroup.add(frontMesh);
  
    // Back wall
    const backMesh = new THREE.Mesh(sideGeometry, basketMaterial);
    backMesh.position.set(0, -size * 1.5, -basketSize / 2 + wallThickness / 2);
    basketGroup.add(backMesh);
  
    // Left wall
    const leftGeometry = new THREE.BoxGeometry(
      wallThickness,
      basketSize,
      basketSize
    );
    const leftMesh = new THREE.Mesh(leftGeometry, basketMaterial);
    leftMesh.position.set(-basketSize / 2 + wallThickness / 2, -size * 1.5, 0);
    basketGroup.add(leftMesh);
  
    // Right wall
    const rightMesh = new THREE.Mesh(leftGeometry, basketMaterial);
    rightMesh.position.set(basketSize / 2 - wallThickness / 2, -size * 1.5, 0);
    basketGroup.add(rightMesh);

  // Spotlight with a small angle aiming downward
    const spotlight = new THREE.SpotLight(0xffffff, 5);
    spotlight.castShadow = true;
    spotlight.position.set(0, -size * 1.5, 0); // Position above the basket
    spotlight.angle = Math.PI / 24; // Small angle for focused light
    spotlight.penumbra = 0.2; // Soft edges
    spotlight.decay = 0; // Light intensity falls off with distance
    spotlight.distance = GAME_CONSTANTS.BALLOON_Y_LIMIT + this.size;

    spotlight.target.position.set(0, -size * 2.5, 0); // Aim below the basket
    group.add(spotlight); // Add the spotlight to the group
    group.add(spotlight.target); // Add the spotlight target to the group


    basketGroup.scale.x = 1.3;
    basketGroup.scale.y = 1.3;
    basketGroup.scale.z = 1.3;
    
        // Add the basket group to the main group
    group.add(basketGroup);
  
    return group;
  }




  changePosition() {

    this.object.position.x += this.velocity.x;
    this.object.position.y += this.velocity.y;
    this.object.position.z += this.velocity.z;
    

    // Y limits
    if (this.object.position.y < (0 + 4.6 * this.size)) {
      this.object.position.y = (0 + 4.6 * this.size);
      this.velocity.y = 0;
    }
    if (this.object.position.y > GAME_CONSTANTS.BALLOON_Y_LIMIT) {
      this.object.position.y = GAME_CONSTANTS.BALLOON_Y_LIMIT;
      this.velocity.y = 0; 
        }

  }


  changeVelocity(delta) {  
    
    const input = this.inputManager.getInput();

    if (input.down) this.velocity.y -= GAME_CONSTANTS.BALLOON_ACCELERATION;
    if (input.up) this.velocity.y += GAME_CONSTANTS.BALLOON_ACCELERATION;

    const wind = this.windSystem.getWindForLayer(this.currentLayer);

    // Apply wind to the balloon's velocity
    this.velocity.x = 0;
    this.velocity.z = 0;
    this.velocity.add(wind.clone().multiplyScalar(delta));
  }

  /**
   * Updates the balloon's position and behavior
   * @param {number} delta - Time since the last frame (in seconds)
   * @param {THREE.CatmullRomCurve3} [path] - Optional path for autonomous movement
   * @param {number} [t] - Parameter `t` in [0, 1] for autonomous movement along the path
   */
  update(delta, path = null, t = 0) {
    if (this.isPlayer) {
      // Player-controlled movement

      this.calculateLayer();

      this.changeVelocity(delta);

      this.changePosition();

    } else if (path) {
      // Autonomous movement along a path
      const position = path.getPointAt(t);
      const tangent = path.getTangentAt(t).normalize();

      this.object.position.copy(position);

      // Orient the balloon to follow the path
      const up = new THREE.Vector3(0, 1, 0);
      const axis = new THREE.Vector3().crossVectors(up, tangent).normalize();
      const angle = Math.acos(up.dot(tangent));
      this.object.quaternion.setFromAxisAngle(axis, angle);
    }
  }

  /**
   * Checks if the balloon is near a specific position
   * @param {THREE.Vector3} position - The position to check
   * @param {number} [threshold=1] - Proximity threshold
   * @returns {boolean} - True if the balloon is near the position
   */
  isNear(position, threshold = 6) {
    const distance = this.object.position.distanceTo(position);
    return distance <= this.size + threshold;
  }

  
  /**
   * Handles collision with other objects
   * @param {GameObject} otherObject - The object the balloon collided with
   */
  onCollision(otherObject) {
    if (!this.isPlayer) return;
  
    if (otherObject instanceof MyPowerUp) {
      this.powerupsCollected++;
      console.log('Balloon collided with PowerUp! Power-ups collected:', this.powerupsCollected);
    } else if (otherObject instanceof MyObstacle) {
      if (this.isImmune) {
        console.log('Balloon is immune! Ignoring obstacle collision.');
        return;
      }
  
      console.log('Balloon collided with an Obstacle!');
  
      if (this.powerupsCollected > 0) {
        console.log("Still has power-ups. Using one to avoid reset.");
        this.powerupsCollected--;
      } else {
        this.eventEmitter.emit('reset-player', { balloon: this });
      }
  
      this.activateImmunity();
    }
  }
  

  /**
   * Activates 5 seconds of immunity after a collision.
   */
  activateImmunity() {
    if (this.isImmune) return;

    console.log('Balloon is now immune to obstacle collisions for 5 seconds.');
    this.isImmune = true;

    const flashInterval = 200; 
    let flashOn = true; 
    const originalMaterial = this.object.children[0].material; 
    const flashMaterial = new THREE.MeshStandardMaterial({ color: 0xffff00, emissive: 0xffff00 }); 

    const flashing = setInterval(() => {
      if (flashOn) {
        this.object.children[0].material = flashMaterial; 
      } else {
        this.object.children[0].material = originalMaterial;
      }
      flashOn = !flashOn;
    }, flashInterval);

    setTimeout(() => {
      clearInterval(flashing);
      this.isImmune = false;
      console.log('Balloon immunity expired.');

      this.object.children[0].material = originalMaterial;
    }, GAME_CONSTANTS.IMMUNITY_TIME * 1000);
  }
}



export { MyBalloon };
