// Generic, DOM-level helpers for showing/clearing field validation errors.
// These don't know anything about *what* makes a field invalid (see
// reference-validation.js for those rules) - they just handle putting a red
// border + error message under an input, and removing it again.

// Marks `inputEl` as invalid and inserts a red error message right after it
// in the DOM. Clears any existing error on that field first so messages
// don't stack up if validation runs more than once.
export function setFieldError(inputEl, message) {
  clearFieldError(inputEl);
  if (!message) return;
  inputEl.classList.add('input-error');
  const err = document.createElement('p');
  err.className = 'field-error';
  err.textContent = message;
  inputEl.insertAdjacentElement('afterend', err);
}

// Removes one field's error styling and message (if any). Called both
// directly and from clearAllErrors(), and also as the user types - the "input"
// listener on each form clears a field's error as soon as they start fixing it.
export function clearFieldError(inputEl) {
  inputEl.classList.remove('input-error');
  const next = inputEl.nextElementSibling;
  if (next && next.classList.contains('field-error')) next.remove();
}

// Clears every error message/styling inside `container` (a whole <form>).
// Used before re-validating, and when resetting a form.
export function clearAllErrors(container) {
  container.querySelectorAll('.field-error').forEach(e => e.remove());
  container.querySelectorAll('.input-error').forEach(e => e.classList.remove('input-error'));
}
