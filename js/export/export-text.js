// Triggers a browser file download for a text-based file, entirely
// client-side (no server involved). Used for the Bibliography page's
// "Download as TXT" and Settings' "Export All References" (JSON).

/**
 * Downloads `content` as a file named `filename`.
 * Wraps the string in a Blob, creates a temporary object URL for it, and
 * "clicks" a hidden <a download> link pointing at that URL - the standard
 * trick for triggering a save-as dialog without a backend to serve the file
 * from. The object URL is revoked right after, since the browser has
 * already started the download by then.
 */
export function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}
