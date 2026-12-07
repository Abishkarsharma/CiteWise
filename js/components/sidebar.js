// Renders the left sidebar (logo, nav links, footer) that's shared by every
// page. ICONS is exported too because other modules (source-fields.js,
// modal close buttons, etc.) reuse these same inline SVGs instead of
// duplicating icon markup.

// Inline SVG icons, keyed by name, so they can be dropped straight into
// template strings with ${ICONS.dashboard} etc. (no external icon library).
export const ICONS = {
  logo: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h8M9 11h5"/></svg>',
  dashboard: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
  addReference: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 15h6M12 12v6"/></svg>',
  references: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  citation: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21c3 0 5-2 5-5V9a2 2 0 0 0-2-2H3a2 2 0 0 0-2 2v4c0 1.1.9 2 2 2h2c0 1.5-1 3-2 3"/><path d="M14 21c3 0 5-2 5-5V9a2 2 0 0 0-2-2h-3a2 2 0 0 0-2 2v4c0 1.1.9 2 2 2h2c0 1.5-1 3-2 3"/></svg>',
  bibliography: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
  settings: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.7.3 1.51.63 1.51 1.51V12z"/></svg>',
  about: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
  menu: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  close: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
};

// One entry per page in the sidebar. `key` must match the `data-page`
// attribute each page's <body> tag sets, so the matching link gets
// highlighted as "active".
const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', href: 'index.html', icon: ICONS.dashboard },
  { key: 'add-reference', label: 'Add Reference', href: 'add-reference.html', icon: ICONS.addReference },
  { key: 'references', label: 'My References', href: 'references.html', icon: ICONS.references },
  { key: 'citation-generator', label: 'Citation Generator', href: 'citation-generator.html', icon: ICONS.citation },
  { key: 'bibliography', label: 'Bibliography', href: 'bibliography.html', icon: ICONS.bibliography },
  { key: 'settings', label: 'Settings', href: 'settings.html', icon: ICONS.settings },
  { key: 'about', label: 'About', href: 'about.html', icon: ICONS.about }
];

// Builds the sidebar's HTML string. `activePage` is the current page's key
// (e.g. "dashboard"), used to add the "active" class to the matching link.
// app.js calls this once per page load and injects the result into #sidebar-root.
export function renderSidebar(activePage) {
  const links = NAV_ITEMS.map(item => `
    <a class="sidebar-link${item.key === activePage ? ' active' : ''}" href="${item.href}">
      ${item.icon}
      <span>${item.label}</span>
    </a>
  `).join('');

  return `
    <div class="sidebar-backdrop" data-role="sidebar-backdrop"></div>
    <aside class="sidebar" data-role="sidebar">
      <div class="sidebar-logo">
        ${ICONS.logo}
        <div class="sidebar-logo-text">
          <span class="logo-text">CiteWise</span>
          <span class="sidebar-logo-tagline">Organize References</span>
        </div>
      </div>
      <nav class="sidebar-nav">${links}</nav>
      <div class="sidebar-footer">v1.0 &middot; Stored in this browser</div>
    </aside>
  `;
}
