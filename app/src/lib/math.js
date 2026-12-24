import katex from 'katex';

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Render a LaTeX expression to HTML. */
export function tex(src, display = false) {
  try {
    return katex.renderToString(String(src), {
      displayMode: display,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
      output: 'html',
    });
  } catch (err) {
    return `<code class="math-error">${escapeHtml(src)}</code>`;
  }
}
