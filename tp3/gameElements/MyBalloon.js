import * as THREE from 'three';
import { GAME_CONSTANTS } from '../core/Constants.js';
import { GameObject } from '../core/GameObject.js';
import { MyPowerUp } from './MyPowerUp.js';
import { MyObstacle } from './MyObstacle.js';

class MyBalloon extends GameObject {
  /**
   * Constructs a balloon object with properties for player or AI control.
   * @param {object} config - Configuration options for the balloon.
   * @param {THREE.Vector3} config.position - The initial position of the balloon.
   * @param {number} [config.size=1] - The size (radius) of the balloon.
   * @param {string} [config.texture='assets/textures/balloon.jpg'] - The texture file for the balloon.
   * @param {boolean} [config.isPlayer=false] - Indicates if the balloon is player-controlled.
   * @param {string} [config.startPosition='positionA'] - Initial starting position identifier.
   * @param {number} [config.speed=15] - Movement speed for the autonomous balloons.
   */
  constructor(config = {}) {
    super();
    const {
      startPosition = 'positionA',
      position = new THREE.Vector3(0, 3, 0),
      size = 1,
      texture = 'assets/textures/balloon.jpg',
      isPlayer = false,
      speed = 15,
    } = config;

    // Balloon properties
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.size = size; // Radius of the balloon
    this.texture = texture; // Texture of the balloon
    this.startPosition = startPosition;
    this.position = position; // Initial position of the balloon
    this.curve = null; // Curve for autonomous movement

    this.playerDefaultPosition = new THREE.Vector3(-50, 13, 15);  // Default position outside the playing area
    this.oponentDefaultPosition = new THREE.Vector3(-50, 13, -15);  // Default position outside the playing area

    this.isPlayer = isPlayer; // Whether the balloon is player-controlled
    this.inputManager = null;
    this.speed = speed; // Speed of autonomous movement
    this.elapsedTime = 0;

    // Environment interactions
    this.windSystem = null
    this.currentLayer = 0;

    this.powerupsCollected = 0;

    // Game state
    this.currentGameState = 'initial';

    // Balloon geometry
    this.object = this.createBalloonLOD(size, this.texture);
    this.object.position.copy(position);

    // Input handling
    if (isPlayer) {
      this.input = { up: false, down: false};
    }
  }

  /**
   * Sets the game state for the balloon.
   * @param {string} gameState - The current game state ('initial', 'playing', etc.).
   */
  setGameState(gameState) {
    this.currentGameState = gameState;

    if (gameState === 'playing') {
      console.log(this.isPlayer, this.startPosition);
      if (this.startPosition === "positionA") {
        this.object.position.set(-5, 3, 0);
      } else {
        this.object.position.set(5, 3, 0);
      }
      this.object.scale.set(1, 1, 1);
    } else if (gameState === 'initial') {
        this.object.scale.set(2.8, 2.8, 2.8); // Enlarge for visibility 
        if (this.isPlayer) {
            this.object.position.copy(this.playerDefaultPosition);
        }
        else {
            this.object.position.copy(this.oponentDefaultPosition);
        }
    }

    this.object.updateMatrixWorld(true);
  }

  /**
   * Assigns an input manager for player-controlled balloons.
   * @param {object} inputManager - Input manager to handle user input.
   */
  setInputManager(inputManager) {
    this.inputManager = inputManager;
  }

  /**
   * Assigns a wind system for environmental effects.
   * @param {object} windSystem - Wind system affecting the balloon's movement.
   */
  setWindSystem(windSystem) {
    this.windSystem = windSystem;
  }

  /**
   * * Determines the current layer of the balloon based on its height.
   */
  calculateLayer() {
    const layerHeight = GAME_CONSTANTS.LAYER_HEIGHT; // Define the height of each layer
    this.currentLayer = Math.min(
      Math.floor(this.object.position.y / layerHeight),
      4
    );
  }

  /**
   * Creates a Level of Detail (LOD) model for the balloon.
   * @param {number} size - The size of the balloon.
   * @param {string} texture - The texture file for the balloon.
   * @returns {THREE.LOD} - The LOD model.
   */
  createBalloonLOD(size, texture) {
      const lod = new THREE.LOD();
  
      const highQualityBalloon = this.createHighQualityModel(size, texture);
  
      const lowQualityBalloon = this.createLowQualityModel(size, texture);

      lod.addLevel(highQualityBalloon, 0);
      lod.addLevel(lowQualityBalloon, 100); 

      highQualityBalloon.visible = false;
      lowQualityBalloon.visible = false; 
  
      return lod;
  }
  
  /**
   * Creates the high-quality 3D model for the balloon.
   * @param {number} size - The size of the balloon.
   * @param {string} texture - The texture file for the balloon.
   * @returns {THREE.Group} - The high-quality model group.
   */
  createHighQualityModel(size, texture) {
    const group = new THREE.Group();
  
    const textureLoader = new THREE.TextureLoader();
    const balloonTexture = textureLoader.load(texture);
  
    // Configure texture wrapping for better mapping
    balloonTexture.wrapS = THREE.RepeatWrapping;
    balloonTexture.wrapT = THREE.RepeatWrapping;
    balloonTexture.repeat.set(1, 2);
  
    const balloonMaterial = new THREE.MeshStandardMaterial({
      map: balloonTexture, 
      roughness: 0.9,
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
    const basketTexture = textureLoader.load('assets/textures/basket.jpg');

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

    const cylinderGeometry = new THREE.CylinderGeometry(0.07 * size, 0.07 * size, size * 1.7, 16);

    // Load the metal texture
    const metalTexture = textureLoader.load('assets/textures/metal.jpg');
    
    // Configure the metal material
    const cylinderMaterial = new THREE.MeshStandardMaterial({
        roughness: 0.4, // Roughness level
        metalness: 1.0, // Fully metallic
        map: metalTexture, // Base color texture
        metalnessMap: metalTexture, // Apply the texture to control the metallic effect
        roughnessMap: metalTexture, // Apply the texture to control the roughness
    });
    
    // Create the cylinder mesh with the textured material
    const cylinderMesh = new THREE.Mesh(cylinderGeometry, cylinderMaterial);
    
    // Position the cylinder in the middle of the basket
    cylinderMesh.position.set(0, -1, 0);
    basketGroup.add(cylinderMesh);

    // Add a wide, flat cylinder on top of the existing cylinder for the flame support
    const flameSupportGeometry = new THREE.CylinderGeometry(0.2 * size, 0.2 * size, 0.15 * size, 32);

    // Reuse the metal material with the existing metal texture
    const flameSupportMesh = new THREE.Mesh(flameSupportGeometry, cylinderMaterial);

    // Position the flame support slightly above the main cylinder
    flameSupportMesh.position.set(0, -0.1, 0);

    // Add the flame support to the basket group
    basketGroup.add(flameSupportMesh);

    // Load the flame texture
    const flameTexture = textureLoader.load('assets/textures/flame.jpg');

    // Configure the flame material using the texture
    const flameMaterial = new THREE.MeshStandardMaterial({
        map: flameTexture,         // Use the flame texture for the base color
        emissive: 0xffa500,        // Emit an amber color
        emissiveMap: flameTexture, // Use the texture for the emissive effect
        emissiveIntensity: 2.0,    // Make it glow more intensely
        transparent: true,
        opacity: 0.85,             // Slightly translucent for realism
        side: THREE.DoubleSide,    // Ensure the flame is visible from both sides
    });

    // Create the flame geometry using a CatmullRomCurve3
    const flameCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),             // Base of the flame
        new THREE.Vector3(0.15 * size, 0.2 * size, 0), // Curve outward
        new THREE.Vector3(0, 0.5 * size, 0),   // Narrow to the tip
    ]);

    // Convert the curve into a series of points for the geometry
    const flamePoints = flameCurve.getPoints(50).map(p => new THREE.Vector2(p.x, p.y));

    // Create the lathe geometry from the points
    const flameGeometry = new THREE.LatheGeometry(flamePoints, 32);

    // Create the flame mesh
    const flameMesh = new THREE.Mesh(flameGeometry, flameMaterial);

    // Position the flame slightly above the flame support
    flameMesh.scale.set(4.5, 4.5, 4.5);
    flameMesh.position.set(0, -0.2, 0);

    // Add the flame to the basket group
    basketGroup.add(flameMesh);

    basketGroup.scale.x = 1.3;
    basketGroup.scale.y = 1.3;
    basketGroup.scale.z = 1.3;
    
    // Add the basket group to the main group
    group.add(basketGroup);
  
    return group;
  }
  
  /**
   * Creates the low-quality 3D model for the balloon.
   * This model is used in the Level of Detail (LOD) system to improve performance when the balloon is farther from the camera.
   * @param {number} size - The size (radius) of the balloon.
   * @param {string} texture - The texture file for the balloon.
   * @returns {THREE.Group} - A 3D group containing the low-quality model of the balloon.
   */
  createLowQualityModel(size, texture) {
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
    const basketTexture = textureLoader.load('assets/textures/basket.jpg');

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

  /**
   * Updates the balloon's position based on its velocity.
   * Ensures the balloon stays within defined Y-axis limits.
   */
  changePosition() {
    // Update position using current velocity
    this.object.position.x += this.velocity.x;
    this.object.position.y += this.velocity.y;
    this.object.position.z += this.velocity.z;
    
    // Y limits
    // Enforce lower Y-axis limit
    if (this.object.position.y < (0 + 4.6 * this.size)) {
      this.object.position.y = (0 + 4.6 * this.size);
      this.velocity.y = 0; // Stop downward movement
    }
    // Enforce upper Y-axis limit
    if (this.object.position.y > GAME_CONSTANTS.BALLOON_Y_LIMIT) {
      this.object.position.y = GAME_CONSTANTS.BALLOON_Y_LIMIT;
      this.velocity.y = 0; 
    } // Stop upward movement
  }

  /**
   * Updates the position of the balloon when it is moving autonomously along a curve.
   * Uses the elapsed time to determine the position and orientation on the curve.
   * @param {number} delta - Time since the last frame (in seconds).
   */
  changeAutonomousPosition(delta) {
    // Autonomous movement along the curve
    this.elapsedTime += delta;
    const curveLength = this.curve.getLength();
    this.currentT = (this.elapsedTime * this.speed) / curveLength;

    // Keep T in range [0, 1]
    this.currentT %= 1;

    // Get position and orientation along the curve
    const position = this.curve.getPointAt(this.currentT);
    const tangent = this.curve.getTangentAt(this.currentT);

    // Update position and rotation
    this.object.position.copy(position);
    const up = new THREE.Vector3(1, 0, 0);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(up, tangent);
    this.object.rotation.setFromQuaternion(quaternion); 
  }

  /**
   * Updates the velocity of the balloon based on player input and wind effects.
   * @param {number} delta - Time since the last frame (in seconds).
   */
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
  update(delta) {
    if (this.isPlayer) {
      // Player-controlled movement

      this.calculateLayer();

      this.changeVelocity(delta);

      this.changePosition();

    }  else if (this.curve) { 
      this.changeAutonomousPosition(delta);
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
