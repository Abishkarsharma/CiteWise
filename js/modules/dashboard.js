// Drives the Dashboard page (index.html): the welcome date, the 4 stat
// cards, the Recent References table, the Reference Activity summary, and
// the Import References quick action. Everything here is computed live from
// storage.getAllReferences() - nothing is hardcoded or faked.

import { storage } from '../core/storage.js';
import { formatDisplayDate, formatToday, getTypeLabel, formatAuthorsShort, escapeHTML } from '../core/utils.js';
import { renderEmptyState } from '../components/empty-state.js';
import { showToast } from '../components/toast.js';
import { openModal, closeModal } from '../components/modal.js';
import { ICONS } from '../components/sidebar.js';

// Counts references by type for the 4 stat cards (Total/Books/Journals/Websites).
function computeStats(references) {
  return {
    total: references.length,
    books: references.filter(r => r.type === 'book').length,
    journals: references.filter(r => r.type === 'journal').length,
    websites: references.filter(r => r.type === 'website').length
  };
}

// Writes the computed stats into the 4 stat-card elements.
function renderStats(stats) {
  document.getElementById('stat-total').textContent = stats.total;
  document.getElementById('stat-books').textContent = stats.books;
  document.getElementById('stat-journals').textContent = stats.journals;
  document.getElementById('stat-websites').textContent = stats.websites;
}

// Shows the 5 most recently added references as a table, or an empty state
// if there are none yet. Each row has a "View" button that opens the details modal.
function renderRecent(references) {
  const container = document.getElementById('recent-references');

  if (references.length === 0) {
    container.innerHTML = renderEmptyState({
      icon: ICONS.references,
      title: 'No references yet',
      message: 'Add your first reference to see it appear here.',
      actionLabel: 'Add Reference',
      actionHref: 'add-reference.html'
    });
    return;
  }

  const recent = [...references]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  container.innerHTML = `
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr><th>Title</th><th>Author</th><th>Year</th><th>Type</th><th>Style</th><th></th></tr>
        </thead>
        <tbody>
          ${recent.map(ref => `
            <tr>
              <td>${escapeHTML(ref.title || 'Untitled')}</td>
              <td>${escapeHTML(formatAuthorsShort(ref.authors))}</td>
              <td>${escapeHTML(ref.publicationYear || '—')}</td>
              <td><span class="badge badge-info">${getTypeLabel(ref.type)}</span></td>
              <td>APA 7</td>
              <td><button class="btn btn-sm btn-ghost" data-view="${ref.id}">View</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  container.querySelectorAll('[data-view]').forEach(btn => {
    btn.addEventListener('click', () => viewReference(btn.dataset.view));
  });
}

// Opens a read-only modal showing one reference's details (type, authors,
// year, URL, date added). Used by the "View" button on Recent References.
function viewReference(id) {
  const ref = storage.getReferenceById(id);
  if (!ref) return;

  const authorsList = (ref.authors || [])
    .map(a => a.organization || `${a.firstName || ''} ${a.middleName || ''} ${a.lastName || ''}`.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('; ') || 'Unknown';

  openModal({
    title: escapeHTML(ref.title || 'Untitled reference'),
    bodyHTML: `
      <div class="stack">
        <div><span class="text-helper">TYPE</span><div>${getTypeLabel(ref.type)}</div></div>
        <div><span class="text-helper">AUTHOR(S)</span><div>${escapeHTML(authorsList)}</div></div>
        <div><span class="text-helper">YEAR</span><div>${escapeHTML(ref.publicationYear || '—')}</div></div>
        ${ref.url ? `<div><span class="text-helper">URL</span><div>${escapeHTML(ref.url)}</div></div>` : ''}
        <div><span class="text-helper">ADDED</span><div>${formatDisplayDate(ref.createdAt)}</div></div>
      </div>
    `,
    footerHTML: `<a class="btn btn-secondary" href="references.html">Go to My References</a>`
  });
}

// Builds the "Reference Activity" card: how many references were added in
// the last 7 days, the most common source type, and when the last one was
// added. All real numbers computed from the stored data - no fake analytics.
function renderActivity(references) {
  const container = document.getElementById('reference-activity');

  if (references.length === 0) {
    container.innerHTML = `<p class="text-body">Your reference activity will appear here once you add your first source.</p>`;
    return;
  }

  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const addedThisWeek = references.filter(r => new Date(r.createdAt).getTime() >= weekAgo).length;

  const typeCounts = {};
  references.forEach(r => { typeCounts[r.type] = (typeCounts[r.type] || 0) + 1; });
  const topType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0];

  const lastAdded = [...references].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];

  container.innerHTML = `
    <ul class="stack" style="gap:14px;">
      <li class="row-between"><span class="text-body">Added in the last 7 days</span><strong>${addedThisWeek}</strong></li>
      <li class="row-between"><span class="text-body">Most common source type</span><strong>${getTypeLabel(topType[0])} (${topType[1]})</strong></li>
      <li class="row-between"><span class="text-body">Last reference added</span><strong>${formatDisplayDate(lastAdded.createdAt)}</strong></li>
    </ul>
  `;
}

// Opens the "Import References" modal (Dashboard's Quick Actions button).
// Validates the chosen file is a real, reasonably-sized .json file before
// handing it to storage.importReferences(), then refreshes the Dashboard.
function handleImportClick() {
  openModal({
    title: 'Import References',
    bodyHTML: `
      <div class="stack">
        <p class="text-body">Select a CiteWise JSON export file to import. Your existing references will be kept.</p>
        <input type="file" accept="application/json,.json" id="import-file-input">
        <p class="text-helper" id="import-error" style="color:var(--color-danger);"></p>
      </div>
    `,
    footerHTML: `
      <button class="btn btn-secondary" id="import-cancel-btn">Cancel</button>
      <button class="btn btn-primary" id="import-confirm-btn">Import</button>
    `
  });

  document.getElementById('import-cancel-btn').addEventListener('click', closeModal);

  document.getElementById('import-confirm-btn').addEventListener('click', async () => {
    const input = document.getElementById('import-file-input');
    const errorEl = document.getElementById('import-error');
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
      refreshDashboard();
    } catch (err) {
      errorEl.textContent = err.message || 'Could not import this file.';
    }
  });
}

// Re-reads storage and re-renders every section of the Dashboard. Called on
// first load and again after an import, so the numbers stay in sync.
function refreshDashboard() {
  const references = storage.getAllReferences();
  renderStats(computeStats(references));
  renderRecent(references);
  renderActivity(references);
}

// Entry point for this page, run once the DOM is ready (see the
// DOMContentLoaded listener at the bottom of this file).
export function initDashboard() {
  const dateEl = document.getElementById('welcome-date');
  if (dateEl) dateEl.textContent = formatToday();

  const importBtn = document.getElementById('quick-import-btn');
  if (importBtn) importBtn.addEventListener('click', handleImportClick);

  refreshDashboard();
}

document.addEventListener('DOMContentLoaded', initDashboard);
