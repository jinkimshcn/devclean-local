import test from 'node:test';
import assert from 'node:assert/strict';
import { findMatches, extractMatches, compileRegex, REGEX_PRESETS, highlightMatches } from '../src/lib/regex.js';

test('honors case-insensitive and global flags', () => {
  const insensitive = findMatches('AbC abc', 'abc', 'gi');
  assert.equal(insensitive.matches.length, 2);
  const firstOnly = findMatches('AbC abc', 'abc', 'i');
  assert.equal(firstOnly.matches.length, 1);
  assert.equal(firstOnly.matches[0].match, 'AbC');
});

test('multiline and dotall flags work', () => {
  const multi = findMatches('a\nb', '^b', 'm');
  assert.equal(multi.matches[0].match, 'b');
  const dot = findMatches('a\nb', 'a.b', 's');
  assert.equal(dot.matches[0].match, 'a\nb');
});

test('returns capture groups including Korean text', () => {
  const result = findMatches('이름: 김진', '이름:\\s*(.+)', '');
  assert.equal(result.matches[0].groups[0].value, '김진');
});

test('extracts raw and deduped match lists', () => {
  const text = 'a1 a1 a2';
  const raw = extractMatches(text, 'a\\d', 'g', { dedupe: false });
  const deduped = extractMatches(text, 'a\\d', 'g', { dedupe: true });
  assert.deepEqual(raw.list, ['a1', 'a1', 'a2']);
  assert.deepEqual(deduped.list, ['a1', 'a2']);
});

test('invalid regex returns an error instead of throwing', () => {
  const compiled = compileRegex('(', 'g');
  assert.equal(compiled.ok, false);
  const found = findMatches('abc', '(', 'g');
  assert.equal(found.ok, false);
});

test('empty haystack yields no matches', () => {
  const result = findMatches('', 'a+', 'g');
  assert.equal(result.ok, true);
  assert.equal(result.matches.length, 0);
});

test('Korean phone and money presets match field samples', () => {
  const phone = REGEX_PRESETS.find((item) => item.id === 'kr-phone');
  const money = REGEX_PRESETS.find((item) => item.id === 'money');
  const phones = extractMatches(phone.sample, phone.pattern, phone.flags);
  const amounts = extractMatches(money.sample, money.pattern, money.flags);
  assert.ok(phones.list.some((item) => item.includes('010-1234-5678')));
  assert.ok(amounts.list.some((item) => item.includes('₩1,250,000')));
  assert.ok(amounts.list.some((item) => item.includes('$19.90')));
});

test('highlight splits text around matches', () => {
  const found = findMatches('xxAAyy', 'AA', 'g');
  const parts = highlightMatches('xxAAyy', found.matches);
  assert.deepEqual(parts, [
    { type: 'text', value: 'xx' },
    { type: 'match', value: 'AA' },
    { type: 'text', value: 'yy' }
  ]);
});

test('zero-length global matches do not hang', () => {
  const result = findMatches('ab', '^', 'gm');
  assert.equal(result.ok, true);
  assert.ok(result.matches.length >= 1);
});
