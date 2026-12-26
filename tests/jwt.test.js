import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDemoJwt, decodeJwt, encodeJwtPart, jwtStatus } from '../src/lib/jwt.js';

const NOW = Date.parse('2026-12-25T00:00:00Z');

test('decodes a UTF-8 JWT with Korean claims', () => {
  const token = buildDemoJwt({
    sub: 'user-1',
    name: '김진',
    city: '서울',
    iat: 1766620800,
    exp: 4102444800
  });
  const result = decodeJwt(token, NOW);
  assert.equal(result.ok, true);
  assert.equal(result.header.alg, 'HS256');
  assert.equal(result.payload.name, '김진');
  assert.equal(result.payload.city, '서울');
  assert.equal(result.verified, false);
  assert.match(result.payloadJson, /김진/);
});

test('marks an expired token and converts exp to KST and UTC', () => {
  const token = buildDemoJwt({
    name: '만료',
    iat: 1700000000,
    exp: 1700003600
  });
  const result = decodeJwt(`Bearer ${token}`, NOW);
  assert.equal(result.ok, true);
  assert.equal(result.status, 'expired');
  const exp = result.claims.find((claim) => claim.name === 'exp');
  assert.equal(exp.numeric, 1700003600);
  assert.match(exp.utc, /UTC/);
  assert.match(exp.kst, /Asia\/Seoul/);
  assert.equal(exp.iso, new Date(1700003600 * 1000).toISOString());
});

test('marks a future token as valid and a not-before token as pending', () => {
  const valid = decodeJwt(buildDemoJwt({ exp: 4102444800, iat: 1766620800 }), NOW);
  assert.equal(valid.status, 'valid');

  const pending = decodeJwt(buildDemoJwt({ nbf: 4102444800, exp: 4102531200 }), NOW);
  assert.equal(pending.status, 'pending');
});

test('reports no-exp when the payload has no expiration', () => {
  const result = decodeJwt(buildDemoJwt({ name: '김진' }), NOW);
  assert.equal(result.ok, true);
  assert.equal(result.status, 'no-exp');
});

test('jwtStatus uses NumericDate seconds', () => {
  assert.equal(jwtStatus({ exp: 10 }, 10_000), 'expired');
  assert.equal(jwtStatus({ exp: 11 }, 10_000), 'valid');
});

test('rejects empty, short, and non-JSON JWT parts', () => {
  assert.equal(decodeJwt('').ok, false);
  assert.equal(decodeJwt('only-one-part').ok, false);
  assert.equal(decodeJwt('@@@.@@@').ok, false);
  const header = encodeJwtPart({ alg: 'none' });
  const payload = encodeJwtPart(['not', 'an', 'object']);
  assert.equal(decodeJwt(`${header}.${payload}.sig`).ok, false);
});
