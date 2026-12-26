export function detectDelimiter(text) {
  const sample = String(text ?? '').split(/\r?\n/).slice(0, 8).join('\n');
  const candidates = [',', '\t', ';', '|'];
  let best = ',';
  let bestScore = -1;
  for (const delimiter of candidates) {
    const rows = parseCsv(sample, delimiter);
    if (!rows.length) continue;
    const widths = rows.map((row) => row.length);
    const max = Math.max(...widths);
    if (max < 2) continue;
    const consistent = widths.filter((width) => width === max).length;
    const score = consistent * 10 + max;
    if (score > bestScore) {
      bestScore = score;
      best = delimiter;
    }
  }
  return best;
}

export function parseCsv(text, delimiter = ',') {
  const src = String(text ?? '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let i = 0;

  const pushField = () => {
    row.push(field);
    field = '';
  };
  const pushRow = () => {
    pushField();
    rows.push(row);
    row = [];
  };

  while (i < src.length) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (ch === delimiter) {
      pushField();
      i += 1;
      continue;
    }
    if (ch === '\n') {
      pushRow();
      i += 1;
      continue;
    }
    if (ch === '\r') {
      pushRow();
      i += src[i + 1] === '\n' ? 2 : 1;
      continue;
    }
    field += ch;
    i += 1;
  }

  if (inQuotes) {
    const err = new Error('Unclosed quoted CSV field');
    err.code = 'CSV_UNCLOSED_QUOTE';
    throw err;
  }

  if (field.length || row.length || src.endsWith(delimiter)) {
    pushRow();
  }

  if (rows.length && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === '' && src.endsWith('\n')) {
    rows.pop();
  }

  return rows;
}

export function csvEscape(value, delimiter = ',') {
  const text = value == null ? '' : String(value);
  if (/["\r\n]/.test(text) || text.includes(delimiter)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function toCsv(rows, delimiter = ',') {
  return (rows || [])
    .map((row) => (row || []).map((cell) => csvEscape(cell, delimiter)).join(delimiter))
    .join('\n');
}

export function rowsToObjects(rows, header = true) {
  if (!rows.length) return [];
  if (!header) {
    const width = Math.max(...rows.map((row) => row.length), 0);
    const keys = Array.from({ length: width }, (_, i) => `col${i + 1}`);
    return rows.map((row) => {
      const obj = {};
      keys.forEach((key, i) => {
        obj[key] = row[i] ?? '';
      });
      return obj;
    });
  }
  const keys = rows[0].map((key, i) => (String(key).trim() ? String(key) : `col${i + 1}`));
  return rows.slice(1).map((row) => {
    const obj = {};
    keys.forEach((key, i) => {
      obj[key] = row[i] ?? '';
    });
    return obj;
  });
}
