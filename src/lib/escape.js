export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function indexToLineCol(text, index) {
  const src = String(text ?? '');
  const limit = Math.max(0, Math.min(index, src.length));
  let line = 1;
  let column = 1;
  for (let i = 0; i < limit; i += 1) {
    if (src[i] === '\n') {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }
  return { line, column, index: limit };
}
