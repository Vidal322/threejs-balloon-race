/**
 * Base class for all game objects in the application.
 * This class defines the common properties and methods shared by all game objects,
 * such as updating the object's state and proximity checks.
 * Subclasses must implement the `update` and `isNear` methods.
 */
class GameObject {

    constructor() {
      this.object = null; // Reference to the 3D object associated with the game object.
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
    
    /**
     * Sets an event emitter for the game object.
     * @param {object} eventEmitter - The event emitter instance.
     */
    setEventEmitter(eventEmitter) {
      this.eventEmitter = eventEmitter;
    }
  }
  
  export { GameObject };