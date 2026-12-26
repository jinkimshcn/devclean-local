import test from 'node:test';
import assert from 'node:assert/strict';
import { diffLines, toSideBySide, toInline, prettyJsonIfPossible } from '../src/lib/diff.js';

test('identical texts report zero changes', () => {
  const result = diffLines('a\nb', 'a\nb');
  assert.equal(result.identical, true);
  assert.deepEqual(result.summary, { added: 0, removed: 0, unchanged: 2, changed: 0 });
});

test('detects added and removed Korean lines', () => {
  const result = diffLines('서울\n부산', '서울\n대구\n부산');
  assert.equal(result.summary.added, 1);
  assert.equal(result.summary.removed, 0);
  assert.equal(result.summary.unchanged, 2);
});

test('empty versus content marks every line added or removed', () => {
  const added = diffLines('', 'a\nb');
  assert.equal(added.summary.added, 2);
  const removed = diffLines('a\nb', '');
  assert.equal(removed.summary.removed, 2);
});

test('both empty inputs are identical', () => {
  const result = diffLines('', '');
  assert.equal(result.identical, true);
  assert.equal(result.ops.length, 0);
});

test('side-by-side aligns replacements', () => {
  const result = diffLines('one\ntwo', 'one\nTWO');
  const rows = toSideBySide(result.ops);
  assert.equal(rows[1].type, 'change');
  assert.equal(rows[1].left, 'two');
  assert.equal(rows[1].right, 'TWO');
});

test('inline view keeps line numbers', () => {
  const result = diffLines('a\nb', 'a\nc');
  const rows = toInline(result.ops);
  assert.equal(rows[0].leftNo, 1);
  assert.ok(rows.some((row) => row.type === 'del' && row.text === 'b'));
  assert.ok(rows.some((row) => row.type === 'add' && row.text === 'c'));
});

test('pretty JSON helper leaves invalid JSON unchanged', () => {
  assert.equal(prettyJsonIfPossible('{'), '{');
  assert.match(prettyJsonIfPossible('{"a":1}'), /"a": 1/);
});
