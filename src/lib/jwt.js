import { decodeBase64Utf8, encodeBase64Utf8, unixToIso } from './codec.js';

function decodeJwtPart(part, label) {
  const decoded = decodeBase64Utf8(part);
  if (!decoded.ok) {
    return { ok: false, error: `${label} is not valid Base64URL` };
  }
  try {
    const value = JSON.parse(decoded.value);
    if (value == null || typeof value !== 'object' || Array.isArray(value)) {
      return { ok: false, error: `${label} must be a JSON object` };
    }
    return { ok: true, value, raw: decoded.value };
  } catch {
    return { ok: false, error: `${label} is not JSON` };
  }
}

function asNumericDate(value) {
  if (value == null || value === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  return n;
}

function formatClaim(name, value) {
  const numeric = asNumericDate(value);
  if (numeric == null) {
    return {
      name,
      present: value != null,
      numeric: null,
      iso: '',
      utc: '',
      kst: ''
    };
  }
  const converted = unixToIso(String(numeric), Math.abs(numeric) >= 1e12 ? 'ms' : 's');
  return {
    name,
    present: true,
    numeric,
    iso: converted.ok ? converted.iso : '',
    utc: converted.ok ? converted.utc : '',
    kst: converted.ok ? converted.kst : ''
  };
}

export function jwtStatus(payload, nowMs = Date.now()) {
  const nowSec = Math.floor(Number(nowMs) / 1000);
  const nbf = asNumericDate(payload?.nbf);
  const exp = asNumericDate(payload?.exp);
  if (nbf != null && nowSec < nbf) return 'pending';
  if (exp != null && nowSec >= exp) return 'expired';
  if (exp != null) return 'valid';
  return 'no-exp';
}

export function decodeJwt(token, nowMs = Date.now()) {
  const raw = String(token ?? '').trim().replace(/^Bearer\s+/i, '');
  if (!raw) {
    return { ok: false, error: 'Empty JWT' };
  }
  const parts = raw.split('.');
  if (parts.length < 2 || parts.length > 3 || parts.some((part, index) => index < 2 && !part)) {
    return { ok: false, error: 'JWT must have header and payload parts' };
  }
  const header = decodeJwtPart(parts[0], 'JWT header');
  if (!header.ok) return header;
  const payload = decodeJwtPart(parts[1], 'JWT payload');
  if (!payload.ok) return payload;

  const claims = ['exp', 'iat', 'nbf'].map((name) => formatClaim(name, payload.value[name]));
  return {
    ok: true,
    error: null,
    header: header.value,
    payload: payload.value,
    headerJson: JSON.stringify(header.value, null, 2),
    payloadJson: JSON.stringify(payload.value, null, 2),
    signature: parts[2] ?? '',
    signaturePresent: Boolean(parts[2]),
    claims,
    status: jwtStatus(payload.value, nowMs),
    verified: false
  };
}

export function encodeJwtPart(value) {
  return encodeBase64Utf8(JSON.stringify(value), true);
}

export function buildDemoJwt(payload, header = { alg: 'HS256', typ: 'JWT' }) {
  return `${encodeJwtPart(header)}.${encodeJwtPart(payload)}.local-demo-signature`;
}
