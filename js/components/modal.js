// A single, reusable modal/dialog component. Any page can call openModal()
// to show a confirmation, a details view, or a small form - used throughout
// the app for "View reference", "Delete reference?", "Reset form?",
// "Clear all data?", and the import-file dialogs.

import { ICONS } from './sidebar.js';

// Only one modal can be open at a time; these track it so closeModal() can
// tear it down and restore focus without the caller needing to keep a reference.
let activeOverlay = null;
let lastFocused = null;

// Opens a modal with a title, body HTML, and optional footer HTML (for
// action buttons like Cancel/Delete). Closes any modal that's already open
// first. Clicking the backdrop, the X button, or pressing Escape all close it.
export function openModal({ title, bodyHTML, footerHTML = '' }) {
  closeModal();
  lastFocused = document.activeElement;

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="modal-header">
        <h3 class="card-heading">${title}</h3>
        <button class="btn btn-icon btn-ghost" data-role="modal-close" aria-label="Close dialog">${ICONS.close}</button>
      </div>
      <div class="modal-body">${bodyHTML}</div>
      ${footerHTML ? `<div class="modal-footer">${footerHTML}</div>` : ''}
    </div>
  `;

  // Clicking the dark backdrop (but not the modal card itself) closes it.
  overlay.addEventListener('click', event => {
    if (event.target === overlay) closeModal();
  });
  overlay.querySelector('[data-role="modal-close"]').addEventListener('click', closeModal);

  document.addEventListener('keydown', handleEscape);
  document.body.appendChild(overlay);
  activeOverlay = overlay;
  return overlay;
}

function handleEscape(event) {
  if (event.key === 'Escape') closeModal();
}

// Removes the current modal from the page and returns keyboard focus to
// whatever element had it before the modal opened (accessibility: keeps
// keyboard users from getting "lost" after a dialog closes).
export function closeModal() {
  if (activeOverlay) {
    activeOverlay.remove();
    activeOverlay = null;
    document.removeEventListener('keydown', handleEscape);
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }
}
