// Wires up the mobile navigation drawer: the hamburger button, the dark
// backdrop behind it, and closing it via Escape or a tap outside the menu.
// On desktop the sidebar is always visible, so this only matters below the
// 768px breakpoint (see css/responsive.css).

export function initNavigation() {
  const sidebar = document.querySelector('[data-role="sidebar"]');
  const backdrop = document.querySelector('[data-role="sidebar-backdrop"]');
  const toggle = document.querySelector('[data-role="menu-toggle"]');

  // If the sidebar/toggle aren't on the page yet (app.js hasn't rendered
  // them), there's nothing to wire up.
  if (!sidebar || !toggle) return;

  const open = () => {
    sidebar.classList.add('open');
    backdrop.classList.add('open');
  };

  const close = () => {
    sidebar.classList.remove('open');
    backdrop.classList.remove('open');
  };

  // Hamburger button toggles the drawer open/closed.
  toggle.addEventListener('click', () => {
    sidebar.classList.contains('open') ? close() : open();
  });

  // Tapping the dimmed area outside the drawer closes it.
  backdrop.addEventListener('click', close);

  // Pressing Escape closes the drawer from anywhere on the page.
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
  });
}
