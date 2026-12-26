import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { GUIDES, SITE } from '../src/guides-data.js';

const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
const home = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('there are 24 bilingual guide definitions', () => {
  assert.equal(GUIDES.length, 24);
  assert.equal(GUIDES.filter((guide) => guide.lang === 'en').length, 12);
  assert.equal(GUIDES.filter((guide) => guide.lang === 'ko').length, 12);
});

test('each guide page exists with canonical, Open Graph, FAQ, HowTo, and tool deep links', () => {
  for (const guide of GUIDES) {
    const path = new URL(`../${guide.slug}/index.html`, import.meta.url);
    assert.equal(existsSync(path), true, `${guide.slug} is missing`);
    const html = readFileSync(path, 'utf8');
    assert.match(html, new RegExp(`rel="canonical" href="${SITE}/${guide.slug}/"`));
    assert.match(html, /property="og:title"/);
    assert.match(html, /property="og:url"/);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /"@type":"HowTo"/);
    assert.match(html, new RegExp(`\\.\\.\\/\\?tab=${guide.tab}&lang=${guide.lang}`));
    assert.match(html, /https:\/\/jinkimshcn\.github\.io\/sheetfix-local\//);
    assert.match(html, /https:\/\/jinkimshcn\.github\.io\/imgclean-local\//);
    assert.match(html, /https:\/\/jinkimshcn\.github\.io\/pdf-local\//);
    assert.match(html, /https:\/\/jinkimshcn\.github\.io\/qr-local\//);
    assert.match(html, /https:\/\/jinkimshcn\.github\.io\/kbeauty-local\//);
    assert.match(html, /http-equiv="Content-Security-Policy"/);
    assert.match(html, /connect-src 'none'/);
    assert.match(html, /id="guide-main" tabindex="-1"/);
    const utmLang = guide.lang === 'en' ? 'en' : 'kr';
    assert.match(html, new RegExp(`utm_source=devclean-local&amp;utm_medium=guide_cta&amp;utm_campaign=guide_free&amp;utm_content=${utmLang}`));
    assert.match(html, new RegExp(`utm_source=devclean-local&amp;utm_medium=footer_cta&amp;utm_campaign=pack_free&amp;utm_content=${utmLang}`));
    if (guide.lang === 'en') {
      assert.match(html, /devclean-regex-json-ops-toolkit/);
      assert.match(html, /devclean-regex-json-cheatsheet-free/);
    } else {
      assert.match(html, /devclean-kr-regex-json-automation-toolkit/);
      assert.match(html, /devclean-kr-regex-json-cheatsheet-free/);
    }
    assert.equal(html.includes('<h1>'), true);
    assert.equal(/<h[1-3][^>]*>[^<]*\.<\/h[1-3]>/.test(html), false, `${guide.slug} heading has a trailing period`);
  }
});

test('sitemap lists the homepage and all 24 canonical guide URLs', () => {
  const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  assert.equal(locs.length, 25);
  assert.equal(locs[0], `${SITE}/`);
  for (const guide of GUIDES) {
    assert.equal(locs.includes(`${SITE}/${guide.slug}/`), true, `${guide.slug} missing from sitemap`);
  }
  assert.match(robots, new RegExp(`Sitemap: ${SITE}/sitemap\\.xml`));
});

test('homepage includes a collapsible guides index host', () => {
  assert.match(home, /id="guides"/);
  assert.match(home, /id="guide-index"/);
  assert.match(home, /rel="canonical" href="https:\/\/jinkimshcn\.github\.io\/devclean-local\/"/);
});
