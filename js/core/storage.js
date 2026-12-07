// Centralized storage service: every page that reads or writes references or
// settings goes through this one module instead of touching localStorage
// directly. That keeps the storage format (keys, defaults, JSON shape) in a
// single place, matching the spec's "centralized storage service" requirement.

import { generateId, nowISO } from './utils.js';

// localStorage keys CiteWise uses. Everything the app persists lives under these two.
const REFERENCES_KEY = 'citewise_references';
const SETTINGS_KEY = 'citewise_settings';

// Settings fall back to these values the first time the app runs,
// or after "Clear All Application Data" in Settings.
const DEFAULT_SETTINGS = {
  theme: 'light',
  defaultCitationStyle: 'apa7',
  defaultExportFormat: 'txt'
};

// Reads and JSON-parses a localStorage key, returning `fallback` if the key
// is missing or the stored value is corrupted/unparsable. This is what lets
// the app handle "malformed or unavailable browser storage gracefully"
// instead of crashing on bad data.
function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch {
    return fallback;
  }
}

// JSON-stringifies and writes a value to localStorage. Returns false instead
// of throwing if storage is full or disabled (e.g. private browsing).
function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// The public API every module uses to read/write references and settings.
export const storage = {
  // Returns every saved reference as an array (empty array if none yet).
  getAllReferences() {
    return readJSON(REFERENCES_KEY, []);
  },

  // Finds a single reference by its id, or null if it doesn't exist
  // (e.g. the URL's ?id= points at something already deleted).
  getReferenceById(id) {
    return this.getAllReferences().find(ref => ref.id === id) || null;
  },

  // Adds a new reference. Generates its id and createdAt/updatedAt timestamps
  // here, so callers (the Add Reference form, Citation Generator) only need
  // to pass the user-entered fields.
  addReference(reference) {
    const references = this.getAllReferences();
    const record = {
      ...reference,
      id: generateId(),
      createdAt: nowISO(),
      updatedAt: nowISO()
    };
    references.push(record);
    writeJSON(REFERENCES_KEY, references);
    return record;
  },

  // Updates an existing reference in place (used when editing). Keeps the
  // original id and createdAt, but refreshes updatedAt. Returns null if the
  // id wasn't found.
  updateReference(id, updates) {
    const references = this.getAllReferences();
    const index = references.findIndex(ref => ref.id === id);
    if (index === -1) return null;
    references[index] = { ...references[index], ...updates, id, updatedAt: nowISO() };
    writeJSON(REFERENCES_KEY, references);
    return references[index];
  },

  // Permanently removes one reference by id.
  deleteReference(id) {
    const references = this.getAllReferences().filter(ref => ref.id !== id);
    writeJSON(REFERENCES_KEY, references);
  },

  // Wipes the whole reference library (used by Settings -> Clear All Application Data).
  clearReferences() {
    writeJSON(REFERENCES_KEY, []);
  },

  // Serializes all references to a pretty-printed JSON string, for the
  // "Export All References" download in Settings/Dashboard.
  exportReferences() {
    return JSON.stringify(this.getAllReferences(), null, 2);
  },

  // Imports references from a JSON string (the file the user selects in the
  // Import References dialog). Existing references are kept unless
  // `replace: true` is passed. Any id that collides with an existing one is
  // replaced with a fresh id so nothing gets silently overwritten; entries
  // missing a title are skipped as invalid. Throws a user-facing Error for
  // invalid JSON or the wrong shape, which the UI catches and displays.
  importReferences(jsonString, { replace = false } = {}) {
    let incoming;
    try {
      incoming = JSON.parse(jsonString);
    } catch {
      throw new Error('The selected file is not valid JSON.');
    }
    if (!Array.isArray(incoming)) {
      throw new Error('Expected a JSON array of references.');
    }
    const existing = replace ? [] : this.getAllReferences();
    const existingIds = new Set(existing.map(ref => ref.id));
    let imported = 0;
    incoming.forEach(item => {
      if (!item || typeof item !== 'object' || !item.title) return;
      const id = existingIds.has(item.id) ? generateId() : (item.id || generateId());
      existing.push({ ...item, id, updatedAt: nowISO(), createdAt: item.createdAt || nowISO() });
      existingIds.add(id);
      imported++;
    });
    writeJSON(REFERENCES_KEY, existing);
    return imported;
  },

  // Returns the user's settings, filled in with defaults for anything not yet saved.
  getSettings() {
    return { ...DEFAULT_SETTINGS, ...readJSON(SETTINGS_KEY, {}) };
  },

  // Merges `updates` into the current settings and persists the result
  // (e.g. { theme: 'dark' } when the user toggles dark mode).
  saveSettings(updates) {
    const next = { ...this.getSettings(), ...updates };
    writeJSON(SETTINGS_KEY, next);
    return next;
  }
};
