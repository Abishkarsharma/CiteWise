export function setFieldError(inputEl, message) {
  clearFieldError(inputEl);
  if (!message) return;
  inputEl.classList.add('input-error');
  const err = document.createElement('p');
  err.className = 'field-error';
  err.textContent = message;
  inputEl.insertAdjacentElement('afterend', err);
}

export function clearFieldError(inputEl) {
  inputEl.classList.remove('input-error');
  const next = inputEl.nextElementSibling;
  if (next && next.classList.contains('field-error')) next.remove();
}

export function clearAllErrors(container) {
  container.querySelectorAll('.field-error').forEach(e => e.remove());
  container.querySelectorAll('.input-error').forEach(e => e.classList.remove('input-error'));
}
