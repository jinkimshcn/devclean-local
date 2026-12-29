import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STRINGS } from '../src/i18n.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

test('JSON workspace puts the example action and editors before conversion settings', () => {
  const heroAt = html.indexOf('id="hero-try"');
  const inputAt = html.indexOf('id="json-input"');
  const delimAt = html.indexOf('id="json-delim"');
  assert.ok(heroAt > 0 && inputAt > heroAt && delimAt > inputAt);
});

test('hero try-example loads the JSON sample and pretty-prints', () => {
  assert.match(main, /\$\('hero-try'\)\.addEventListener\('click', loadCurrentExample\)/);
  assert.match(main, /runJson\('pretty'\)/);
});

test('text sample writes a cleaned result in one click', () => {
  assert.match(main, /applyText\(dedupeLines\(samples\(\)\.text\)\)/);
});

test('exactly one try-example button loads and runs the current sample', () => {
  assert.equal((html.match(/data-i18n="tryExample"/g) || []).length, 1);
  assert.equal((html.match(/id="hero-try"/g) || []).length, 1);
  assert.equal(html.includes('id="json-sample"'), false);
  assert.equal(html.includes('id="regex-sample"'), false);
  assert.equal(html.includes('btn-example'), false);
  assert.match(html, /id="hero-try"[^>]*class="btn btn-primary"|class="btn btn-primary"[^>]*id="hero-try"/);
  assert.equal(html.includes('hero-kicker'), false);
  assert.match(main, /function loadCurrentExample/);
});

test('English UI strings contain no Hangul', () => {
  const hangul = /[\uAC00-\uD7A3\u3131-\u318E]/;
  for (const [key, value] of Object.entries(STRINGS.en)) {
    if (typeof value !== 'string') continue;
    assert.equal(hangul.test(value), false, `en.${key} contains Hangul`);
  }
});

test('regex sample fills the extract list', () => {
  assert.match(main, /extractRegex\(false\)/);
});

test('mobile tabs stay on one scrollable row', () => {
  assert.match(css, /flex-wrap:\s*nowrap/);
  assert.match(css, /overflow-x:\s*auto/);
});

test('trust chips stay local-only and do not add Gumroad links', () => {
  assert.match(html, /data-i18n="trustNoSignup"/);
  assert.match(html, /data-i18n="trustNoUpload"/);
  assert.equal((html.match(/class="trust-row"/g) || []).length, 1);
  assert.equal((html.match(/<li data-i18n="trust/g) || []).length, 3);
  assert.equal((html.match(/class="privacy"/g) || []).length, 1);
  assert.equal(html.includes('hero-kicker'), false);
  assert.equal((html.match(/https:\/\/jinkim6\.gumroad\.com/g) || []).length, 3);
  assert.equal(STRINGS.en.trustNoSignup, 'No signup');
});

test('mobile header stays compact and result panels clear the sticky bar', () => {
  assert.match(css, /max-height:\s*80px/);
  assert.match(css, /position:\s*sticky/);
  assert.match(css, /scroll-margin-top:\s*calc\(var\(--header-h\)/);
  assert.match(main, /syncHeaderOffset/);
});

test('JSON input and output columns align at the top', () => {
  assert.match(css, /\.grid-2\s*\{[^}]*align-items:\s*start/s);
  assert.match(css, /\.field\s*\{[^}]*align-content:\s*start/s);
});

test('privacy badge copy stays short in both languages', () => {
  assert.equal(STRINGS.ko.privacyBadge, '로컬 처리 · 서버 전송 없음');
  assert.equal(STRINGS.en.privacyBadge, 'Local only · stays on device');
  assert.ok(STRINGS.ko.privacyBadge.length <= 18);
  assert.ok(STRINGS.en.privacyBadge.length <= 28);
});
