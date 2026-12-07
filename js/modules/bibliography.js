// Drives the Bibliography page (bibliography.html): pick references (all or
// by type), generate an alphabetically sorted, hanging-indented bibliography,
// then copy it or download it as a .txt file.

import { storage } from '../core/storage.js';
import { SOURCE_TYPES, getTypeLabel, formatAuthorsShort, escapeHTML } from '../core/utils.js';
import { renderEmptyState } from '../components/empty-state.js';
import { showToast } from '../components/toast.js';
import { ICONS } from '../components/sidebar.js';
import { generateCitation } from '../citation/citation-engine.js';
import { downloadTextFile } from '../export/export-text.js';

// Which reference ids are currently checked in the selection list, and the
// current type filter applied to that list (selections persist across
// filter changes - only the checklist's visible rows change).
const selectedIds = new Set();
let filterType = '';

// The name used to alphabetize a reference: the first author's surname (or
// organization name for a corporate author), or the title itself if there's
// no author at all - matching how APA7 alphabetizes reference-list entries.
function primaryAuthorName(reference) {
  const first = (reference.authors || [])[0];
  if (!first) return (reference.title || '').toLowerCase();
  return (first.organization || first.lastName || '').toLowerCase();
}

/**
 * APA 7 reference-list order: alphabetical by first author's surname (or title when
 * there's no author), never by publication date. Same author + same year falls back
 * to alphabetical-by-title, matching the a/b/c disambiguation the citation engine assigns.
 */
function compareReferencesAPA(a, b) {
  const nameA = primaryAuthorName(a);
  const nameB = primaryAuthorName(b);
  if (nameA !== nameB) return nameA.localeCompare(nameB);

  const yearA = Number(a.publicationYear) || 0;
  const yearB = Number(b.publicationYear) || 0;
  if (yearA !== yearB) return yearA - yearB;

  return (a.title || '').localeCompare(b.title || '');
}

// The references shown in the checklist right now, after the type filter
// (note: this does NOT depend on `selectedIds` - a reference stays selected
// even while it's hidden by a filter).
function getVisibleReferences() {
  const all = storage.getAllReferences();
  return filterType ? all.filter(r => r.type === filterType) : all;
}

function renderTypeFilterOptions() {
  const select = document.getElementById('bib-filter-type');
  select.innerHTML = `<option value="">All Types</option>` +
    SOURCE_TYPES.map(t => `<option value="${t.value}">${t.label}</option>`).join('');
}

// Renders the "1. Select References" checklist, with a checkbox per visible
// reference. Shows one of two empty states depending on whether the library
// is empty or just the current type filter has no matches.
function renderChecklist() {
  const container = document.getElementById('reference-checklist');
  const all = storage.getAllReferences();
  const visible = getVisibleReferences();

  if (all.length === 0) {
    container.innerHTML = renderEmptyState({
      icon: ICONS.references,
      title: 'No references yet',
      message: 'Add references to your library before generating a bibliography.',
      actionLabel: 'Add Reference',
      actionHref: 'add-reference.html'
    });
    document.getElementById('select-all-checkbox').disabled = true;
    updateSelectionCount();
    return;
  }

  document.getElementById('select-all-checkbox').disabled = false;

  if (visible.length === 0) {
    container.innerHTML = renderEmptyState({
      icon: ICONS.references,
      title: 'No references of this type',
      message: 'Try a different type filter.'
    });
    updateSelectionCount();
    return;
  }

  container.innerHTML = visible.map(ref => `
    <label class="checklist-row">
      <input type="checkbox" data-select="${ref.id}" ${selectedIds.has(ref.id) ? 'checked' : ''}>
      <span class="checklist-info">
        <span class="checklist-title">${escapeHTML(ref.title || 'Untitled')}</span>
        <span class="text-helper">${escapeHTML(formatAuthorsShort(ref.authors))} &middot; ${escapeHTML(ref.publicationYear || 'n.d.')}</span>
      </span>
      <span class="badge badge-info">${getTypeLabel(ref.type)}</span>
    </label>
  `).join('');

  container.querySelectorAll('[data-select]').forEach(cb => {
    cb.addEventListener('change', () => {
      if (cb.checked) selectedIds.add(cb.dataset.select);
      else selectedIds.delete(cb.dataset.select);
      updateSelectAllState();
      updateSelectionCount();
    });
  });

  updateSelectAllState();
  updateSelectionCount();
}

// Keeps the "Select All" checkbox in sync with the individual rows: checked
// if every visible row is selected, indeterminate (the dash state) if only
// some are, unchecked if none are.
function updateSelectAllState() {
  const visible = getVisibleReferences();
  const selectAll = document.getElementById('select-all-checkbox');
  if (visible.length === 0) {
    selectAll.checked = false;
    selectAll.indeterminate = false;
    return;
  }
  const selectedCount = visible.filter(r => selectedIds.has(r.id)).length;
  selectAll.checked = selectedCount === visible.length;
  selectAll.indeterminate = selectedCount > 0 && selectedCount < visible.length;
}

function updateSelectionCount() {
  document.getElementById('selection-count').textContent = `${selectedIds.size} selected`;
}

// "Select All" checkbox handler: selects or deselects every currently
// *visible* reference (respects the active type filter).
function handleSelectAllToggle(e) {
  const visible = getVisibleReferences();
  if (e.target.checked) {
    visible.forEach(r => selectedIds.add(r.id));
  } else {
    visible.forEach(r => selectedIds.delete(r.id));
  }
  renderChecklist();
}

// The checked references, sorted into correct APA7 bibliography order
// (ignores the type filter - "selected" is independent of what's visible).
function getSelectedSorted() {
  const all = storage.getAllReferences();
  return all.filter(r => selectedIds.has(r.id)).sort(compareReferencesAPA);
}

// "Generate Bibliography" button: builds a citation for each selected
// reference (passing the whole selection so same-author/same-year
// disambiguation works correctly), renders them as hanging-indented entries,
// and stashes the plain-text version on the output element for Copy/Download to reuse.
function generateBibliography() {
  const selected = getSelectedSorted();
  const outputEl = document.getElementById('bibliography-output');
  const actionsEl = document.getElementById('bibliography-actions');

  if (selected.length === 0) {
    showToast('Select at least one reference first.', 'warning');
    return;
  }

  const allReferences = storage.getAllReferences();
  const entries = selected.map(ref => generateCitation(ref, allReferences));

  outputEl.innerHTML = entries.map(e => `<p class="citation-preview">${e.html}</p>`).join('');
  actionsEl.classList.remove('hidden');
  outputEl.dataset.plainText = entries.map(e => e.text).join('\n\n');
}

// Copies the full generated bibliography (plain text) to the clipboard.
async function copyBibliography() {
  const text = document.getElementById('bibliography-output').dataset.plainText || '';
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    showToast('Bibliography copied to clipboard.', 'success');
  } catch {
    showToast('Could not copy automatically. Select the text manually.', 'warning');
  }
}

// Downloads the generated bibliography as a plain .txt file.
function downloadBibliography() {
  const text = document.getElementById('bibliography-output').dataset.plainText || '';
  if (!text) return;
  downloadTextFile('bibliography.txt', text);
  showToast('Bibliography downloaded.', 'success');
}

// Entry point for this page: builds the type filter and the checklist, then
// wires up every button/checkbox.
export function initBibliography() {
  const root = document.getElementById('reference-checklist');
  if (!root) return;

  renderTypeFilterOptions();
  renderChecklist();

  document.getElementById('bib-filter-type').addEventListener('change', e => {
    filterType = e.target.value;
    renderChecklist();
  });

  document.getElementById('select-all-checkbox').addEventListener('change', handleSelectAllToggle);
  document.getElementById('generate-bibliography-btn').addEventListener('click', generateBibliography);
  document.getElementById('copy-bibliography-btn').addEventListener('click', copyBibliography);
  document.getElementById('download-bibliography-btn').addEventListener('click', downloadBibliography);
}

document.addEventListener('DOMContentLoaded', initBibliography);
