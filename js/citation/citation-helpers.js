import { escapeHTML } from '../core/utils.js';

export function seg(text) {
  return { text, italic: false };
}

export function italicSeg(text) {
  return { text, italic: true };
}

function cleanup(str) {
  return str
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:])/g, '$1')
    .replace(/\.{2,}/g, '.')
    .trim();
}

export function renderHTML(segments) {
  const raw = segments.map(s => (s.italic ? `<em>${escapeHTML(s.text)}</em>` : escapeHTML(s.text))).join('');
  return cleanup(raw);
}

export function renderText(segments) {
  const raw = segments.map(s => s.text).join('');
  return cleanup(raw);
}

/**
 * APA 7 sentence case: capitalize the first word of the title and the first word
 * after a colon; lowercase other simple Title-Case words. Words that are ALL CAPS,
 * mixed-case (e.g. "iPhone"), or already lowercase are left as the author wrote them,
 * since this tool cannot reliably detect proper nouns on its own.
 * Limitation: acknowledged in the About page and README.
 */
export function toSentenceCase(title) {
  if (!title) return '';
  const words = title.split(' ');

  return words.map((word, idx) => {
    const prevWord = idx > 0 ? words[idx - 1] : null;
    const isSentenceStart = idx === 0 || (prevWord && /:$/.test(prevWord));

    if (isSentenceStart) {
      return word.charAt(0).toUpperCase() + word.slice(1);
    }

    const bare = word.replace(/[.,;!?]$/, '');
    const isSimpleTitleCase = /^[A-Z][a-z'-]*$/.test(bare);
    if (isSimpleTitleCase) {
      return word.charAt(0).toLowerCase() + word.slice(1);
    }

    return word;
  }).join(' ');
}

/**
 * Formats a DOI or raw URL into a clickable https://doi.org/... form.
 * If the value is already a full URL (e.g. a conference's "DOI or URL" field), it is left as-is.
 */
export function formatDOI(value) {
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  return `https://doi.org/${value.replace(/^doi:\s*/i, '')}`;
}
