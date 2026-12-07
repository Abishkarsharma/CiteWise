export function generateId() {
  return 'ref_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function escapeHTML(value) {
  const div = document.createElement('div');
  div.textContent = value == null ? '' : String(value);
  return div.innerHTML;
}

export function debounce(fn, delay = 250) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function nowISO() {
  return new Date().toISOString();
}

export function formatDisplayDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatToday() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

export function isValidURL(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidYear(value) {
  if (value === '' || value == null) return true;
  const year = Number(value);
  const currentYear = new Date().getFullYear();
  return Number.isInteger(year) && year >= 1000 && year <= currentYear + 1;
}

export const SOURCE_TYPES = [
  { value: 'book', label: 'Book' },
  { value: 'journal', label: 'Journal Article' },
  { value: 'website', label: 'Website' },
  { value: 'conference', label: 'Conference Paper' },
  { value: 'newspaper', label: 'Newspaper Article' },
  { value: 'magazine', label: 'Magazine Article' },
  { value: 'report', label: 'Report' },
  { value: 'thesis', label: 'Thesis or Dissertation' }
];

export function getTypeLabel(type) {
  const found = SOURCE_TYPES.find(t => t.value === type);
  return found ? found.label : 'Other';
}

export function formatAuthorsShort(authors) {
  if (!Array.isArray(authors) || authors.length === 0) return 'Unknown author';
  const first = authors[0];
  if (first.organization) return first.organization;
  const initial = first.firstName ? `${first.firstName[0]}.` : '';
  const name = (initial ? `${first.lastName || ''}, ${initial}` : (first.lastName || '')).trim();
  if (!name) return 'Unknown author';
  return authors.length > 1 ? `${name} et al.` : name;
}

export const TITLE_LABELS = {
  book: 'Book Title',
  journal: 'Article Title',
  website: 'Page Title',
  conference: 'Paper Title',
  newspaper: 'Article Title',
  magazine: 'Article Title',
  report: 'Report Title',
  thesis: 'Thesis Title'
};

export const TYPE_FIELDS = {
  book: [
    { key: 'edition', label: 'Edition', type: 'text', required: false, placeholder: 'e.g. 2nd' },
    { key: 'publisher', label: 'Publisher', type: 'text', required: true },
    { key: 'volume', label: 'Volume', type: 'text', required: false, optionalLabel: true },
    { key: 'publicationYear', label: 'Publication Year', type: 'number', required: false },
    { key: 'doi', label: 'DOI', type: 'text', required: false, optionalLabel: true },
    { key: 'url', label: 'URL', type: 'url', required: false, optionalLabel: true }
  ],
  journal: [
    { key: 'journalName', label: 'Journal Name', type: 'text', required: true },
    { key: 'volume', label: 'Volume', type: 'text', required: true },
    { key: 'issue', label: 'Issue', type: 'text', required: false, optionalLabel: true },
    { key: 'pages', label: 'Page Range', type: 'text', required: false, placeholder: 'e.g. 25-40', optionalLabel: true },
    { key: 'publicationYear', label: 'Publication Year', type: 'number', required: false },
    { key: 'doi', label: 'DOI', type: 'text', required: false, optionalLabel: true }
  ],
  website: [
    { key: 'websiteName', label: 'Website Name', type: 'text', required: true },
    { key: 'publicationYear', label: 'Publication Year', type: 'number', required: false },
    { key: 'publicationDate', label: 'Publication Date', type: 'date', required: false, optionalLabel: true },
    { key: 'url', label: 'URL', type: 'url', required: true },
    { key: 'accessDate', label: 'Retrieval Date', type: 'date', required: false, optionalLabel: true }
  ],
  conference: [
    { key: 'conferenceName', label: 'Conference Name', type: 'text', required: true },
    { key: 'conferenceLocation', label: 'Conference Location', type: 'text', required: false, optionalLabel: true },
    { key: 'proceedingsPublisher', label: 'Proceedings Publisher', type: 'text', required: false, optionalLabel: true },
    { key: 'pages', label: 'Page Range', type: 'text', required: false, optionalLabel: true },
    { key: 'publicationYear', label: 'Publication Year', type: 'number', required: false },
    { key: 'doi', label: 'DOI or URL', type: 'text', required: false, optionalLabel: true }
  ],
  newspaper: [
    { key: 'newspaperName', label: 'Newspaper Name', type: 'text', required: true },
    { key: 'publicationYear', label: 'Publication Year', type: 'number', required: false },
    { key: 'publicationDate', label: 'Publication Date', type: 'date', required: false, optionalLabel: true },
    { key: 'url', label: 'URL', type: 'url', required: false, optionalLabel: true }
  ],
  magazine: [
    { key: 'magazineName', label: 'Magazine Name', type: 'text', required: true },
    { key: 'publicationYear', label: 'Publication Year', type: 'number', required: false },
    { key: 'publicationDate', label: 'Publication Date', type: 'date', required: false, optionalLabel: true },
    { key: 'volume', label: 'Volume', type: 'text', required: false, optionalLabel: true },
    { key: 'issue', label: 'Issue', type: 'text', required: false, optionalLabel: true },
    { key: 'pages', label: 'Page Range', type: 'text', required: false, optionalLabel: true },
    { key: 'url', label: 'URL', type: 'url', required: false, optionalLabel: true }
  ],
  report: [
    { key: 'organization', label: 'Organization', type: 'text', required: true },
    { key: 'reportNumber', label: 'Report Number', type: 'text', required: false, optionalLabel: true },
    { key: 'publicationYear', label: 'Publication Year', type: 'number', required: false },
    { key: 'url', label: 'URL', type: 'url', required: false, optionalLabel: true }
  ],
  thesis: [
    { key: 'institution', label: 'Institution', type: 'text', required: true },
    { key: 'thesisType', label: 'Thesis Type', type: 'select', required: true, options: ["Doctoral dissertation", "Master's thesis"] },
    { key: 'repositoryName', label: 'Repository Name', type: 'text', required: false, optionalLabel: true },
    { key: 'publicationYear', label: 'Publication Year', type: 'number', required: false },
    { key: 'url', label: 'URL', type: 'url', required: false, optionalLabel: true }
  ]
};
