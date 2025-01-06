/**
 * InputManager handles keyboard input for the application.
 * It tracks the state of specific keys (e.g., ArrowUp, ArrowDown, W, S)
 * and provides a simple interface for querying the current input state.
 */
class InputManager {
    constructor() {
      this.keys = {
        up: false, // Tracks whether the "up" key is pressed
        down: false // Tracks whether the "down" key is pressed
      };
  
      this.setupListeners();
    }
  
    /**
     * Sets up keyboard event listeners
     */
    setupListeners() {
      window.addEventListener('keydown', (event) => this.onKeyChange(event, true));
      window.addEventListener('keyup', (event) => this.onKeyChange(event, false));
    }
  
    /**
     * Updates key states when a key is pressed or released
     * @param {KeyboardEvent} event - The keyboard event
     * @param {boolean} isKeyDown - Whether the key is being pressed or released
     */
    onKeyChange(event, isKeyDown) {
      switch (event.code) {
        case 'ArrowUp':
        case 'KeyW':
          this.keys.up = isKeyDown;
          break;
        case 'ArrowDown':
        case 'KeyS':
          this.keys.down = isKeyDown;
          break;
        }
    }
  
    /**
     * Gets the current state of the keys
     * @returns {object} - The current key states
     */
    getInput() {
      return { ...this.keys };
    }
  }
  
  export { InputManager };
  