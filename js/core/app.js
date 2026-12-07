import { renderSidebar } from '../components/sidebar.js';
import { renderHeader } from '../components/header.js';
import { initNavigation } from './navigation.js';

function mount() {
  const page = document.body.dataset.page || 'dashboard';
  const sidebarRoot = document.getElementById('sidebar-root');
  const headerRoot = document.getElementById('header-root');

  if (sidebarRoot) sidebarRoot.innerHTML = renderSidebar(page);
  if (headerRoot) headerRoot.innerHTML = renderHeader(page);

  initNavigation();
}

document.addEventListener('DOMContentLoaded', mount);
