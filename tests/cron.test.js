import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CRON_PRESETS,
  buildCronExpression,
  explainCron,
  nextCronRuns,
  parseCron
} from '../src/lib/cron.js';

const FROM = new Date('2026-12-25T00:00:00+09:00');

test('parses a standard 5-field cron expression with ranges, lists, and steps', () => {
  const parsed = parseCron('*/5 9-18 1,15 * 1-5');
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.fields.minute.values, [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
  assert.equal(parsed.fields.hour.values[0], 9);
  assert.equal(parsed.fields.hour.values.at(-1), 18);
  assert.deepEqual(parsed.fields.dom.values, [1, 15]);
  assert.deepEqual(parsed.fields.dow.values, [1, 2, 3, 4, 5]);
});

test('accepts month and weekday names and treats 7 as Sunday', () => {
  const parsed = parseCron('0 9 * JAN-MAR SUN,7');
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.fields.month.values, [1, 2, 3]);
  assert.deepEqual(parsed.fields.dow.values, [0]);
});

test('rejects expressions that are not 5 fields or are out of range', () => {
  assert.equal(parseCron('').ok, false);
  assert.equal(parseCron('* * * *').ok, false);
  assert.equal(parseCron('60 * * * *').ok, false);
  assert.equal(parseCron('* 24 * * *').ok, false);
});

test('explains common presets in English and Korean', () => {
  const dailyEn = explainCron('0 9 * * *', 'en');
  const dailyKo = explainCron('0 9 * * *', 'ko');
  assert.equal(dailyEn.ok, true);
  assert.match(dailyEn.text, /09:00/);
  assert.match(dailyKo.text, /09:00/);
  assert.match(explainCron('0 9 * * 1-5', 'en').text, /weekdays/);
  assert.match(explainCron('0 9 * * 1-5', 'ko').text, /평일/);
  assert.match(explainCron('*/5 * * * *', 'en').text, /every 5 minutes/);
  assert.match(explainCron('*/5 * * * *', 'ko').text, /5분마다/);
  assert.match(explainCron('*/5 9 * * *', 'en').text, /every 5 minutes during hour 09/);
  assert.match(explainCron('*/5 9 * * *', 'ko').text, /09시에 5분마다/);
});

test('computes the next 5 weekday 9 AM KST runs from a Friday midnight', () => {
  const result = nextCronRuns('0 9 * * 1-5', { from: FROM, count: 5 });
  assert.equal(result.ok, true);
  assert.equal(result.runs.length, 5);
  assert.match(result.runs[0].kst, /2026-12-25 09:00:00 Asia\/Seoul/);
  assert.match(result.runs[0].utc, /2026-12-25 00:00:00 UTC/);
  assert.match(result.runs[1].kst, /2026-12-28 09:00:00 Asia\/Seoul/);
  assert.match(result.runs[4].kst, /2026-12-31 09:00:00 Asia\/Seoul/);
});

test('computes the next 5 every-5-minute runs in KST and UTC', () => {
  const result = nextCronRuns('*/5 * * * *', { from: FROM, count: 5 });
  assert.equal(result.runs.length, 5);
  assert.match(result.runs[0].kst, /2026-12-25 00:05:00 Asia\/Seoul/);
  assert.match(result.runs[0].utc, /2026-12-24 15:05:00 UTC/);
  assert.match(result.runs[4].kst, /2026-12-25 00:25:00 Asia\/Seoul/);
});

test('presets and builder produce valid 5-field expressions', () => {
  assert.equal(CRON_PRESETS.length, 5);
  for (const preset of CRON_PRESETS) {
    assert.equal(parseCron(preset.expr).ok, true, preset.id);
    assert.equal(nextCronRuns(preset.expr, { from: FROM, count: 5 }).runs.length, 5, preset.id);
  }
  assert.equal(buildCronExpression({ minute: '0', hour: '9', dom: '*', month: '*', dow: '1-5' }), '0 9 * * 1-5');
});
