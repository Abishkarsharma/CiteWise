// Entry point loaded by every page (see the <script type="module" src="js/core/app.js">
// tag near the bottom of each .html file). It builds the parts that are
// identical on every page - the sidebar and the top bar - and applies the
// saved theme, so each page's own module only has to handle its own content.

import { renderSidebar } from '../components/sidebar.js';
import { renderHeader } from '../components/header.js';
import { initNavigation } from './navigation.js';
import { storage } from './storage.js';

// Reads the saved theme preference and sets it as a data attribute on <html>.
// css/dark-mode.css listens for `:root[data-theme="dark"]` to override colors.
function applyTheme() {
  const theme = storage.getSettings().theme;
  document.documentElement.dataset.theme = theme === 'dark' ? 'dark' : 'light';
}

// Runs once the page's HTML has loaded. `document.body.dataset.page` is set
// in each HTML file's <body data-page="..."> and tells the sidebar/header
// which nav link to highlight and which page title to show.
function mount() {
  applyTheme();

  const page = document.body.dataset.page || 'dashboard';
  const sidebarRoot = document.getElementById('sidebar-root');
  const headerRoot = document.getElementById('header-root');

  if (sidebarRoot) sidebarRoot.innerHTML = renderSidebar(page);
  if (headerRoot) headerRoot.innerHTML = renderHeader(page);

  initNavigation();
}

document.addEventListener('DOMContentLoaded', mount);
