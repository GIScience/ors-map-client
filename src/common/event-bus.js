/**
 * Global event bus: a small emitter that provides the `$on` and `$emit`
 * methods components and plugins use.
 */
class EventEmitter {
  constructor () {
    this.listeners = new Map()
  }

  /**
   * Register a listener for an event
   * @param {String} event
   * @param {Function} callback
   * @returns {EventEmitter}
   */
  $on (event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event).push(callback)
    return this
  }

  /**
   * Emit an event, calling all its listeners with the passed arguments
   * @param {String} event
   * @param {...*} args
   * @returns {EventEmitter}
   */
  $emit (event, ...args) {
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      for (const callback of [...callbacks]) {
        callback.apply(this, args)
      }
    }
    return this
  }
}

// Create a global event bus, so all the components
// can access it to emit and capture events using EventBus
export const EventBus = new EventEmitter()
