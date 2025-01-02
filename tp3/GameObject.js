class GameObject {

    constructor() {
      this.object = null;
      this.eventEmitter = null;
    }
    
    /**
     * Updates the game object.
     * @param {number} delta - Time since the last frame (in seconds).
     */
    update(delta) {
      throw new Error('update() must be implemented by subclass');
    }
  
    /**
     * Checks if the object is near a specific position.
     * @param {THREE.Vector3} position - The position to check against.
     * @param {number} [threshold=1] - Proximity threshold.
     * @returns {boolean} - True if the object is near the position.
     */
    isNear(position, threshold = 1) {
      throw new Error('isNear() must be implemented by subclass');
    }

    setEventEmitter(eventEmitter) {
      this.eventEmitter = eventEmitter;
    }
  }
  
  export { GameObject };