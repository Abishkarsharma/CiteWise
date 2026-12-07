// The main entry point into the citation engine. Every other part of the
// app (Add Reference's live preview, My References' Copy Citation, Citation
// Generator, Bibliography) calls generateCitation() from here rather than
// using apa7.js's formatters directly - this is where same-author/same-year
// disambiguation gets applied before handing off to the right formatter.

import {
  formatBookAPA, formatJournalAPA, formatWebsiteAPA, formatConferenceAPA,
  formatNewspaperAPA, formatMagazineAPA, formatReportAPA, formatThesisAPA
} from './apa7.js';
import { renderHTML, renderText } from './citation-helpers.js';

// Maps a reference's `type` to the apa7.js function that knows how to format it.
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

// A string that identifies a reference's "primary author" for disambiguation
// purposes (organization name, or first author's surname, lowercased so
// "Smith" and "smith" are treated the same). Two references with the same
// key and the same year are considered a collision needing a/b/c suffixes.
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
