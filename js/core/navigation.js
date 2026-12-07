export function initNavigation() {
  const sidebar = document.querySelector('[data-role="sidebar"]');
  const backdrop = document.querySelector('[data-role="sidebar-backdrop"]');
  const toggle = document.querySelector('[data-role="menu-toggle"]');

  if (!sidebar || !toggle) return;

  const open = () => {
    sidebar.classList.add('open');
    backdrop.classList.add('open');
  };

  const close = () => {
    sidebar.classList.remove('open');
    backdrop.classList.remove('open');
  };

  toggle.addEventListener('click', () => {
    sidebar.classList.contains('open') ? close() : open();
  });

  backdrop.addEventListener('click', close);

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
  });
}
