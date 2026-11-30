/**
 * Global event bus: a small emitter that provides the `$on`, `$once`, `$off`
 * and `$emit` methods components and plugins use.
 */
class EventEmitter {
  constructor () {
    this.listeners = new Map()
  }

  /**
   * Register a listener for one or more events
   * @param {String|Array} event
   * @param {Function} callback
   * @returns {EventEmitter}
   */
  $on (event, callback) {
    if (Array.isArray(event)) {
      event.forEach((e) => this.$on(e, callback))
      return this
    }
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event).push(callback)
    return this
  }

  /**
   * Register a listener that is removed after its first call
   * @param {String} event
   * @param {Function} callback
   * @returns {EventEmitter}
   */
  $once (event, callback) {
    const wrapper = (...args) => {
      this.$off(event, wrapper)
      callback.apply(this, args)
    }
    wrapper.originalCallback = callback
    return this.$on(event, wrapper)
  }

  /**
   * Remove listeners.
   * - no arguments: remove all listeners
   * - only event: remove all listeners of that event
   * - event and callback: remove only that listener
   * @param {String|Array} [event]
   * @param {Function} [callback]
   * @returns {EventEmitter}
   */
  $off (event, callback) {
    if (event === undefined) {
      this.listeners.clear()
      return this
    }
    if (Array.isArray(event)) {
      event.forEach((e) => this.$off(e, callback))
      return this
    }
    if (callback === undefined) {
      this.listeners.delete(event)
      return this
    }
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      const remaining = callbacks.filter((cb) => cb !== callback && cb.originalCallback !== callback)
      if (remaining.length > 0) {
        this.listeners.set(event, remaining)
      } else {
        this.listeners.delete(event)
      }
    }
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
      // copy the list, so that listeners removed while emitting don't affect this loop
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
