// A tiny event bus (publish/subscribe) for cross-module notifications, e.g.
// one part of a page telling another "the reference list changed, re-render
// yourself" without the two parts needing to import each other directly.

const listeners = new Map();

export const events = {
  // Registers `callback` to run whenever `event` is emitted. Returns an
  // "unsubscribe" function you can call later to stop listening.
  on(event, callback) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(callback);
    return () => listeners.get(event).delete(callback);
  },

  // Runs every callback registered for `event`, passing it `payload`.
  // Does nothing if no one is listening for that event.
  emit(event, payload) {
    if (!listeners.has(event)) return;
    listeners.get(event).forEach(callback => callback(payload));
  }
};

// Named event constants, so callers can import REFERENCES_CHANGED instead of
// retyping the string "references:changed" everywhere.
export const REFERENCES_CHANGED = 'references:changed';
export const SETTINGS_CHANGED = 'settings:changed';
