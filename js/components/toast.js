// A lightweight toast-notification system, used instead of alert() for
// success/warning/error messages (e.g. "Reference saved.", "Citation copied
// to clipboard.", "Please fix the highlighted fields.").

// Finds (or creates, on first use) the fixed-position container all toasts
// stack into. See #toast-root in css/components.css for its positioning.
function getRoot() {
  let root = document.getElementById('toast-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'toast-root';
    document.body.appendChild(root);
  }
  return root;
}

// Shows a toast with `message`, styled by `type` ('info' | 'success' |
// 'warning' | 'danger' - see the toast-* classes in components.css), and
// removes itself automatically after `duration` ms.
export function showToast(message, type = 'info', duration = 3000) {
  const root = getRoot();
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  root.appendChild(toast);
  setTimeout(() => toast.remove(), duration);
}
