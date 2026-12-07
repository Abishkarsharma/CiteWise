// Drives the Add Reference page (add-reference.html), which is also reused
// for editing an existing reference (add-reference.html?id=...). Handles:
// Step 1 (pick a source type), Step 2 (fill in title/authors/type-specific
// fields), Step 3 (live APA 7 citation preview), and Save/Reset/Cancel.

import { storage } from '../core/storage.js';
import { TYPE_FIELDS, TITLE_LABELS } from '../core/utils.js';
import { showToast } from '../components/toast.js';
import { openModal, closeModal } from '../components/modal.js';
import { renderTypeGrid, renderDynamicFields, renderAuthorRows } from '../components/source-fields.js';
import { setFieldError, clearAllErrors, clearFieldError } from '../validation/form-validation.js';
import { validateReferenceData } from '../validation/reference-validation.js';
import { generateCitation } from '../citation/citation-engine.js';

// This module's in-memory form state. `editingId` is null when adding a new
// reference, or the reference's id when loadForEdit() has pre-filled the form.
let activeType = null;
let authorRows = [{ firstName: '', middleName: '', lastName: '' }];
let isOrgAuthor = false;
let editingId = null;

// Re-draws the type-selector cards (highlighting whichever type is active).
function renderTypeSelector() {
  renderTypeGrid(document.getElementById('type-selector'), activeType, selectType);
}

// Re-draws the author rows, wiring each row's inputs back into `authorRows`
// and re-running the live preview whenever an author field changes.
function renderAuthors() {
  renderAuthorRows(document.getElementById('author-rows'), authorRows, {
    onFieldChange: (idx, field, value) => { authorRows[idx][field] = value; updatePreview(); },
    onRemove: idx => { authorRows.splice(idx, 1); renderAuthors(); updatePreview(); }
  });
}

// Called when the user clicks a type card (or loadForEdit() picks one for
// them). Reveals Steps 2/3, updates the "Title" field's label for this type
// (e.g. "Book Title"), renders that type's extra fields, and refreshes the preview.
function selectType(type, existingData = {}) {
  activeType = type;
  renderTypeSelector();
  document.getElementById('details-card').classList.remove('hidden');
  document.getElementById('preview-card').classList.remove('hidden');
  document.getElementById('actions-card').classList.remove('hidden');
  document.getElementById('title-label').textContent = TITLE_LABELS[type] || 'Title';
  renderDynamicFields(document.getElementById('dynamic-fields'), type, existingData);
  updatePreview();
}

// Regenerates the "3. Citation Preview" box from whatever is currently typed
// into the form - runs on every keystroke/change so the preview is always
// live. Builds a temporary reference object from the form (without saving
// it) and runs it through the same citation engine used everywhere else, so
// the preview exactly matches what will be saved.
function updatePreview() {
  const previewEl = document.getElementById('citation-preview');
  if (!activeType) {
    previewEl.innerHTML = '';
    return;
  }

  const data = collectFormData();
  data.type = activeType;

  const otherReferences = storage.getAllReferences().filter(r => r.id !== editingId);
  const { html } = generateCitation(data, [...otherReferences, { ...data, id: editingId || '__preview__' }]);

  previewEl.innerHTML = html || '<span class="text-helper">Fill in the fields above to see a preview.</span>';
}

// Shows/hides the individual author rows vs. the single organization-name
// field, depending on the "organizational author" checkbox.
function toggleOrgAuthorUI() {
  document.getElementById('author-rows').classList.toggle('hidden', isOrgAuthor);
  document.getElementById('add-author-btn').classList.toggle('hidden', isOrgAuthor);
  document.getElementById('org-author-row').classList.toggle('hidden', !isOrgAuthor);
}

// Reads every form field into a plain reference object, ready to be
// validated and/or saved. Builds the `authors` array either from the
// organization-name field or from the repeatable author rows (blank rows
// are dropped, since an all-empty row means "no author entered here").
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

// Displays the validation errors returned by validateReferenceData() next to
// their matching fields, then scrolls to the first one so the user notices
// it even if it's off-screen.
function showErrors(errors) {
  const form = document.getElementById('reference-form');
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

// Form submit handler: validates the collected data (including the
// duplicate-reference check), and if valid either updates the existing
// reference (edit mode) or adds a new one, then redirects to My References.
function handleSubmit(event) {
  event.preventDefault();

  if (!activeType) {
    showToast('Please select a reference type first.', 'warning');
    return;
  }

  const data = collectFormData();
  data.type = activeType;

  const fields = TYPE_FIELDS[activeType] || [];
  const allReferences = storage.getAllReferences();
  const { valid, errors } = validateReferenceData(activeType, fields, data, { excludeId: editingId, allReferences });

  if (!valid) {
    showErrors(errors);
    showToast('Please fix the highlighted fields.', 'danger');
    return;
  }

  if (editingId) {
    storage.updateReference(editingId, data);
    showToast('Reference updated.', 'success');
  } else {
    storage.addReference(data);
    showToast('Reference saved.', 'success');
  }

  setTimeout(() => { window.location.href = 'references.html'; }, 500);
}

// Clears the whole form back to its initial, empty state (used after the
// user confirms "Reset form?").
function resetFormState() {
  activeType = null;
  authorRows = [{ firstName: '', middleName: '', lastName: '' }];
  isOrgAuthor = false;
  editingId = null;

  document.getElementById('field-title').value = '';
  document.getElementById('org-author-toggle').checked = false;
  document.getElementById('org-author-name').value = '';
  document.getElementById('details-card').classList.add('hidden');
  document.getElementById('preview-card').classList.add('hidden');
  document.getElementById('actions-card').classList.add('hidden');
  document.getElementById('save-btn').textContent = 'Save Reference';
  document.getElementById('citation-preview').innerHTML = '';

  renderTypeSelector();
  renderAuthors();
  toggleOrgAuthorUI();
  clearAllErrors(document.getElementById('reference-form'));
}

// Shows the "Reset form?" confirmation modal before actually clearing anything.
function handleReset() {
  openModal({
    title: 'Reset form?',
    bodyHTML: `<p class="text-body">All entered fields will be cleared. This cannot be undone.</p>`,
    footerHTML: `
      <button class="btn btn-secondary" id="reset-cancel-btn">Cancel</button>
      <button class="btn btn-danger" id="reset-confirm-btn">Reset</button>
    `
  });
  document.getElementById('reset-cancel-btn').addEventListener('click', closeModal);
  document.getElementById('reset-confirm-btn').addEventListener('click', () => {
    closeModal();
    resetFormState();
  });
}

// Loads an existing reference into the form for editing (triggered by
// add-reference.html?id=...). Pre-selects its type, fills in every field
// including the author rows or organization name, and relabels the page as
// "Edit Reference" with an "Update Reference" button instead of "Save Reference".
function loadForEdit(id) {
  const ref = storage.getReferenceById(id);
  if (!ref) {
    showToast('Reference not found.', 'danger');
    window.location.href = 'references.html';
    return;
  }

  editingId = id;

  const headerTitle = document.querySelector('#header-root h1');
  if (headerTitle) headerTitle.textContent = 'Edit Reference';
  document.title = 'Edit Reference · CiteWise';

  selectType(ref.type, ref);
  document.getElementById('field-title').value = ref.title || '';

  if (ref.authors && ref.authors[0] && ref.authors[0].organization) {
    isOrgAuthor = true;
    document.getElementById('org-author-toggle').checked = true;
    document.getElementById('org-author-name').value = ref.authors[0].organization;
  } else if (ref.authors && ref.authors.length) {
    authorRows = ref.authors.map(a => ({
      firstName: a.firstName || '',
      middleName: a.middleName || '',
      lastName: a.lastName || ''
    }));
  }

  toggleOrgAuthorUI();
  renderAuthors();
  document.getElementById('save-btn').textContent = 'Update Reference';
  updatePreview();
}

// Entry point for this page: sets up the type grid, author rows, and every
// event listener, then checks the URL for ?id=... to decide whether this is
// a fresh "Add Reference" or an "Edit Reference" session.
export function initReferenceForm() {
  const form = document.getElementById('reference-form');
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

  // Clears a field's error as soon as the user edits it, and keeps the
  // citation preview live on every keystroke.
  form.addEventListener('input', e => {
    if (e.target.matches('input, select')) clearFieldError(e.target);
    updatePreview();
  });
  // <select> elements (like Thesis Type) fire 'change' instead of 'input'.
  form.addEventListener('change', e => {
    if (e.target.matches('select')) updatePreview();
  });

  form.addEventListener('submit', handleSubmit);
  document.getElementById('reset-btn').addEventListener('click', handleReset);
  document.getElementById('cancel-btn').addEventListener('click', () => {
    window.location.href = 'references.html';
  });

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (id) loadForEdit(id);
}

document.addEventListener('DOMContentLoaded', initReferenceForm);
