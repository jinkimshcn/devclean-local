import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countText,
  trimLines,
  removeBlankLines,
  dedupeLines,
  sortLines,
  wrapLines,
  convertCase,
  toSqlInList
} from '../src/lib/text.js';

test('counts Korean lines, characters, and words', () => {
  const stats = countText('서울 부산\n제주');
  assert.equal(stats.lines, 2);
  assert.equal(stats.words, 3);
  assert.equal(stats.chars, 8);
});

test('empty input counters stay at zero', () => {
  assert.deepEqual(countText(''), { chars: 0, charsNoSpace: 0, lines: 0, words: 0 });
});

test('trims, drops blanks, and dedupes while preserving order', () => {
  const src = '  서울 \n\n부산\n서울\n  부산';
  assert.equal(trimLines(src), '서울\n\n부산\n서울\n부산');
  assert.equal(removeBlankLines(trimLines(src)), '서울\n부산\n서울\n부산');
  assert.equal(dedupeLines(removeBlankLines(trimLines(src))), '서울\n부산');
});

test('sorts alphabetically, numerically, and by length', () => {
  assert.equal(sortLines('b\na\nc', 'az'), 'a\nb\nc');
  assert.equal(sortLines('b\na\nc', 'za'), 'c\nb\na');
  assert.equal(sortLines('item 10\nitem 2\nitem 1', 'numeric'), 'item 1\nitem 2\nitem 10');
  assert.equal(sortLines('가나다\n가\n가나', 'length'), '가\n가나\n가나다');
});

test('wraps lines for SQL IN lists and markdown bullets', () => {
  assert.equal(wrapLines('KR\nUS', "'", "',"), "'KR',\n'US',");
  assert.equal(wrapLines('alpha\nbeta', '- ', ''), '- alpha\n- beta');
  assert.equal(toSqlInList(" 서울 \n\nO'Brien\n부산"), "('서울', 'O''Brien', '부산')");
});

test('converts case including Korean-safe upper and lower', () => {
  assert.equal(convertCase('Hello World', 'upper'), 'HELLO WORLD');
  assert.equal(convertCase('Hello World', 'camel'), 'helloWorld');
  assert.equal(convertCase('Hello World', 'snake'), 'hello_world');
  assert.equal(convertCase('Hello World', 'kebab'), 'hello-world');
  assert.equal(convertCase('한글 ABC', 'lower'), '한글 abc');
});
