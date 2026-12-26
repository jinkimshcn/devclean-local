import test from 'node:test';
import assert from 'node:assert/strict';
import { parseJson, validateJson, prettyJson, minifyJson } from '../src/lib/json.js';
import { parseCsv, toCsv } from '../src/lib/csv.js';
import { convertJsonTool, jsonArrayToCsv, jsonArrayToMarkdown, csvToJson } from '../src/lib/convert.js';

test('pretty-prints and minifies Korean JSON', () => {
  const src = '{"이름":"김진","도시":"서울"}';
  const pretty = prettyJson(src);
  assert.equal(pretty.ok, true);
  assert.match(pretty.value, /"이름": "김진"/);
  const mini = minifyJson(pretty.value);
  assert.equal(mini.value, '{"이름":"김진","도시":"서울"}');
});

test('reports line and column for malformed JSON', () => {
  const src = '{\n  "a": 1,\n  "b": \n}';
  const result = validateJson(src);
  assert.equal(result.ok, false);
  assert.equal(result.error.line, 4);
  assert.ok(result.error.column >= 1);
});

test('rejects empty JSON input', () => {
  const result = validateJson('   ');
  assert.equal(result.ok, false);
  assert.equal(result.error.line, 1);
  assert.equal(result.error.column, 1);
});

test('rejects trailing commas and leftover tokens', () => {
  assert.equal(validateJson('[1,2,]').ok, false);
  assert.equal(validateJson('{"a":1} extra').ok, false);
});

test('parses unicode escapes and nested structures', () => {
  const value = parseJson('{"k":"\\uD55C\\uAE00","n":[true,null,1.5e2]}');
  assert.equal(value.k, '한글');
  assert.deepEqual(value.n, [true, null, 150]);
});

test('converts JSON array of objects to CSV and Markdown', () => {
  const src = '[{"name":"김진","city":"서울"},{"name":"Ada","city":"Busan","note":"a|b"}]';
  const csv = jsonArrayToCsv(src);
  assert.match(csv, /^name,city,note/);
  assert.match(csv, /김진,서울/);
  const md = jsonArrayToMarkdown(src);
  assert.match(md, /\| name \| city \| note \|/);
  assert.match(md, /a\\\|b/);
});

test('CSV with quotes and Korean values converts to JSON', () => {
  const csv = 'name,note\n"Kim, Jin","said ""hello"""\n김진,서울';
  const result = csvToJson(csv);
  assert.equal(result.data[0].name, 'Kim, Jin');
  assert.equal(result.data[0].note, 'said "hello"');
  assert.equal(result.data[1].name, '김진');
});

test('round-trips CSV escaping', () => {
  const rows = [['a', 'b,c'], ['김', '줄\n바꿈']];
  const parsed = parseCsv(toCsv(rows));
  assert.deepEqual(parsed, rows);
});

test('JSON to CSV fails clearly when value is not an array', () => {
  const result = convertJsonTool('{"a":1}', 'csv');
  assert.equal(result.ok, false);
  assert.match(result.error.message, /array/i);
});

test('empty CSV converts to empty JSON array', () => {
  const result = convertJsonTool('', 'csv-to-json');
  assert.equal(result.ok, true);
  assert.equal(result.value, '[]');
});
