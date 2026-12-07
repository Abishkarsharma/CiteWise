import { generateId, nowISO } from './utils.js';

const REFERENCES_KEY = 'citewise_references';
const SETTINGS_KEY = 'citewise_settings';

const DEFAULT_SETTINGS = {
  theme: 'light',
  defaultCitationStyle: 'apa7',
  defaultExportFormat: 'txt'
};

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

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const storage = {
  getAllReferences() {
    return readJSON(REFERENCES_KEY, []);
  },

  getReferenceById(id) {
    return this.getAllReferences().find(ref => ref.id === id) || null;
  },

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

  updateReference(id, updates) {
    const references = this.getAllReferences();
    const index = references.findIndex(ref => ref.id === id);
    if (index === -1) return null;
    references[index] = { ...references[index], ...updates, id, updatedAt: nowISO() };
    writeJSON(REFERENCES_KEY, references);
    return references[index];
  },

  deleteReference(id) {
    const references = this.getAllReferences().filter(ref => ref.id !== id);
    writeJSON(REFERENCES_KEY, references);
  },

  clearReferences() {
    writeJSON(REFERENCES_KEY, []);
  },

  exportReferences() {
    return JSON.stringify(this.getAllReferences(), null, 2);
  },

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

  getSettings() {
    return { ...DEFAULT_SETTINGS, ...readJSON(SETTINGS_KEY, {}) };
  },

  saveSettings(updates) {
    const next = { ...this.getSettings(), ...updates };
    writeJSON(SETTINGS_KEY, next);
    return next;
  }
};
