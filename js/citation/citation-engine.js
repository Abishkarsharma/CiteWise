import {
  formatBookAPA, formatJournalAPA, formatWebsiteAPA, formatConferenceAPA,
  formatNewspaperAPA, formatMagazineAPA, formatReportAPA, formatThesisAPA
} from './apa7.js';
import { renderHTML, renderText } from './citation-helpers.js';

const FORMATTERS = {
  book: formatBookAPA,
  journal: formatJournalAPA,
  website: formatWebsiteAPA,
  conference: formatConferenceAPA,
  newspaper: formatNewspaperAPA,
  magazine: formatMagazineAPA,
  report: formatReportAPA,
  thesis: formatThesisAPA
};

function authorKeyOf(reference) {
  return (reference.authors || [])
    .map(a => (a.organization || a.lastName || '').toLowerCase())
    .join('|');
}

/**
 * APA 7 disambiguates reference-list entries that share the same primary author(s)
 * and year with a letter suffix (2020a, 2020b, ...), assigned alphabetically by title.
 */
function computeYearSuffix(reference, allReferences) {
  if (!reference.publicationYear) return '';
  const authorKey = authorKeyOf(reference);
  if (!authorKey) return '';

  const siblings = allReferences
    .filter(r => String(r.publicationYear) === String(reference.publicationYear) && authorKeyOf(r) === authorKey)
    .sort((a, b) => (a.title || '').localeCompare(b.title || ''));

  if (siblings.length <= 1) return '';

  const idx = siblings.findIndex(r => r.id === reference.id);
  return idx >= 0 ? String.fromCharCode(97 + idx) : '';
}

export const SUPPORTED_CITATION_STYLES = ['apa7'];

/**
 * Generates an APA 7 reference-list citation for a single reference.
 * `allReferences` (optional) lets the engine detect and disambiguate
 * same-author/same-year collisions across the whole library.
 */
export function generateCitation(reference, allReferences = []) {
  const formatter = FORMATTERS[reference.type];
  if (!formatter) {
    return { html: 'This source type is not yet supported.', text: 'This source type is not yet supported.' };
  }

  const yearSuffix = computeYearSuffix(reference, allReferences);
  const segments = formatter(reference, { yearSuffix });

  return { html: renderHTML(segments), text: renderText(segments) };
}
