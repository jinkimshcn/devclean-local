import { parseCsv, toCsv, rowsToObjects, detectDelimiter } from './csv.js';
import { parseJson, validateJson } from './json.js';

function cellValue(value) {
  if (value == null) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export function jsonToTable(value) {
  if (!Array.isArray(value)) {
    const err = new Error('JSON must be an array to convert to a table');
    err.code = 'JSON_NOT_ARRAY';
    throw err;
  }
  if (!value.length) return { headers: [], rows: [] };

  if (value.every((item) => Array.isArray(item))) {
    const width = Math.max(...value.map((row) => row.length), 0);
    const headers = Array.from({ length: width }, (_, i) => `col${i + 1}`);
    const rows = value.map((row) => headers.map((_, i) => cellValue(row[i])));
    return { headers, rows };
  }

  if (value.every((item) => item !== null && typeof item === 'object' && !Array.isArray(item))) {
    const headers = [];
    const seen = new Set();
    for (const item of value) {
      for (const key of Object.keys(item)) {
        if (!seen.has(key)) {
          seen.add(key);
          headers.push(key);
        }
      }
    }
    const rows = value.map((item) => headers.map((key) => cellValue(item[key])));
    return { headers, rows };
  }

  return {
    headers: ['value'],
    rows: value.map((item) => [cellValue(item)])
  };
}

export function jsonArrayToCsv(text, delimiter = ',') {
  const value = parseJson(text);
  const table = jsonToTable(value);
  return toCsv([table.headers, ...table.rows], delimiter);
}

function mdEscape(value) {
  return String(value ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, '<br>');
}

export function jsonArrayToMarkdown(text) {
  const value = parseJson(text);
  const table = jsonToTable(value);
  if (!table.headers.length) return '';
  const header = `| ${table.headers.map(mdEscape).join(' | ')} |`;
  const sep = `| ${table.headers.map(() => '---').join(' | ')} |`;
  const body = table.rows.map((row) => `| ${row.map(mdEscape).join(' | ')} |`);
  return [header, sep, ...body].join('\n');
}

export function csvToJson(text, options = {}) {
  const delimiter = options.delimiter || detectDelimiter(text);
  const header = options.header !== false;
  const pretty = options.pretty !== false;
  const rows = parseCsv(text, delimiter);
  const data = rowsToObjects(rows, header);
  return {
    delimiter,
    rows: rows.length,
    cols: rows[0]?.length || 0,
    value: pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data),
    data
  };
}

export function convertJsonTool(text, action, options = {}) {
  if (action === 'validate') return validateJson(text);
  if (action === 'pretty') {
    const result = validateJson(text);
    if (!result.ok) return result;
    return { ok: true, value: JSON.stringify(result.value, null, 2), error: null };
  }
  if (action === 'minify') {
    const result = validateJson(text);
    if (!result.ok) return result;
    return { ok: true, value: JSON.stringify(result.value), error: null };
  }
  try {
    if (action === 'csv') {
      return { ok: true, value: jsonArrayToCsv(text, options.delimiter || ','), error: null };
    }
    if (action === 'markdown') {
      return { ok: true, value: jsonArrayToMarkdown(text), error: null };
    }
    if (action === 'csv-to-json') {
      const converted = csvToJson(text, options);
      return { ok: true, value: converted.value, error: null, meta: converted };
    }
    return { ok: false, value: '', error: { message: 'Unknown action', line: 1, column: 1 } };
  } catch (err) {
    return {
      ok: false,
      value: '',
      error: {
        message: err.reason || err.message,
        line: err.line || 1,
        column: err.column || 1
      }
    };
  }
}
