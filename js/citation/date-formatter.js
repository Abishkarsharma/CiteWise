/**
 * "(2008)" or "(2008a)" with a disambiguation suffix, or "(n.d.)" when the year is missing.
 */
export function formatYearAPA(reference, yearSuffix = '') {
  const year = reference.publicationYear;
  return year ? `(${year}${yearSuffix})` : '(n.d.)';
}

/**
 * Full "(2024, March 5)" style date for sources where APA wants more precision
 * (websites, newspapers, magazines). Falls back to the year-only form.
 */
export function formatFullDateAPA(reference, yearSuffix = '') {
  if (reference.publicationDate) {
    const date = new Date(reference.publicationDate);
    if (!Number.isNaN(date.getTime())) {
      const monthDay = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
      return `(${date.getUTCFullYear()}, ${monthDay})`;
    }
  }
  return formatYearAPA(reference, yearSuffix);
}

/**
 * "Retrieved March 5, 2024, from " — used before a URL when a retrieval date is supplied.
 */
export function formatAccessDateAPA(reference) {
  if (!reference.accessDate) return '';
  const date = new Date(reference.accessDate);
  if (Number.isNaN(date.getTime())) return '';
  const formatted = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return `Retrieved ${formatted}, from `;
}
