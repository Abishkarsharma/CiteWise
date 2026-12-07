import { storage } from '../core/storage.js';
import { TYPE_FIELDS, TITLE_LABELS } from '../core/utils.js';
import { showToast } from '../components/toast.js';
import { openModal, closeModal } from '../components/modal.js';
import { renderTypeGrid, renderDynamicFields, renderAuthorRows } from '../components/source-fields.js';
import { setFieldError, clearAllErrors, clearFieldError } from '../validation/form-validation.js';
import { validateReferenceData } from '../validation/reference-validation.js';
import { generateCitation } from '../citation/citation-engine.js';

let activeType = null;
let authorRows = [{ firstName: '', middleName: '', lastName: '' }];
let isOrgAuthor = false;
let editingId = null;

function renderTypeSelector() {
  renderTypeGrid(document.getElementById('type-selector'), activeType, selectType);
}

function renderAuthors() {
  renderAuthorRows(document.getElementById('author-rows'), authorRows, {
    onFieldChange: (idx, field, value) => { authorRows[idx][field] = value; updatePreview(); },
    onRemove: idx => { authorRows.splice(idx, 1); renderAuthors(); updatePreview(); }
  });
}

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

function toggleOrgAuthorUI() {
  document.getElementById('author-rows').classList.toggle('hidden', isOrgAuthor);
  document.getElementById('add-author-btn').classList.toggle('hidden', isOrgAuthor);
  document.getElementById('org-author-row').classList.toggle('hidden', !isOrgAuthor);
}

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

  form.addEventListener('input', e => {
    if (e.target.matches('input, select')) clearFieldError(e.target);
    updatePreview();
  });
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
