// Formats one author as "Lastname, F. M." (APA uses initials, not full first
// names). An organization author is returned as-is, with no inversion.
function formatSingleAuthor(author) {
  if (author.organization) return author.organization;

  const last = (author.lastName || '').trim();
  const initials = [author.firstName, author.middleName]
    .filter(Boolean)
    .map(name => `${name.trim()[0].toUpperCase()}.`)
    .join(' ');

  return initials ? `${last}, ${initials}` : last;
}

/**
 * Formats a reference-list author string per APA 7:
 * - 1 author: "Last, F. M."
 * - 2-20 authors: "Last, F., Last2, F., & LastN, F." (Oxford comma, ampersand before final author)
 * - 21+ authors: first 19, ellipsis, then the final author (no ampersand)
 * - Organization authors are used as-is, with no name inversion
 * - Empty/missing authors returns '' so the caller can lead with the title instead
 */
export function formatAuthorsAPA(authors) {
  if (!Array.isArray(authors) || authors.length === 0) return '';
  if (authors.length === 1) return formatSingleAuthor(authors[0]);

  if (authors.length <= 20) {
    const formatted = authors.map(formatSingleAuthor);
    const last = formatted.pop();
    return `${formatted.join(', ')}, & ${last}`;
  }

  const first19 = authors.slice(0, 19).map(formatSingleAuthor);
  const finalAuthor = formatSingleAuthor(authors[authors.length - 1]);
  return `${first19.join(', ')}, … ${finalAuthor}`;
}
