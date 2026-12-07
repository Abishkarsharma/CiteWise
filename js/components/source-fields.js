// Shared UI-building blocks for entering a reference's source details.
// Both Add Reference (reference-form.js) and Citation Generator
// (citation-generator.js) use these same functions, so the type-selector
// grid, the dynamic per-type fields, and the author-rows list only need to
// be built and fixed in one place.

import { SOURCE_TYPES, TYPE_FIELDS, escapeHTML } from '../core/utils.js';
import { ICONS } from './sidebar.js';

// One icon per reference type, shown on its type-selector card.
export const TYPE_ICONS = {
  book: ICONS.references,
  journal: ICONS.citation,
  website: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  conference: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3h18M4 3v12a1 1 0 0 0 1 1h5l-1 5h6l-1-5h5a1 1 0 0 0 1-1V3"/></svg>',
  newspaper: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h12v14a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2V4z"/><path d="M18 8h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2"/><line x1="7" y1="8" x2="13" y2="8"/><line x1="7" y1="12" x2="13" y2="12"/><line x1="7" y1="16" x2="11" y2="16"/></svg>',
  magazine: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
  report: ICONS.bibliography,
  thesis: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/></svg>'
};

// Like escapeHTML, but also escapes double quotes so the result is safe to
// place inside an HTML attribute (e.g. value="...") without breaking out of it.
function escapeAttr(value) {
  return escapeHTML(value).replace(/"/g, '&quot;');
}

// Renders the "1. Select Reference Type" grid of clickable cards into
// `container`, highlighting `activeType`. Calls `onSelect(type)` when the
// user clicks a card.
export function renderTypeGrid(container, activeType, onSelect) {
  container.innerHTML = SOURCE_TYPES.map(t => `
    <button type="button" class="type-card${t.value === activeType ? ' active' : ''}" data-type="${t.value}">
      ${TYPE_ICONS[t.value] || ''}
      <span class="type-card-label">${t.label}</span>
    </button>
  `).join('');

  container.querySelectorAll('[data-type]').forEach(btn => {
    btn.addEventListener('click', () => onSelect(btn.dataset.type));
  });
}

// Builds the HTML for one dynamic field, based on its definition in
// TYPE_FIELDS (utils.js): a <select> for "select" fields, otherwise a text
// input with the right HTML input `type` (number/url/date/text).
// `value` pre-fills it when editing an existing reference.
function renderFieldHTML(field, value = '') {
  const label = field.optionalLabel ? `${field.label} (optional)` : field.label;

  if (field.type === 'select') {
    return `
      <div class="form-field">
        <label for="field-${field.key}">${label}</label>
        <select id="field-${field.key}" name="${field.key}">
          <option value="">Select...</option>
          ${field.options.map(opt => `<option value="${escapeAttr(opt)}" ${value === opt ? 'selected' : ''}>${escapeHTML(opt)}</option>`).join('')}
        </select>
      </div>`;
  }

  const inputType = field.type === 'number' ? 'number' : field.type === 'url' ? 'url' : field.type === 'date' ? 'date' : 'text';
  return `
    <div class="form-field">
      <label for="field-${field.key}">${label}</label>
      <input id="field-${field.key}" name="${field.key}" type="${inputType}" value="${escapeAttr(value || '')}" ${field.placeholder ? `placeholder="${escapeAttr(field.placeholder)}"` : ''}>
    </div>`;
}

// Renders the "Source Details" fields for the given reference `type` into
// `container`, using TYPE_FIELDS to decide which fields to show. This is
// what makes the form change (e.g. "Journal Name" vs "Publisher") when the
// user picks a different type.
export function renderDynamicFields(container, type, existingData = {}) {
  const fields = TYPE_FIELDS[type] || [];
  container.innerHTML = fields.map(f => renderFieldHTML(f, existingData[f.key])).join('');
}

// Renders the repeatable "Author(s)" rows (First/Middle/Last Name + remove
// button) into `container`. The caller owns the actual `authorRows` array;
// this function only renders it and wires events back through the callbacks:
// - onFieldChange(index, field, value): fires on every keystroke in a row
// - onRemove(index): fires when that row's remove button is clicked
export function renderAuthorRows(container, authorRows, { onFieldChange, onRemove }) {
  container.innerHTML = authorRows.map((row, idx) => `
    <div class="author-row" data-index="${idx}">
      <input type="text" placeholder="First Name" data-author-field="firstName" value="${escapeAttr(row.firstName)}">
      <input type="text" placeholder="Middle Name (optional)" data-author-field="middleName" value="${escapeAttr(row.middleName)}">
      <input type="text" placeholder="Last Name" data-author-field="lastName" value="${escapeAttr(row.lastName)}">
      <button type="button" class="btn btn-icon btn-ghost" data-remove-author="${idx}" aria-label="Remove author">${ICONS.close}</button>
    </div>
  `).join('');

  container.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', () => {
      const idx = Number(input.closest('[data-index]').dataset.index);
      onFieldChange(idx, input.dataset.authorField, input.value);
    });
  });

  container.querySelectorAll('[data-remove-author]').forEach(btn => {
    btn.addEventListener('click', () => onRemove(Number(btn.dataset.removeAuthor)));
  });
}
