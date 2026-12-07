const listeners = new Map();

export const events = {
  on(event, callback) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(callback);
    return () => listeners.get(event).delete(callback);
  },

  emit(event, payload) {
    if (!listeners.has(event)) return;
    listeners.get(event).forEach(callback => callback(payload));
  }
};

export const REFERENCES_CHANGED = 'references:changed';
export const SETTINGS_CHANGED = 'settings:changed';
