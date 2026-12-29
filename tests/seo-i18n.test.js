import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STRINGS, TABS } from '../src/i18n.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');

test('index.html includes title, description, OpenGraph, and WebApplication JSON-LD', () => {
  assert.match(html, /<title>DevClean Local/);
  assert.match(html, /name="description"/);
  assert.match(html, /property="og:title"/);
  assert.match(html, /property="og:description"/);
  assert.match(html, /property="og:image"/);
  assert.match(html, /"@type": "WebApplication"/);
  assert.match(html, /SheetFix Local|sheetfix-local/);
});

test('robots and sitemap exist', () => {
  assert.match(robots, /Sitemap:/);
  assert.match(sitemap, /<urlset/);
  assert.match(sitemap, /https:\/\/jinkimshcn\.github\.io\/devclean-local\//);
});

test('EN and KR dictionaries share the same keys', () => {
  assert.deepEqual(Object.keys(STRINGS.en).sort(), Object.keys(STRINGS.ko).sort());
});

test('headings and labels omit trailing periods', () => {
  for (const lang of ['en', 'ko']) {
    for (const [key, value] of Object.entries(STRINGS[lang])) {
      if (typeof value !== 'string') continue;
      if (['title', 'description', 'footerNote'].includes(key) || key.startsWith('resultCta')) continue;
      assert.equal(value.endsWith('.'), false, `${lang}.${key} has a trailing period`);
    }
  }
});

test('tab ids cover all seven tools', () => {
  assert.deepEqual(TABS, ['json', 'regex', 'text', 'codec', 'diff', 'jwt', 'cron']);
});

test('homepage includes JWT and Cron panels with local-only JWT notice', () => {
  assert.match(html, /data-tab="jwt"/);
  assert.match(html, /data-tab="cron"/);
  assert.match(html, /id="panel-jwt"/);
  assert.match(html, /id="panel-cron"/);
  assert.match(html, /100% Local — Signature Not Verified & Token Never Sent Anywhere/);
});

test('homepage footer and CTA link sister tools and Gumroad packs with UTM', () => {
  assert.match(html, /https:\/\/jinkimshcn\.github\.io\/sheetfix-local\//);
  assert.match(html, /https:\/\/jinkimshcn\.github\.io\/imgclean-local\//);
  assert.match(html, /https:\/\/jinkimshcn\.github\.io\/pdf-local\//);
  assert.match(html, /https:\/\/jinkimshcn\.github\.io\/qr-local\//);
  assert.match(html, /https:\/\/jinkimshcn\.github\.io\/kbeauty-local\//);
  assert.match(html, /K-Beauty Local/);
  assert.match(html, /id="footer-gumroad"/);
  assert.match(html, /devclean-kr-regex-json-cheatsheet-free\?utm_source=devclean-local&amp;utm_medium=footer_cta&amp;utm_campaign=pack_free&amp;utm_content=kr/);
  assert.equal(html.includes('id="gumroad-cta"'), false);
  assert.equal(html.includes('https://jinkim6.gumroad.com/"'), false);
  assert.equal((html.match(/https:\/\/jinkim6\.gumroad\.com/g) || []).length, 3);
});

test('index.html includes the Google Search Console verification tag', () => {
  assert.match(html, /<meta name="google-site-verification" content="mxK98tR5WlJCBDQMYTrxXlJ8VPRVt_---oWSYVXvLMU" \/>/);
});

test('homepage compresses Gumroad CTAs to one paid and one free result pair', () => {
  assert.match(html, /class="result-cta hidden" id="result-cta" data-result-cta="shared"/);
  assert.equal((html.match(/data-result-cta="/g) || []).length, 1);
  assert.match(html, /id="result-cta-paid"[^>]*href="https:\/\/jinkim6\.gumroad\.com\/l\/devclean-kr-regex-json-automation-toolkit\?utm_source=devclean-local&amp;utm_medium=result_cta&amp;utm_campaign=primary_paid&amp;utm_content=kr"/);
  assert.match(html, /id="result-cta-free"[^>]*href="https:\/\/jinkim6\.gumroad\.com\/l\/devclean-kr-regex-json-cheatsheet-free\?utm_source=devclean-local&amp;utm_medium=result_cta&amp;utm_campaign=secondary_free&amp;utm_content=kr"/);
  assert.match(html, /결과가 준비되었습니다/);
  assert.equal(html.includes('utm_campaign=json_free'), false);
  assert.equal(html.includes('utm_campaign=json_paid'), false);
});

test('homepage first screen has a benefit headline and try-example action', () => {
  assert.match(html, /id="hero-try"/);
  assert.match(html, /data-i18n="heroTitle"/);
  assert.match(html, /data-i18n="tryExample"/);
  assert.match(html, /예시로 체험/);
  assert.equal(STRINGS.ko.tryExample, '예시로 체험');
  assert.equal(STRINGS.en.tryExample, 'Try an example');
  assert.equal(STRINGS.ko.heroTitle.endsWith('.'), false);
  assert.equal(STRINGS.en.heroTitle.endsWith('.'), false);
});

test('homepage includes CSP, referrer policy, skip target, and live regions', () => {
  assert.match(html, /http-equiv="Content-Security-Policy"/);
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /name="referrer" content="strict-origin-when-cross-origin"/);
  assert.match(html, /id="tool"[^>]*tabindex="-1"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /role="alert"/);
  assert.match(html, /id="panel-json"/);
  assert.match(html, /class="panel active" id="panel-json"/);
});

test('client scripts avoid innerHTML assignment sinks', async () => {
  const { readFileSync } = await import('node:fs');
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.equal(main.includes('innerHTML'), false);
});
