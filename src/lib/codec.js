export function encodeUrlComponent(text) {
  return encodeURIComponent(String(text ?? ''));
}

export function decodeUrlComponent(text) {
  try {
    return { ok: true, value: decodeURIComponent(String(text ?? '')), error: null };
  } catch {
    return { ok: false, value: '', error: 'Invalid URL encoding' };
  }
}

function bytesToBinary(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return binary;
}

export function encodeBase64Utf8(text, urlSafe = false) {
  const bytes = new TextEncoder().encode(String(text ?? ''));
  let b64 = btoa(bytesToBinary(bytes));
  if (urlSafe) b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  return b64;
}

export function decodeBase64Utf8(text) {
  try {
    let src = String(text ?? '').trim().replace(/\s+/g, '');
    src = src.replace(/-/g, '+').replace(/_/g, '/');
    while (src.length % 4) src += '=';
    const binary = atob(src);
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    return { ok: true, value: new TextDecoder('utf-8', { fatal: false }).decode(bytes), error: null };
  } catch {
    return { ok: false, value: '', error: 'Invalid Base64' };
  }
}

export function parseUrlParts(input) {
  const raw = String(input ?? '').trim();
  if (!raw) {
    return { ok: false, error: 'Empty URL', href: '', origin: '', pathname: '', params: [] };
  }
  const looksLikeUrl = /^https?:\/\//i.test(raw) || raw.startsWith('/') || raw.includes('.') || raw.includes('?') || raw.includes('=');
  if (!looksLikeUrl) {
    return { ok: false, error: 'Invalid URL', href: '', origin: '', pathname: '', params: [] };
  }
  try {
    const url = new URL(raw, /^https?:\/\//i.test(raw) ? undefined : 'https://local.invalid');
    const params = [];
    url.searchParams.forEach((value, key) => {
      params.push({ key, value });
    });
    return {
      ok: true,
      error: null,
      href: url.href,
      origin: url.origin,
      pathname: url.pathname,
      hash: url.hash,
      params,
      usedFallbackBase: !/^https?:\/\//i.test(raw)
    };
  } catch {
    return { ok: false, error: 'Invalid URL', href: '', origin: '', pathname: '', params: [] };
  }
}

export function buildUrlFromParts(base, params) {
  const parsed = parseUrlParts(base);
  if (!parsed.ok) return parsed;
  const url = new URL(parsed.href);
  url.search = '';
  for (const row of params || []) {
    if (!row || row.key == null || String(row.key) === '') continue;
    url.searchParams.append(String(row.key), row.value == null ? '' : String(row.value));
  }
  return { ok: true, error: null, href: url.href, params: [...url.searchParams.entries()].map(([key, value]) => ({ key, value })) };
}

function pad(n, width = 2) {
  return String(n).padStart(width, '0');
}

export function formatInZone(date, timeZone) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  });
  const parts = Object.fromEntries(fmt.formatToParts(date).map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second} ${timeZone}`;
}

export function detectUnixUnit(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.abs(n) >= 1e12 ? 'ms' : 's';
}

export function unixToIso(value, unit = 'auto') {
  const raw = String(value ?? '').trim();
  if (!raw) return { ok: false, error: 'Empty timestamp' };
  const n = Number(raw);
  if (!Number.isFinite(n)) return { ok: false, error: 'Timestamp is not a number' };
  const resolved = unit === 'auto' ? detectUnixUnit(n) : unit;
  const ms = resolved === 'ms' ? n : n * 1000;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return { ok: false, error: 'Invalid timestamp' };
  return {
    ok: true,
    error: null,
    unit: resolved,
    unixSec: Math.trunc(date.getTime() / 1000),
    unixMs: date.getTime(),
    iso: date.toISOString(),
    utc: formatInZone(date, 'UTC'),
    kst: formatInZone(date, 'Asia/Seoul')
  };
}

export function isoToUnix(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return { ok: false, error: 'Empty datetime' };
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return { ok: false, error: 'Invalid datetime' };
  return {
    ok: true,
    error: null,
    unixSec: Math.trunc(date.getTime() / 1000),
    unixMs: date.getTime(),
    iso: date.toISOString(),
    utc: formatInZone(date, 'UTC'),
    kst: formatInZone(date, 'Asia/Seoul')
  };
}

export function nowTimestamps() {
  return unixToIso(Date.now(), 'ms');
}
