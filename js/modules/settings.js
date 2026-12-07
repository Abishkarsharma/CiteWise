// Drives the Settings page (settings.html): theme toggle, default
// citation-style/export-format preferences, exporting/importing the whole
// reference library as JSON, and the confirmed "clear all data" action.

import { storage } from '../core/storage.js';
import { showToast } from '../components/toast.js';
import { openModal, closeModal } from '../components/modal.js';
import { downloadTextFile } from '../export/export-text.js';

// Applies the chosen theme instantly (no page reload needed) and saves it,
// so app.js's applyTheme() picks it up on every future page load too.
function handleThemeChange(e) {
  const theme = e.target.value;
  storage.saveSettings({ theme });
  document.documentElement.dataset.theme = theme;
  showToast(`Switched to ${theme} theme.`, 'success');
}

// Saves the user's preferred default citation style (only "apa7" is
// selectable for now - the other options are disabled placeholders for future styles).
function handleCitationStyleChange(e) {
  storage.saveSettings({ defaultCitationStyle: e.target.value });
  showToast('Default citation style updated.', 'success');
}

// Saves the user's preferred default bibliography export format.
function handleExportFormatChange(e) {
  storage.saveSettings({ defaultExportFormat: e.target.value });
  showToast('Default export format updated.', 'success');
}

// Downloads every saved reference as a single JSON file (a full backup the
// user can later restore with Import References, here or in another browser).
function handleExportReferences() {
  const count = storage.getAllReferences().length;
  if (count === 0) {
    showToast('You have no references to export yet.', 'warning');
    return;
  }
  downloadTextFile('citewise-references-export.json', storage.exportReferences());
  showToast('References exported.', 'success');
}

// Opens the Import References dialog and validates the chosen file (must
// exist, must be .json, must be under 2MB) before handing its contents to
// storage.importReferences(). Existing references are always kept, not replaced.
function handleImportReferences() {
  openModal({
    title: 'Import References',
    bodyHTML: `
      <div class="stack">
        <p class="text-body">Select a CiteWise JSON export file to import. Your existing references will be kept.</p>
        <input type="file" accept="application/json,.json" id="settings-import-file-input">
        <p class="text-helper" id="settings-import-error" style="color:var(--color-danger);"></p>
      </div>
    `,
    footerHTML: `
      <button class="btn btn-secondary" id="settings-import-cancel-btn">Cancel</button>
      <button class="btn btn-primary" id="settings-import-confirm-btn">Import</button>
    `
  });

  document.getElementById('settings-import-cancel-btn').addEventListener('click', closeModal);

  document.getElementById('settings-import-confirm-btn').addEventListener('click', async () => {
    const input = document.getElementById('settings-import-file-input');
    const errorEl = document.getElementById('settings-import-error');
    const file = input.files[0];

    if (!file) {
      errorEl.textContent = 'Please choose a file first.';
      return;
    }
    if (!file.name.toLowerCase().endsWith('.json')) {
      errorEl.textContent = 'Only .json files are supported.';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      errorEl.textContent = 'File is too large (max 2MB).';
      return;
    }

    try {
      const text = await file.text();
      const count = storage.importReferences(text);
      closeModal();
      showToast(`Imported ${count} reference${count === 1 ? '' : 's'}.`, 'success');
      renderStorageInfo();
    } catch (err) {
      errorEl.textContent = err.message || 'Could not import this file.';
    }
  });
}

// The "Danger Zone" action: shows a confirmation naming exactly what will be
// lost, and only wipes references + settings (resetting the on-screen
// controls back to their defaults) if the user explicitly confirms.
function handleClearData() {
  openModal({
    title: 'Clear all application data?',
    bodyHTML: `<p class="text-body">This will permanently delete every reference in your library and reset your settings to their defaults. This cannot be undone.</p>`,
    footerHTML: `
      <button class="btn btn-secondary" id="clear-cancel-btn">Cancel</button>
      <button class="btn btn-danger" id="clear-confirm-btn">Clear Everything</button>
    `
  });

  document.getElementById('clear-cancel-btn').addEventListener('click', closeModal);
  document.getElementById('clear-confirm-btn').addEventListener('click', () => {
    storage.clearReferences();
    localStorage.removeItem('citewise_settings');
    closeModal();
    showToast('All application data has been cleared.', 'success');

    document.getElementById('theme-select').value = 'light';
    document.getElementById('citation-style-select').value = 'apa7';
    document.getElementById('export-format-select').value = 'txt';
    document.documentElement.dataset.theme = 'light';
    renderStorageInfo();
  });
}

// Updates the "X references currently stored in this browser" line under
// "Your Data" - called on load and again after any import/clear.
function renderStorageInfo() {
  const count = storage.getAllReferences().length;
  document.getElementById('storage-info').textContent =
    `${count} reference${count === 1 ? '' : 's'} currently stored in this browser.`;
}

// Entry point for this page: pre-fills every control with the saved
// settings, then wires up each one's change/click handler.
export function initSettings() {
  const themeSelect = document.getElementById('theme-select');
  if (!themeSelect) return;

  const settings = storage.getSettings();
  themeSelect.value = settings.theme;
  document.getElementById('citation-style-select').value = settings.defaultCitationStyle;
  document.getElementById('export-format-select').value = settings.defaultExportFormat;

  themeSelect.addEventListener('change', handleThemeChange);
  document.getElementById('citation-style-select').addEventListener('change', handleCitationStyleChange);
  document.getElementById('export-format-select').addEventListener('change', handleExportFormatChange);
  document.getElementById('export-references-btn').addEventListener('click', handleExportReferences);
  document.getElementById('import-references-btn').addEventListener('click', handleImportReferences);
  document.getElementById('clear-data-btn').addEventListener('click', handleClearData);

  renderStorageInfo();
}

document.addEventListener('DOMContentLoaded', initSettings);
