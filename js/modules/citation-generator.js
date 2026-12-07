// Drives the standalone Citation Generator page (citation-generator.html):
// a lighter-weight alternative to Add Reference for generating one citation
// quickly, with the choice to copy it or save it into the library afterwards.
// Reuses the same type-selector/author-row UI as reference-form.js, so most
// of this file will look familiar if you've read that one.

import { storage } from '../core/storage.js';
import { TYPE_FIELDS, TITLE_LABELS } from '../core/utils.js';
import { showToast } from '../components/toast.js';
import { renderTypeGrid, renderDynamicFields, renderAuthorRows } from '../components/source-fields.js';
import { setFieldError, clearAllErrors, clearFieldError } from '../validation/form-validation.js';
import { validateReferenceData } from '../validation/reference-validation.js';
import { generateCitation } from '../citation/citation-engine.js';

// In-memory form state for this page (no `editingId` here - unlike
// reference-form.js, this page never edits an existing saved reference).
let activeType = null;
let authorRows = [{ firstName: '', middleName: '', lastName: '' }];
let isOrgAuthor = false;

function renderTypeSelector() {
  renderTypeGrid(document.getElementById('type-selector'), activeType, selectType);
}

function renderAuthors() {
  renderAuthorRows(document.getElementById('author-rows'), authorRows, {
    onFieldChange: (idx, field, value) => { authorRows[idx][field] = value; updatePreview(); },
    onRemove: idx => { authorRows.splice(idx, 1); renderAuthors(); updatePreview(); }
  });
}

// Called when the user picks a source type: reveals Steps 2/3 and renders
// that type's extra fields (always starting blank - there's no pre-fill here).
function selectType(type) {
  activeType = type;
  renderTypeSelector();
  document.getElementById('details-card').classList.remove('hidden');
  document.getElementById('preview-card').classList.remove('hidden');
  document.getElementById('title-label').textContent = TITLE_LABELS[type] || 'Title';
  renderDynamicFields(document.getElementById('dynamic-fields'), type, {});
  updatePreview();
}

function toggleOrgAuthorUI() {
  document.getElementById('author-rows').classList.toggle('hidden', isOrgAuthor);
  document.getElementById('add-author-btn').classList.toggle('hidden', isOrgAuthor);
  document.getElementById('org-author-row').classList.toggle('hidden', !isOrgAuthor);
}

// Reads every form field into a plain reference-shaped object (same shape
// storage.addReference() expects), used both for the live preview and for
// the final Save to Library.
function collectFormData() {
  const data = { title: document.getElementById('field-title').value.trim() };

  (TYPE_FIELDS[activeType] || []).forEach(f => {
    const el = document.getElementById(`field-${f.key}`);
    if (el) data[f.key] = el.value.trim();
  });

  data.isOrganizationAuthor = isOrgAuthor;
  if (isOrgAuthor) {
    data.organizationName = document.getElementById('org-author-name').value.trim();
    data.authors = data.organizationName ? [{ organization: data.organizationName }] : [];
  } else {
    data.authors = authorRows
      .map(r => ({ firstName: r.firstName.trim(), middleName: r.middleName.trim(), lastName: r.lastName.trim() }))
      .filter(r => r.firstName || r.middleName || r.lastName);
  }

  return data;
}

// Remembers the plain-text version of the last generated citation, so
// "Copy Citation" has something to copy without re-generating it.
let lastCitationText = '';

// Regenerates the live preview from the current form state, same approach as
// reference-form.js's updatePreview(). Also caches the plain-text citation
// for the Copy button.
function updatePreview() {
  const previewEl = document.getElementById('citation-preview');
  if (!activeType) {
    previewEl.innerHTML = '';
    lastCitationText = '';
    return;
  }

  const data = collectFormData();
  data.type = activeType;

  const allReferences = storage.getAllReferences();
  const { html, text } = generateCitation(data, [...allReferences, { ...data, id: '__preview__' }]);

  previewEl.innerHTML = html || '<span class="text-helper">Fill in the fields above to see a preview.</span>';
  lastCitationText = text;
}

// Copies the currently generated citation to the clipboard, with the same
// graceful fallback as everywhere else in the app if the browser blocks it.
async function handleCopy() {
  if (!lastCitationText) {
    showToast('Select a source type and enter some details first.', 'warning');
    return;
  }
  try {
    await navigator.clipboard.writeText(lastCitationText);
    showToast('Citation copied to clipboard.', 'success');
  } catch {
    showToast('Could not copy automatically. Select the text manually.', 'warning');
  }
}

// Same error-display logic as reference-form.js: highlights each invalid
// field and scrolls to the first one.
function showErrors(errors) {
  const form = document.getElementById('citation-form');
  clearAllErrors(form);

  Object.entries(errors).forEach(([key, message]) => {
    let el;
    if (key === 'title') el = document.getElementById('field-title');
    else if (key === 'organizationName') el = document.getElementById('org-author-name');
    else el = document.getElementById(`field-${key}`);
    if (el) setFieldError(el, message);
  });

  const firstKey = Object.keys(errors)[0];
  const firstEl = firstKey === 'title'
    ? document.getElementById('field-title')
    : document.getElementById(`field-${firstKey}`) || document.getElementById('org-author-name');
  if (firstEl) firstEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// "Save to Library" button: runs the same validation as Add Reference
// (including the duplicate check) before actually saving, so a citation
// generated here ends up as a fully valid entry in My References.
function handleSaveToLibrary() {
  if (!activeType) {
    showToast('Please select a reference type first.', 'warning');
    return;
  }

  const data = collectFormData();
  data.type = activeType;

  const fields = TYPE_FIELDS[activeType] || [];
  const allReferences = storage.getAllReferences();
  const { valid, errors } = validateReferenceData(activeType, fields, data, { allReferences });

  if (!valid) {
    showErrors(errors);
    showToast('Please fix the highlighted fields before saving.', 'danger');
    return;
  }

  storage.addReference(data);
  showToast('Saved to your reference library.', 'success');
  setTimeout(() => { window.location.href = 'references.html'; }, 500);
}

// Entry point for this page: sets up the type grid, author rows, and every
// event listener (no ?id= handling here, since this page never edits an
// existing reference).
export function initCitationGenerator() {
  const form = document.getElementById('citation-form');
  if (!form) return;

  renderTypeSelector();
  renderAuthors();
  toggleOrgAuthorUI();

  document.getElementById('add-author-btn').addEventListener('click', () => {
    authorRows.push({ firstName: '', middleName: '', lastName: '' });
    renderAuthors();
    updatePreview();
  });

  document.getElementById('org-author-toggle').addEventListener('change', e => {
    isOrgAuthor = e.target.checked;
    toggleOrgAuthorUI();
    updatePreview();
  });

  form.addEventListener('input', e => {
    if (e.target.matches('input, select')) clearFieldError(e.target);
    updatePreview();
  });

  document.getElementById('copy-citation-btn').addEventListener('click', handleCopy);
  document.getElementById('save-to-library-btn').addEventListener('click', handleSaveToLibrary);
}

document.addEventListener('DOMContentLoaded', initCitationGenerator);
