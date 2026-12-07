import { ICONS } from './sidebar.js';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  'add-reference': 'Add Reference',
  references: 'My References',
  'citation-generator': 'Citation Generator',
  bibliography: 'Bibliography',
  settings: 'Settings',
  about: 'About'
};

export function renderHeader(activePage) {
  const title = PAGE_TITLES[activePage] || 'CiteWise';
  return `
    <header class="topnav">
      <div class="row">
        <button class="btn btn-icon btn-ghost menu-toggle" data-role="menu-toggle" aria-label="Toggle navigation">
          ${ICONS.menu}
        </button>
        <h1 class="section-title">${title}</h1>
      </div>
      <a href="add-reference.html" class="btn btn-primary btn-sm">
        ${ICONS.addReference}
        <span>Add Reference</span>
      </a>
    </header>
  `;
}
