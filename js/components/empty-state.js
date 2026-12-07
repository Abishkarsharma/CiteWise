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
