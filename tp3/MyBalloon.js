import * as THREE from 'three';

class MyBalloon {
  /**
   * Constructs a balloon
   * @param {object} config - Configuration for the balloon
   * @param {THREE.Vector3} config.position - The initial position of the balloon
   * @param {number} [config.size=1] - The size (radius) of the balloon
   * @param {THREE.Color | number | string} [config.color=0xff0000] - The color of the balloon
   * @param {boolean} [config.isPlayer=false] - Whether the balloon is player-controlled
   */
  constructor(config = {}) {
    const {
      position = new THREE.Vector3(0, 0, 0),
      size = 1,
      color = 0xff0000,
      isPlayer = false,
    } = config;

    this.size = size; // Radius of the balloon
    this.position = position; // Initial position of the balloon
    this.isPlayer = isPlayer; // Whether the balloon is player-controlled
    this.velocity = new THREE.Vector3(0,0,0); // Velocity of the balloon
    this.acceleration = 0.01; // Acceleration of the balloon
    this.object = this.createBalloon(size, color);

    this.object.position.copy(position);


    this.yLimit = 50

    if (isPlayer) {
      this.input = { up: false, down: false};
      this.setupInput();
    }
  }

  /**
   * Creates the 3D balloon model
   * @param {number} size - The size (radius) of the balloon
   * @param {THREE.Color | number | string} color - The color of the balloon
   * @returns {THREE.Group} - A group containing the balloon and its string
   */
  createBalloon(size, color) {
    const group = new THREE.Group();

    // Balloon body
    const balloonGeometry = new THREE.SphereGeometry(size, 16, 16);
    const balloonMaterial = new THREE.MeshStandardMaterial({ color });
    const balloonMesh = new THREE.Mesh(balloonGeometry, balloonMaterial);
    group.add(balloonMesh);

    // Balloon string
    const stringGeometry = new THREE.CylinderGeometry(0.05 * size, 0.05 * size, size * 3, 8);
    const stringMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });
    const stringMesh = new THREE.Mesh(stringGeometry, stringMaterial);

    // Position the string below the balloon
    stringMesh.position.y = -size * 2;
    group.add(stringMesh);

    return group;
  }

  /**
   * Sets up input listeners for a player-controlled balloon
   */
  setupInput() {
    window.addEventListener('keydown', (e) => this.onKeyChange(e, true));
    window.addEventListener('keyup', (e) => this.onKeyChange(e, false));
  }

  /**
   * Handles keyboard input
   * @param {KeyboardEvent} event - The keyboard event
   * @param {boolean} isKeyDown - Whether the key is being pressed or released
   */
  onKeyChange(event, isKeyDown) {
    switch (event.code) {
      case 'ArrowUp':
      case 'KeyW':
        this.input.up = isKeyDown;
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.input.down = isKeyDown;
        break;
    }
  }

  changePosition() {

    this.object.position.x += this.velocity.x;
    this.object.position.y += this.velocity.y;
    this.object.position.z += this.velocity.z;


    // Y limits
    if (this.object.position.y < 0) {
      this.object.position.y = 0;
      this.velocity.y = 0;
    }
    if (this.object.position.y > this.yLimit) {
      this.object.position.y = this.yLimit;
      this.velocity.y = 0; 
        }

  }


  changeVelocity() {
    if (this.input.down) this.velocity.y -= this.acceleration;
    if (this.input.up) this.velocity.y += this.acceleration;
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

      this.changeVelocity();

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
   * Adds the balloon to a THREE.Scene
   * @param {THREE.Scene} scene - The scene to add the balloon to
   */
  addToScene(scene) {
    scene.add(this.object);
  }

  /**
   * Checks if the balloon is near a specific position
   * @param {THREE.Vector3} position - The position to check
   * @param {number} [threshold=1] - Proximity threshold
   * @returns {boolean} - True if the balloon is near the position
   */
  isNear(position, threshold = 1) {
    const distance = this.object.position.distanceTo(position);
    return distance <= this.size + threshold;
  }
}

export { MyBalloon };
