# CiteWise – Academic Reference Manager

**Organize References. Simplify Research.**

CiteWise is a web-based application that helps students and researchers organize academic references and generate properly formatted citations. It supports eight source types and automatically generates APA 7th Edition citations and bibliographies — entirely in the browser, with no backend, account, or internet connection required after the page loads.


## Main objectives


1. Simplify academic reference management
2. Reduce manual citation formatting work
3. Help students generate correctly structured APA 7 citations
4. Organize academic references in one centralized location
5. Provide an easy way to create bibliographies
6. Improve students' academic writing workflow
7. Provide a professional and user-friendly experience

## Key features

- **Dashboard** — live stats, recent references, reference activity, and quick actions (including JSON import)
- **Add Reference** — 8 source types (book, journal article, website, conference paper, newspaper article, magazine article, report, thesis/dissertation) with type-specific dynamic fields, a repeatable multi-author form with organization-author support, duplicate detection, and a live APA 7 citation preview
- **My References** — search, filter by type/year, sort, paginate, view, edit, delete, and copy a citation for any saved reference
- **Citation Generator** — generate and copy a one-off citation, or save it straight to your library, without going through the full Add Reference flow
- **Bibliography** — select references (individually or by type), generate an alphabetically-sorted, hanging-indented bibliography, copy it, or download it as a `.txt` file
- **Settings** — light/dark theme, default citation style, default export format, export/import your entire library as JSON, and a confirmed "clear all data" action
- **Responsive design** — works down to 320px-wide phone screens, with a collapsible sidebar drawer on mobile

## Technologies used

- HTML5, CSS3, Vanilla JavaScript (ES6+ modules)
- Browser LocalStorage for all persistence — no backend, database, or account
- No external frameworks or libraries (no React, no Bootstrap, no jQuery)

## Folder structure

```
CiteWise/
├── index.html                  Dashboard
├── add-reference.html          Add Reference form
├── references.html             My References library
├── citation-generator.html     Standalone Citation Generator
├── bibliography.html           Bibliography builder
├── settings.html               Settings
├── about.html                  About
│
├── assets/images/              Logo and favicon (SVG)
│
├── css/
│   ├── variables.css           Design tokens (colors, spacing, typography)
│   ├── reset.css
│   ├── typography.css
│   ├── layout.css              Sidebar/topnav/grid layout primitives
│   ├── components.css          Buttons, cards, modal, toast, table, empty state
│   ├── sidebar.css
│   ├── forms.css                Form fields, type-selector cards, author rows, citation preview
│   ├── dashboard.css / references.css / bibliography.css / settings.css
│   ├── responsive.css          Mobile/tablet breakpoints
│   └── dark-mode.css           Dark theme token overrides
│
├── js/
│   ├── core/                   app.js, navigation.js, storage.js, state.js, utils.js
│   ├── components/             sidebar.js, header.js, modal.js, toast.js, empty-state.js, source-fields.js
│   ├── modules/                dashboard.js, reference-form.js, reference-list.js,
│   │                           citation-generator.js, bibliography.js, settings.js
│   ├── citation/                citation-engine.js, apa7.js, author-formatter.js,
│   │                           date-formatter.js, citation-helpers.js
│   ├── validation/             form-validation.js, reference-validation.js
│   └── export/                  export-text.js
│
└── README.md
```

## Installation and how to run

CiteWise is a static site with no build step and no dependencies to install.

1. Download or clone the `CiteWise` folder.
2. Serve it with any static file server, for example:
   - VS Code's **Live Server** extension (right-click `index.html` → "Open with Live Server")
   
3. Opening `index.html` directly via `file://` mostly works, but ES module scripts are more reliable when served over `http://`.

## How LocalStorage works

Every reference you add is stored as a JSON object in the browser's `localStorage`, under the key `citewise_references`. Your theme and default-style preferences are stored separately under `citewise_settings`. Nothing is sent to a server — your data lives only in the browser profile you're using, which means:

- It persists across page reloads and browser restarts
- It does **not** sync across different browsers or devices
- Clearing your browser's site data (or using a private/incognito window) will remove it
- Use **Settings → Export All References** regularly if you want a backup, and **Import References** to restore it (here or in another browser)

## Citation generation

The citation engine (`js/citation/`) builds each reference as a sequence of plain/italic text segments, then renders them as either HTML (for on-screen display, with real `<em>` italics) or plain text (for copying/exporting). It implements, per source type:

- One, two, 3–20, and 21+ author formatting (with the correct ellipsis rule for large author lists)
- Organization authors and missing/anonymous authors
- Missing publication dates (`n.d.`)
- Same-author/same-year disambiguation (`2020a`, `2020b`, …), assigned alphabetically by title
- DOI and URL formatting
- A sentence-case heuristic for article/page titles, and italicization for container titles (book titles, journal names, website names)

## Limitations

- Only **APA 7th Edition** is currently supported (the architecture is designed so MLA 9 and Harvard can be added later without reworking the engine)
- Sentence-case conversion is a heuristic, not a proper-noun dictionary — unusual capitalization may occasionally be converted incorrectly
- When a reference has no listed author, the citation still renders correctly but with a simplified punctuation structure rather than a fully rules-exhaustive one
- Bibliography export currently supports plain text (`.txt`) only; PDF export is not implemented
- Data is per-browser only; there is no cloud sync or multi-device access

## Future improvements

- MLA 9th Edition and Harvard referencing styles
- BibTeX and RIS import/export
- DOI and ISBN metadata lookup via an external API
- PDF bibliography export
- Cloud sync and user accounts

## Screenshots

See the application live by serving the folder as described above — Dashboard, Add Reference, My References, Citation Generator, Bibliography, and Settings (light and dark themes) are all fully functional.
