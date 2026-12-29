import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STRINGS } from '../src/i18n.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

test('JSON workspace puts the example action and editors before conversion settings', () => {
  const sampleAt = html.indexOf('id="json-sample"');
  const inputAt = html.indexOf('id="json-input"');
  const delimAt = html.indexOf('id="json-delim"');
  assert.ok(sampleAt > 0 && inputAt > sampleAt && delimAt > inputAt);
});

test('hero try-example loads the JSON sample and pretty-prints', () => {
  assert.match(main, /\$\('hero-try'\)\.addEventListener\('click'/);
  assert.match(main, /runJson\('pretty'\)/);
});

test('text sample writes a cleaned result in one click', () => {
  assert.match(main, /applyText\(dedupeLines\(SAMPLES\.text\)\)/);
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
  assert.equal((html.match(/https:\/\/jinkim6\.gumroad\.com/g) || []).length, 3);
  assert.equal(STRINGS.en.trustNoSignup, 'No signup');
});
