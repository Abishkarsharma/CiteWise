import { ICONS } from './sidebar.js';

let activeOverlay = null;
let lastFocused = null;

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

export function closeModal() {
  if (activeOverlay) {
    activeOverlay.remove();
    activeOverlay = null;
    document.removeEventListener('keydown', handleEscape);
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }
}
