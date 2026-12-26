import { indexToLineCol } from './escape.js';

class JsonError extends Error {
  constructor(message, source, index) {
    const loc = indexToLineCol(source, index);
    super(`${message} (line ${loc.line}, column ${loc.column})`);
    this.name = 'JsonError';
    this.line = loc.line;
    this.column = loc.column;
    this.index = loc.index;
    this.reason = message;
  }
}

function skipWs(src, i) {
  while (i < src.length && (src[i] === ' ' || src[i] === '\t' || src[i] === '\n' || src[i] === '\r')) {
    i += 1;
  }
  return i;
}

function parseString(src, i) {
  if (src[i] !== '"') throw new JsonError('Expected string', src, i);
  i += 1;
  let out = '';
  while (i < src.length) {
    const ch = src[i];
    if (ch === '"') return { value: out, index: i + 1 };
    if (ch === '\n' || ch === '\r') throw new JsonError('Unterminated string', src, i);
    if (ch === '\\') {
      const next = src[i + 1];
      if (next == null) throw new JsonError('Unterminated escape', src, i);
      const map = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' };
      if (map[next]) {
        out += map[next];
        i += 2;
        continue;
      }
      if (next === 'u') {
        const hex = src.slice(i + 2, i + 6);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) throw new JsonError('Invalid unicode escape', src, i);
        out += String.fromCharCode(parseInt(hex, 16));
        i += 6;
        continue;
      }
      throw new JsonError('Invalid escape', src, i);
    }
    if (ch.charCodeAt(0) < 0x20) throw new JsonError('Unescaped control character', src, i);
    out += ch;
    i += 1;
  }
  throw new JsonError('Unterminated string', src, src.length);
}

function parseNumber(src, i) {
  const start = i;
  if (src[i] === '-') i += 1;
  if (src[i] === '0') {
    i += 1;
  } else if (src[i] >= '1' && src[i] <= '9') {
    i += 1;
    while (src[i] >= '0' && src[i] <= '9') i += 1;
  } else {
    throw new JsonError('Invalid number', src, start);
  }
  if (src[i] === '.') {
    i += 1;
    if (!(src[i] >= '0' && src[i] <= '9')) throw new JsonError('Invalid number', src, i);
    while (src[i] >= '0' && src[i] <= '9') i += 1;
  }
  if (src[i] === 'e' || src[i] === 'E') {
    i += 1;
    if (src[i] === '+' || src[i] === '-') i += 1;
    if (!(src[i] >= '0' && src[i] <= '9')) throw new JsonError('Invalid number', src, i);
    while (src[i] >= '0' && src[i] <= '9') i += 1;
  }
  return { value: Number(src.slice(start, i)), index: i };
}

function parseValue(src, i) {
  i = skipWs(src, i);
  if (i >= src.length) throw new JsonError('Unexpected end of JSON', src, i);
  const ch = src[i];
  if (ch === '{') return parseObject(src, i);
  if (ch === '[') return parseArray(src, i);
  if (ch === '"') return parseString(src, i);
  if (ch === '-' || (ch >= '0' && ch <= '9')) return parseNumber(src, i);
  if (src.startsWith('true', i)) return { value: true, index: i + 4 };
  if (src.startsWith('false', i)) return { value: false, index: i + 5 };
  if (src.startsWith('null', i)) return { value: null, index: i + 4 };
  throw new JsonError('Unexpected token', src, i);
}

function parseArray(src, i) {
  i += 1;
  const arr = [];
  i = skipWs(src, i);
  if (src[i] === ']') return { value: arr, index: i + 1 };
  while (i < src.length) {
    const parsed = parseValue(src, i);
    arr.push(parsed.value);
    i = skipWs(src, parsed.index);
    if (src[i] === ',') {
      i = skipWs(src, i + 1);
      if (src[i] === ']') throw new JsonError('Trailing comma', src, i);
      continue;
    }
    if (src[i] === ']') return { value: arr, index: i + 1 };
    throw new JsonError('Expected comma or closing bracket', src, i);
  }
  throw new JsonError('Unterminated array', src, src.length);
}

function parseObject(src, i) {
  i += 1;
  const obj = {};
  i = skipWs(src, i);
  if (src[i] === '}') return { value: obj, index: i + 1 };
  while (i < src.length) {
    i = skipWs(src, i);
    if (src[i] !== '"') throw new JsonError('Expected object key', src, i);
    const key = parseString(src, i);
    i = skipWs(src, key.index);
    if (src[i] !== ':') throw new JsonError('Expected colon after key', src, i);
    const parsed = parseValue(src, i + 1);
    obj[key.value] = parsed.value;
    i = skipWs(src, parsed.index);
    if (src[i] === ',') {
      i = skipWs(src, i + 1);
      if (src[i] === '}') throw new JsonError('Trailing comma', src, i);
      continue;
    }
    if (src[i] === '}') return { value: obj, index: i + 1 };
    throw new JsonError('Expected comma or closing brace', src, i);
  }
  throw new JsonError('Unterminated object', src, src.length);
}

export function parseJson(text) {
  const src = String(text ?? '');
  if (!src.trim()) {
    throw new JsonError('Empty JSON input', src, 0);
  }
  const parsed = parseValue(src, 0);
  const end = skipWs(src, parsed.index);
  if (end < src.length) throw new JsonError('Unexpected trailing content', src, end);
  return parsed.value;
}

export function validateJson(text) {
  try {
    const value = parseJson(text);
    return { ok: true, value, error: null };
  } catch (err) {
    return {
      ok: false,
      value: null,
      error: {
        message: err.reason || err.message,
        line: err.line || 1,
        column: err.column || 1,
        index: err.index || 0
      }
    };
  }
}

export function prettyJson(text, indent = 2) {
  const result = validateJson(text);
  if (!result.ok) return result;
  return { ok: true, value: JSON.stringify(result.value, null, indent), error: null };
}

export function minifyJson(text) {
  const result = validateJson(text);
  if (!result.ok) return result;
  return { ok: true, value: JSON.stringify(result.value), error: null };
}
