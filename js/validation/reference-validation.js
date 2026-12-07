import { isValidYear, isValidURL } from '../core/utils.js';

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
