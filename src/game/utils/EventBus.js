/**
 * EventBus.js — Singleton event bridge between Phaser scenes and React.
 *
 * Both plain .js files (Phaser scenes) and .jsx files (React components)
 * can import this. It is a plain JS object — no class, no npm dependency.
 *
 * EVENTS (Phaser → React unless marked):
 *   'player:enter-building'   data: { buildingId: string }
 *   'player:exit-building'    data: {}
 *   'player:near-vehicle'     data: { vehicleType: string, vehicleId: string }
 *   'player:enter-vehicle'    data: { vehicleType: string }
 *   'player:exit-vehicle'     data: {}
 *   'player:near-signpost'    data: { buildingId: string, label: string }
 *   'player:leave-signpost'   data: {}
 *   'world:day-start'         data: {}
 *   'world:night-start'       data: {}
 *   'react:toggle-day-night'  data: {}  (React → Phaser)
 *   'react:close-book'        data: {}  (React → Phaser, re-enables input)
 *   'game:ready'              data: {}  (Phaser signals React it is loaded)
 */
export const EventBus = {
  _listeners: {},

  /**
   * Subscribe to an event.
   * Returns a cleanup function: call it to unsubscribe.
   */
  on(event, callback) {
    if (!this._listeners[event]) {
      this._listeners[event] = [];
    }
    this._listeners[event].push(callback);
    return () => this.off(event, callback);
  },

  /** Unsubscribe a specific callback from an event. */
  off(event, callback) {
    if (!this._listeners[event]) return;
    this._listeners[event] = this._listeners[event].filter(
      (cb) => cb !== callback
    );
  },

  /** Emit an event to all subscribers. */
  emit(event, data) {
    if (!this._listeners[event]) return;
    this._listeners[event].forEach((cb) => cb(data));
  },

  /** Subscribe once — auto-unsubscribes after first emit. */
  once(event, callback) {
    const wrapper = (data) => {
      callback(data);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
  },
};

export default EventBus;
