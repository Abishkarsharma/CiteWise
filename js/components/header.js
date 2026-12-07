// Renders the sticky top bar shown on every page: the mobile hamburger
// button, the current page's title, and a quick-access "Add Reference" link.

import { ICONS } from './sidebar.js';

// Human-readable title per page key, shown as the <h1> in the top bar.
const PAGE_TITLES = {
  dashboard: 'Dashboard',
  'add-reference': 'Add Reference',
  references: 'My References',
  'citation-generator': 'Citation Generator',
  bibliography: 'Bibliography',
  settings: 'Settings',
  about: 'About'
};

// Builds the top bar's HTML string for the given page key. app.js calls this
// once per page load and injects the result into #header-root.
// (The hamburger button only becomes visible on mobile widths - see css/responsive.css.)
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
