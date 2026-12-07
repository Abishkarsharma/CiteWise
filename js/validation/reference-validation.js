// The actual business rules for "is this reference valid?" - used by both
// Add Reference and Citation Generator before saving. Separated from
// form-validation.js (which just handles showing/hiding error messages in
// the DOM) so the rules themselves are easy to find and test in one place.

import { isValidYear, isValidURL } from '../core/utils.js';

/**
 * Validates a collected reference form (`data`) against the field
 * definitions for its `type` (from TYPE_FIELDS in utils.js).
 *
 * - Title is always required.
 * - If "organizational author" is checked, the organization name is required.
 * - Each type-specific field is checked against its own `required` flag, and
 *   number/url fields are format-checked (year range, http(s) URL).
 * - Publication year is NOT force-required even when present in a type's
 *   field list, matching APA's "n.d." (no date) case - but if a year IS
 *   entered, it must be a plausible one.
 * - Duplicate detection: blocks saving a second reference with the same
 *   title, type, and year as an existing one (ignoring `excludeId`, the
 *   reference being edited, so editing a reference doesn't flag itself).
 *
 * Returns { valid, errors } where `errors` maps a field key to its message,
 * ready to be handed to form-validation.js's setFieldError().
 */
export function validateReferenceData(type, fields, data, { excludeId, allReferences = [] } = {}) {
  const errors = {};

  if (!data.title || !data.title.trim()) {
    errors.title = 'Title is required.';
  }

  if (data.isOrganizationAuthor && (!data.organizationName || !data.organizationName.trim())) {
    errors.organizationName = 'Organization name is required.';
  }

  fields.forEach(field => {
    const value = data[field.key];
    const isEmpty = value === undefined || value === null || String(value).trim() === '';

    if (field.required && isEmpty) {
      errors[field.key] = `${field.label} is required.`;
      return;
    }
    if (isEmpty) return;

    if (field.type === 'number' && !isValidYear(value)) {
      errors[field.key] = 'Enter a valid year.';
    }
    if (field.type === 'url' && !isValidURL(value)) {
      errors[field.key] = 'Enter a valid URL starting with http:// or https://.';
    }
  });

  if (data.publicationYear && !isValidYear(data.publicationYear)) {
    errors.publicationYear = 'Enter a valid year.';
  }

  if (data.title && !errors.title) {
    const duplicate = allReferences.find(ref =>
      ref.id !== excludeId &&
      ref.type === type &&
      (ref.title || '').trim().toLowerCase() === data.title.trim().toLowerCase() &&
      String(ref.publicationYear || '') === String(data.publicationYear || '')
    );
    if (duplicate) {
      errors.title = 'A reference with this title, type, and year already exists.';
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
