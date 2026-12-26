export function splitLines(text) {
  const src = String(text ?? '');
  if (src === '') return [];
  return src.split(/\r\n|\n|\r/);
}

export function joinLines(lines) {
  return (lines || []).join('\n');
}

export function countText(text) {
  const src = String(text ?? '');
  const chars = [...src].length;
  const charsNoSpace = [...src.replace(/\s/g, '')].length;
  const lines = src === '' ? 0 : splitLines(src).length;
  const words = src.trim() === '' ? 0 : src.trim().split(/\s+/).length;
  return { chars, charsNoSpace, lines, words };
}

export function trimLines(text) {
  return joinLines(splitLines(text).map((line) => line.trim()));
}

export function removeBlankLines(text) {
  return joinLines(splitLines(text).filter((line) => line.trim() !== ''));
}

export function dedupeLines(text, options = {}) {
  const caseSensitive = options.caseSensitive !== false;
  const seen = new Set();
  const out = [];
  for (const line of splitLines(text)) {
    const key = caseSensitive ? line : line.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(line);
  }
  return joinLines(out);
}

function numericValue(line) {
  const match = String(line).trim().match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : Number.POSITIVE_INFINITY;
}

export function sortLines(text, mode = 'az', locale = 'en') {
  const lines = splitLines(text);
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
  const copy = [...lines];
  if (mode === 'az') copy.sort((a, b) => collator.compare(a, b));
  else if (mode === 'za') copy.sort((a, b) => collator.compare(b, a));
  else if (mode === 'numeric') copy.sort((a, b) => numericValue(a) - numericValue(b) || collator.compare(a, b));
  else if (mode === 'length') copy.sort((a, b) => [...a].length - [...b].length || collator.compare(a, b));
  else if (mode === 'length-desc') copy.sort((a, b) => [...b].length - [...a].length || collator.compare(a, b));
  return joinLines(copy);
}

export function wrapLines(text, prefix = '', suffix = '') {
  return joinLines(splitLines(text).map((line) => `${prefix}${line}${suffix}`));
}

export function toSqlInList(text) {
  const items = splitLines(text)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `'${line.replace(/'/g, "''")}'`);
  return `(${items.join(', ')})`;
}

function titleCase(text) {
  return String(text).replace(/\S+/g, (word) => word.charAt(0).toLocaleUpperCase() + word.slice(1).toLocaleLowerCase());
}

function wordsOf(text) {
  return String(text)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[^A-Za-z0-9가-힣]+/)
    .filter(Boolean);
}

export function convertCase(text, mode) {
  const src = String(text ?? '');
  if (mode === 'upper') return src.toLocaleUpperCase();
  if (mode === 'lower') return src.toLocaleLowerCase();
  if (mode === 'title') return splitLines(src).map(titleCase).join('\n');
  if (mode === 'sentence') {
    return splitLines(src)
      .map((line) => {
        const trimmed = line.toLocaleLowerCase();
        return trimmed.replace(/^\s*\S/, (ch) => ch.toLocaleUpperCase());
      })
      .join('\n');
  }
  if (mode === 'camel') {
    return splitLines(src)
      .map((line) => {
        const parts = wordsOf(line);
        return parts
          .map((part, i) => (i === 0 ? part.toLocaleLowerCase() : part.charAt(0).toLocaleUpperCase() + part.slice(1).toLocaleLowerCase()))
          .join('');
      })
      .join('\n');
  }
  if (mode === 'snake') {
    return splitLines(src)
      .map((line) => wordsOf(line).map((part) => part.toLocaleLowerCase()).join('_'))
      .join('\n');
  }
  if (mode === 'kebab') {
    return splitLines(src)
      .map((line) => wordsOf(line).map((part) => part.toLocaleLowerCase()).join('-'))
      .join('\n');
  }
  return src;
}

export function cleanText(text, operations = []) {
  let out = String(text ?? '');
  for (const op of operations) {
    if (op === 'trim') out = trimLines(out);
    else if (op === 'blank') out = removeBlankLines(out);
    else if (op === 'dedupe') out = dedupeLines(out);
    else if (op?.type === 'sort') out = sortLines(out, op.mode, op.locale);
    else if (op?.type === 'wrap') out = wrapLines(out, op.prefix, op.suffix);
    else if (op?.type === 'case') out = convertCase(out, op.mode);
  }
  return out;
}
