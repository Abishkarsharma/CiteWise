// Renders the "nothing here yet" placeholder shown wherever a list could be
// empty: Dashboard's Recent References, My References, and the Bibliography
// checklist. An optional action button (e.g. "Add Reference") gives the user
// a next step instead of just a blank message.
export function renderEmptyState({ icon = '', title, message, actionLabel, actionHref }) {
  return `
    <div class="empty-state">
      ${icon}
      <h3 class="card-heading">${title}</h3>
      <p class="text-body">${message}</p>
      ${actionLabel && actionHref ? `<a href="${actionHref}" class="btn btn-primary" style="margin-top:16px;">${actionLabel}</a>` : ''}
    </div>
  `;
}
