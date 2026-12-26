import test from 'node:test';
import assert from 'node:assert/strict';
import {
  encodeUrlComponent,
  decodeUrlComponent,
  encodeBase64Utf8,
  decodeBase64Utf8,
  parseUrlParts,
  buildUrlFromParts,
  unixToIso,
  isoToUnix
} from '../src/lib/codec.js';

test('URL-encodes and decodes Korean query text', () => {
  const encoded = encodeUrlComponent('서울 강남');
  assert.equal(encoded, '%EC%84%9C%EC%9A%B8%20%EA%B0%95%EB%82%A8');
  assert.equal(decodeUrlComponent(encoded).value, '서울 강남');
});

test('rejects malformed URL encoding', () => {
  const result = decodeUrlComponent('%E0%A4%A');
  assert.equal(result.ok, false);
});

test('Base64 round-trips Korean UTF-8 text', () => {
  const encoded = encodeBase64Utf8('안녕하세요 DevClean');
  assert.equal(decodeBase64Utf8(encoded).value, '안녕하세요 DevClean');
});

test('URL-safe Base64 decodes without padding', () => {
  const encoded = encodeBase64Utf8('한글?', true);
  assert.equal(encoded.includes('+'), false);
  assert.equal(encoded.includes('/'), false);
  assert.equal(decodeBase64Utf8(encoded).value, '한글?');
});

test('invalid Base64 returns an error', () => {
  assert.equal(decodeBase64Utf8('@@@').ok, false);
});

test('parses and rebuilds URL query params including Korean values', () => {
  const parsed = parseUrlParts('https://example.com/search?q=한글&city=서울');
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.params, [
    { key: 'q', value: '한글' },
    { key: 'city', value: '서울' }
  ]);
  const rebuilt = buildUrlFromParts(parsed.href, [
    { key: 'q', value: '부산' },
    { key: 'n', value: '2' }
  ]);
  assert.match(rebuilt.href, /q=%EB%B6%80%EC%82%B0/);
  assert.match(rebuilt.href, /n=2/);
});

test('empty URL parse fails cleanly', () => {
  assert.equal(parseUrlParts('').ok, false);
  assert.equal(parseUrlParts('not a url').ok, false);
});

test('converts Unix seconds and milliseconds to ISO, UTC, and KST', () => {
  const sec = unixToIso('0', 's');
  assert.equal(sec.ok, true);
  assert.equal(sec.iso, '1970-01-01T00:00:00.000Z');
  assert.match(sec.utc, /1970-01-01 00:00:00 UTC/);
  assert.match(sec.kst, /1970-01-01 09:00:00 Asia\/Seoul/);

  const ms = unixToIso('1700000000000', 'auto');
  assert.equal(ms.unit, 'ms');
  assert.equal(ms.unixMs, 1700000000000);
});

test('converts ISO datetime back to Unix', () => {
  const result = isoToUnix('2026-12-24T00:00:00+09:00');
  assert.equal(result.ok, true);
  assert.equal(result.iso, '2026-12-23T15:00:00.000Z');
  assert.match(result.kst, /2026-12-24 00:00:00 Asia\/Seoul/);
});

test('rejects empty and invalid timestamps', () => {
  assert.equal(unixToIso('').ok, false);
  assert.equal(isoToUnix('not-a-date').ok, false);
});
