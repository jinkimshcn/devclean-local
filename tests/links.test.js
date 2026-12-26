import test from 'node:test';
import assert from 'node:assert/strict';
import { gumroadLinks, resultCtaLinks, utmLang } from '../src/links.js';

test('utm language maps Korean UI to kr', () => {
  assert.equal(utmLang('ko'), 'kr');
  assert.equal(utmLang('en'), 'en');
});

test('result CTAs use result_cta medium and mode-specific campaigns', () => {
  const json = resultCtaLinks('ko', 'json');
  assert.equal(json.primary, 'free');
  assert.match(json.free, /devclean-kr-regex-json-cheatsheet-free\?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=json_free&utm_content=kr/);
  assert.match(json.paid, /utm_campaign=json_paid&utm_content=kr/);

  const encode = resultCtaLinks('en', 'codec');
  assert.equal(encode.primary, 'free');
  assert.match(encode.free, /devclean-regex-json-cheatsheet-free\?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=encode_free&utm_content=en/);

  const text = resultCtaLinks('en', 'text');
  assert.equal(text.primary, 'free');
  assert.match(text.free, /devclean-regex-json-cheatsheet-free\?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=text_free&utm_content=en/);
  assert.match(text.paid, /devclean-regex-json-ops-toolkit\?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=text_paid&utm_content=en/);

  const cron = resultCtaLinks('ko', 'cron');
  assert.equal(cron.primary, 'free');
  assert.match(cron.free, /utm_campaign=cron_free&utm_content=kr/);
  assert.match(cron.paid, /utm_campaign=cron_paid&utm_content=kr/);
});

test('footer and guide pack links include campaign and language content', () => {
  const footer = gumroadLinks('en', 'footer_cta', 'pack');
  assert.match(footer.free, /utm_source=devclean-local&utm_medium=footer_cta&utm_campaign=pack_free&utm_content=en/);
  assert.match(footer.paid, /utm_medium=footer_cta&utm_campaign=pack_paid&utm_content=en/);
  const guide = gumroadLinks('ko', 'guide_cta', 'guide');
  assert.match(guide.free, /utm_medium=guide_cta&utm_campaign=guide_free&utm_content=kr/);
});
