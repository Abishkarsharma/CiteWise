// Drives the My References page (references.html): search, filter, sort,
// pagination, and the View/Copy Citation/Edit/Delete actions on each saved
// reference.

import { storage } from '../core/storage.js';
import { SOURCE_TYPES, getTypeLabel, formatAuthorsShort, formatDisplayDate, escapeHTML, debounce } from '../core/utils.js';
import { renderEmptyState } from '../components/empty-state.js';
import { showToast } from '../components/toast.js';
import { openModal, closeModal } from '../components/modal.js';
import { ICONS } from '../components/sidebar.js';
import { generateCitation } from '../citation/citation-engine.js';

// The current search/filter/sort/pagination settings. Kept in one object so
// getFilteredSorted() and renderPagination() can read/update it together.
const state = {
  search: '',
  type: '',
  year: '',
  sort: 'newest',
  page: 1,
  pageSize: 10
};

// Generates the APA citation for one reference and copies it to the
// clipboard. If the browser denies clipboard access (as happens in some
// sandboxed/automated contexts), falls back to a toast telling the user to
// select the text manually instead of failing silently.
async function copyCitation(id) {
  const ref = storage.getReferenceById(id);
  if (!ref) return;

  const allReferences = storage.getAllReferences();
  const { text } = generateCitation(ref, allReferences);

  try {
    await navigator.clipboard.writeText(text);
    showToast('Citation copied to clipboard.', 'success');
  } catch {
    showToast('Could not copy automatically. Select the text manually.', 'warning');
  }
}

// Applies the current search term, type filter, and year filter to the full
// reference list, then sorts the result according to `state.sort`. This is
// the single source of truth both the table and the pagination controls read from.
function getFilteredSorted() {
  let refs = storage.getAllReferences();

  if (state.search) {
    const term = state.search.toLowerCase();
    refs = refs.filter(ref => {
      const titleMatch = (ref.title || '').toLowerCase().includes(term);
      const authorMatch = (ref.authors || []).some(a =>
        `${a.firstName || ''} ${a.middleName || ''} ${a.lastName || ''} ${a.organization || ''}`.toLowerCase().includes(term)
      );
      return titleMatch || authorMatch;
    });
  }

  if (state.type) {
    refs = refs.filter(ref => ref.type === state.type);
  }

  if (state.year) {
    refs = refs.filter(ref => String(ref.publicationYear || '') === String(state.year));
  }

  refs = [...refs].sort((a, b) => {
    if (state.sort === 'title-asc') return (a.title || '').localeCompare(b.title || '');
    if (state.sort === 'title-desc') return (b.title || '').localeCompare(a.title || '');
    if (state.sort === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return refs;
}

// Fills the "Type" filter dropdown with all 8 reference types plus "All Types".
function renderTypeFilterOptions() {
  const select = document.getElementById('filter-type');
  select.innerHTML = `<option value="">All Types</option>` +
    SOURCE_TYPES.map(t => `<option value="${t.value}">${t.label}</option>`).join('');
}

// Renders the "Showing X-Y of Z", page-size selector, and Previous/Next
// controls below the table, and wires their click/change handlers to update
// `state` and re-render.
function renderPagination(total) {
  const container = document.getElementById('pagination');
  const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
  state.page = Math.min(state.page, totalPages);

  if (total === 0) {
    container.innerHTML = '';
    return;
  }

  const start = (state.page - 1) * state.pageSize + 1;
  const end = Math.min(state.page * state.pageSize, total);

  container.innerHTML = `
    <span class="text-helper">Showing ${start}–${end} of ${total}</span>
    <div class="row" style="gap:8px;">
      <select id="page-size-select" class="btn-sm" style="height:32px;">
        <option value="10" ${state.pageSize === 10 ? 'selected' : ''}>10 / page</option>
        <option value="25" ${state.pageSize === 25 ? 'selected' : ''}>25 / page</option>
        <option value="50" ${state.pageSize === 50 ? 'selected' : ''}>50 / page</option>
      </select>
      <button class="btn btn-secondary btn-sm" id="prev-page-btn" ${state.page <= 1 ? 'disabled' : ''}>Previous</button>
      <span class="text-helper">Page ${state.page} of ${totalPages}</span>
      <button class="btn btn-secondary btn-sm" id="next-page-btn" ${state.page >= totalPages ? 'disabled' : ''}>Next</button>
    </div>
  `;

  document.getElementById('page-size-select').addEventListener('change', e => {
    state.pageSize = Number(e.target.value);
    state.page = 1;
    render();
  });
  document.getElementById('prev-page-btn').addEventListener('click', () => {
    state.page = Math.max(1, state.page - 1);
    render();
  });
  document.getElementById('next-page-btn').addEventListener('click', () => {
    state.page = Math.min(totalPages, state.page + 1);
    render();
  });
}

// Renders the main table: filters+sorts the full list, paginates it down to
// the current page, and builds one row per reference with its View/Copy
// Citation/Edit/Delete buttons. Shows one of two different empty states -
// "no references yet at all" vs. "no results match your filters" - so the
// user understands which situation they're in.
function renderTable() {
  const container = document.getElementById('references-table');
  const all = storage.getAllReferences();
  const filtered = getFilteredSorted();

  if (all.length === 0) {
    container.innerHTML = renderEmptyState({
      icon: ICONS.references,
      title: 'No references yet',
      message: 'Start building your library by adding your first reference.',
      actionLabel: 'Add Reference',
      actionHref: 'add-reference.html'
    });
    renderPagination(0);
    return;
  }

  if (filtered.length === 0) {
    container.innerHTML = renderEmptyState({
      icon: ICONS.references,
      title: 'No matching references',
      message: 'Try a different search term or clear your filters.'
    });
    renderPagination(0);
    return;
  }

  const startIdx = (state.page - 1) * state.pageSize;
  const pageItems = filtered.slice(startIdx, startIdx + state.pageSize);

  container.innerHTML = `
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr><th>Title</th><th>Author</th><th>Type</th><th>Year</th><th>Date Added</th><th></th></tr>
        </thead>
        <tbody>
          ${pageItems.map(ref => `
            <tr>
              <td>${escapeHTML(ref.title || 'Untitled')}</td>
              <td>${escapeHTML(formatAuthorsShort(ref.authors))}</td>
              <td><span class="badge badge-info">${getTypeLabel(ref.type)}</span></td>
              <td>${escapeHTML(ref.publicationYear || '—')}</td>
              <td>${formatDisplayDate(ref.createdAt)}</td>
              <td class="row" style="gap:6px; justify-content:flex-end;">
                <button class="btn btn-sm btn-ghost" data-view="${ref.id}">View</button>
                <button class="btn btn-sm btn-ghost" data-copy="${ref.id}">Copy Citation</button>
                <button class="btn btn-sm btn-ghost" data-edit="${ref.id}">Edit</button>
                <button class="btn btn-sm btn-danger" data-delete="${ref.id}">Delete</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  container.querySelectorAll('[data-view]').forEach(btn => {
    btn.addEventListener('click', () => viewReference(btn.dataset.view));
  });
  container.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => copyCitation(btn.dataset.copy));
  });
  container.querySelectorAll('[data-edit]').forEach(btn => {
    btn.addEventListener('click', () => {
      window.location.href = `add-reference.html?id=${btn.dataset.edit}`;
    });
  });
  container.querySelectorAll('[data-delete]').forEach(btn => {
    btn.addEventListener('click', () => confirmDelete(btn.dataset.delete));
  });

  renderPagination(filtered.length);
}

// Opens a read-only modal with the reference's full details plus its
// generated APA citation, with its own Copy Citation and Edit Reference
// shortcuts in the footer.
function viewReference(id) {
  const ref = storage.getReferenceById(id);
  if (!ref) return;

  const authorsList = (ref.authors || [])
    .map(a => a.organization || `${a.firstName || ''} ${a.middleName || ''} ${a.lastName || ''}`.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('; ') || 'Unknown';

  const { html } = generateCitation(ref, storage.getAllReferences());

  openModal({
    title: escapeHTML(ref.title || 'Untitled reference'),
    bodyHTML: `
      <div class="stack">
        <div><span class="text-helper">TYPE</span><div>${getTypeLabel(ref.type)}</div></div>
        <div><span class="text-helper">AUTHOR(S)</span><div>${escapeHTML(authorsList)}</div></div>
        <div><span class="text-helper">YEAR</span><div>${escapeHTML(ref.publicationYear || '—')}</div></div>
        ${ref.url ? `<div><span class="text-helper">URL</span><div>${escapeHTML(ref.url)}</div></div>` : ''}
        <div><span class="text-helper">ADDED</span><div>${formatDisplayDate(ref.createdAt)}</div></div>
        <div>
          <span class="text-helper">APA 7 CITATION</span>
          <div class="citation-preview" style="margin-top:6px;">${html}</div>
        </div>
      </div>
    `,
    footerHTML: `
      <button class="btn btn-secondary" id="modal-copy-citation-btn">Copy Citation</button>
      <a class="btn btn-secondary" href="add-reference.html?id=${ref.id}">Edit Reference</a>
    `
  });

  document.getElementById('modal-copy-citation-btn').addEventListener('click', () => copyCitation(ref.id));
}

// Shows a "Delete reference?" confirmation naming the specific reference,
// and only actually deletes it (then re-renders the table) if the user confirms.
function confirmDelete(id) {
  const ref = storage.getReferenceById(id);
  if (!ref) return;

  openModal({
    title: 'Delete reference?',
    bodyHTML: `<p class="text-body">"${escapeHTML(ref.title || 'Untitled')}" will be permanently removed. This cannot be undone.</p>`,
    footerHTML: `
      <button class="btn btn-secondary" id="delete-cancel-btn">Cancel</button>
      <button class="btn btn-danger" id="delete-confirm-btn">Delete</button>
    `
  });
  document.getElementById('delete-cancel-btn').addEventListener('click', closeModal);
  document.getElementById('delete-confirm-btn').addEventListener('click', () => {
    storage.deleteReference(id);
    closeModal();
    showToast('Reference deleted.', 'success');
    render();
  });
}

// Thin wrapper kept so every "something changed, redraw the page" call site
// reads the same regardless of what actually needs re-rendering.
function render() {
  renderTable();
}

// Entry point for this page: builds the type-filter dropdown, wires up
// search/filter/sort inputs (search and year are debounced so typing doesn't
// re-filter on every single keystroke), then renders the initial table.
export function initReferenceList() {
  renderTypeFilterOptions();

  document.getElementById('search-input').addEventListener('input', debounce(e => {
    state.search = e.target.value.trim();
    state.page = 1;
    render();
  }, 200));

  document.getElementById('filter-type').addEventListener('change', e => {
    state.type = e.target.value;
    state.page = 1;
    render();
  });

  document.getElementById('filter-year').addEventListener('input', debounce(e => {
    state.year = e.target.value.trim();
    state.page = 1;
    render();
  }, 200));

  document.getElementById('sort-select').addEventListener('change', e => {
    state.sort = e.target.value;
    render();
  });

  render();
}

document.addEventListener('DOMContentLoaded', initReferenceList);
