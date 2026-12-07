import { formatAuthorsAPA } from './author-formatter.js';
import { formatYearAPA, formatFullDateAPA, formatAccessDateAPA } from './date-formatter.js';
import { seg, italicSeg, toSentenceCase, formatDOI } from './citation-helpers.js';

/**
 * Shared author/year/title skeleton every APA 7 reference-list entry follows:
 *   "Author, A. (Year). Title. ...rest"
 * When there is no author, the title takes the author's position instead:
 *   "Title. (Year). ...rest"
 * (That no-author branch is a simplified rendering — a documented limitation.)
 */
function buildEntry(reference, yearText, titleSegFactory, restSegments) {
  const authorsText = formatAuthorsAPA(reference.authors);
  const titleSeg = titleSegFactory();

  // Individual authors already end in a period from their initials (e.g. "Martin, R.");
  // organization authors (e.g. "Mozilla") don't, and APA still requires one before the year.
  const authorPart = authorsText && !authorsText.endsWith('.') ? `${authorsText}.` : authorsText;

  const lead = authorPart
    ? [seg(`${authorPart} ${yearText}. `), titleSeg]
    : [titleSeg, seg(` ${yearText}.`)];

  return lead.concat(restSegments);
}

export function formatBookAPA(reference, ctx = {}) {
  const yearText = formatYearAPA(reference, ctx.yearSuffix);
  const editionPart = reference.edition ? ` (${reference.edition} ed.)` : '';

  const rest = [
    seg(`${editionPart}. `),
    seg(`${reference.publisher || ''}.`)
  ];
  if (reference.doi) rest.push(seg(` ${formatDOI(reference.doi)}`));
  else if (reference.url) rest.push(seg(` ${reference.url}`));

  return buildEntry(reference, yearText, () => italicSeg(toSentenceCase(reference.title || 'Untitled')), rest);
}

export function formatJournalAPA(reference, ctx = {}) {
  const yearText = formatYearAPA(reference, ctx.yearSuffix);

  const rest = [seg('. '), italicSeg(reference.journalName || '')];
  if (reference.volume) rest.push(italicSeg(`, ${reference.volume}`));
  if (reference.issue) rest.push(seg(`(${reference.issue})`));
  if (reference.pages) rest.push(seg(`, ${reference.pages}`));
  rest.push(seg('.'));
  if (reference.doi) rest.push(seg(` ${formatDOI(reference.doi)}`));

  return buildEntry(reference, yearText, () => seg(toSentenceCase(reference.title || 'Untitled')), rest);
}

export function formatWebsiteAPA(reference, ctx = {}) {
  const yearText = reference.publicationDate
    ? formatFullDateAPA(reference, ctx.yearSuffix)
    : formatYearAPA(reference, ctx.yearSuffix);

  const rest = [seg('. '), italicSeg(reference.websiteName || ''), seg('.')];
  if (reference.accessDate) {
    rest.push(seg(` ${formatAccessDateAPA(reference)}${reference.url || ''}`));
  } else if (reference.url) {
    rest.push(seg(` ${reference.url}`));
  }

  return buildEntry(reference, yearText, () => seg(toSentenceCase(reference.title || 'Untitled')), rest);
}

export function formatConferenceAPA(reference, ctx = {}) {
  const yearText = formatYearAPA(reference, ctx.yearSuffix);

  const rest = [seg('. In ')];
  if (reference.proceedingsPublisher) rest.push(seg(`${reference.proceedingsPublisher}, `));
  rest.push(italicSeg(reference.conferenceName || ''));
  if (reference.pages) rest.push(seg(` (pp. ${reference.pages})`));
  rest.push(seg('.'));
  if (reference.conferenceLocation) rest.push(seg(` ${reference.conferenceLocation}.`));
  if (reference.doi) rest.push(seg(` ${formatDOI(reference.doi)}`));

  return buildEntry(reference, yearText, () => seg(toSentenceCase(reference.title || 'Untitled')), rest);
}

export function formatNewspaperAPA(reference, ctx = {}) {
  const yearText = reference.publicationDate
    ? formatFullDateAPA(reference, ctx.yearSuffix)
    : formatYearAPA(reference, ctx.yearSuffix);

  const rest = [seg('. '), italicSeg(reference.newspaperName || ''), seg('.')];
  if (reference.url) rest.push(seg(` ${reference.url}`));

  return buildEntry(reference, yearText, () => seg(toSentenceCase(reference.title || 'Untitled')), rest);
}

export function formatMagazineAPA(reference, ctx = {}) {
  const yearText = reference.publicationDate
    ? formatFullDateAPA(reference, ctx.yearSuffix)
    : formatYearAPA(reference, ctx.yearSuffix);

  const rest = [seg('. '), italicSeg(reference.magazineName || '')];
  if (reference.volume) rest.push(italicSeg(`, ${reference.volume}`));
  if (reference.issue) rest.push(seg(`(${reference.issue})`));
  if (reference.pages) rest.push(seg(`, ${reference.pages}`));
  rest.push(seg('.'));
  if (reference.url) rest.push(seg(` ${reference.url}`));

  return buildEntry(reference, yearText, () => seg(toSentenceCase(reference.title || 'Untitled')), rest);
}

export function formatReportAPA(reference, ctx = {}) {
  const yearText = formatYearAPA(reference, ctx.yearSuffix);
  const reportNumPart = reference.reportNumber ? ` (${reference.reportNumber})` : '';

  // When the organization is both the author and the publisher, APA doesn't repeat it.
  const authorOrg = ((reference.authors || [])[0]?.organization || '').toLowerCase();
  const sameAsAuthor = authorOrg && reference.organization && authorOrg === reference.organization.toLowerCase();

  const rest = [seg(`${reportNumPart}.`)];
  if (!sameAsAuthor && reference.organization) rest.push(seg(` ${reference.organization}.`));
  if (reference.url) rest.push(seg(` ${reference.url}`));

  return buildEntry(reference, yearText, () => italicSeg(toSentenceCase(reference.title || 'Untitled')), rest);
}

export function formatThesisAPA(reference, ctx = {}) {
  const yearText = formatYearAPA(reference, ctx.yearSuffix);
  const bracketParts = [reference.thesisType, reference.institution].filter(Boolean).join(', ');

  const rest = [seg(bracketParts ? ` [${bracketParts}].` : '.')];
  if (reference.repositoryName) rest.push(seg(` ${reference.repositoryName}.`));
  if (reference.url) rest.push(seg(` ${reference.url}`));

  return buildEntry(reference, yearText, () => italicSeg(toSentenceCase(reference.title || 'Untitled')), rest);
}
