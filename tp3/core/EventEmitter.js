/**
 * A simple EventEmitter implementation for managing custom events.
 * Allows objects to subscribe to, unsubscribe from, and emit events.
 */
class EventEmitter {
  constructor() {
    this.events = {}; // Stores event listeners by event type.
  }

  /**
   * Registers a listener for a specific event.
   * @param {string} event - The event name to listen for.
   * @param {Function} listener - The callback function to invoke when the event is emitted.
   */
  on(event, listener) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(listener);
  }

  /**
   * Unregisters a specific listener for an event.
   * @param {string} event - The event name to remove the listener from.
   * @param {Function} listener - The listener function to remove.
   */
  off(event, listener) {
    if (!this.events[event]) return;
    this.events[event] = this.events[event].filter((l) => l !== listener);
  }

  /**
   * Emits an event, invoking all registered listeners for that event.
   * @param {string} event - The event name to emit.
   * @param {any} [data] - Optional data to pass to the event listeners.
   */
  emit(event, data) {
    if (!this.events[event]) return;
    this.events[event].forEach((listener) => listener(data));
  }
}

export { EventEmitter };
