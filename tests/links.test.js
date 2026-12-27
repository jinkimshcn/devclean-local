import test from 'node:test';
import assert from 'node:assert/strict';
import { footerFreeLink, gumroadLinks, resultCtaLinks, utmLang } from '../src/links.js';

test('utm language maps Korean UI to kr', () => {
  assert.equal(utmLang('ko'), 'kr');
  assert.equal(utmLang('en'), 'en');
});

test('result CTAs use exact primary paid and secondary free KR/EN URLs', () => {
  const ko = resultCtaLinks('ko');
  assert.equal(ko.primary, 'paid');
  assert.equal(
    ko.paid,
    'https://jinkim6.gumroad.com/l/devclean-kr-regex-json-automation-toolkit?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=kr'
  );
  assert.equal(
    ko.free,
    'https://jinkim6.gumroad.com/l/devclean-kr-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=secondary_free&utm_content=kr'
  );

  const en = resultCtaLinks('en');
  assert.equal(en.primary, 'paid');
  assert.equal(
    en.paid,
    'https://jinkim6.gumroad.com/l/devclean-regex-json-ops-toolkit?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=en'
  );
  assert.equal(
    en.free,
    'https://jinkim6.gumroad.com/l/devclean-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=secondary_free&utm_content=en'
  );
});

test('footer free starter links stay on the $0 pack with footer_cta medium', () => {
  assert.equal(
    footerFreeLink('ko'),
    'https://jinkim6.gumroad.com/l/devclean-kr-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=footer_cta&utm_campaign=pack_free&utm_content=kr'
  );
  assert.equal(
    footerFreeLink('en'),
    'https://jinkim6.gumroad.com/l/devclean-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=footer_cta&utm_campaign=pack_free&utm_content=en'
  );
});

test('guide pack links include campaign and language content', () => {
  const footer = gumroadLinks('en', 'footer_cta', 'pack');
  assert.match(footer.free, /utm_source=devclean-local&utm_medium=footer_cta&utm_campaign=pack_free&utm_content=en/);
  assert.match(footer.paid, /utm_medium=footer_cta&utm_campaign=pack_paid&utm_content=en/);
  const guide = gumroadLinks('ko', 'guide_cta', 'guide');
  assert.match(guide.free, /utm_medium=guide_cta&utm_campaign=guide_free&utm_content=kr/);
});
