import { chromium } from 'playwright';
import { GUIDES } from '../src/guides-data.js';

const base = process.env.DEVCLEAN_URL || 'http://127.0.0.1:4174/devclean-local/';
const errors = [];

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/local/bin/google-chrome',
  args: ['--no-sandbox']
});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on('pageerror', (err) => errors.push(String(err)));
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text());
});

await page.goto(`${base}?tab=json&lang=en`, { waitUntil: 'networkidle' });
if (await page.locator('[data-result-cta="json"]').isVisible()) {
  errors.push('JSON result CTA should stay hidden until a result exists');
}
await page.click('#json-sample');
await page.waitForFunction(() => document.getElementById('json-output').value.includes('김진'));
await page.click('#json-csv');
await page.waitForFunction(() => document.getElementById('json-output').value.includes('name,city'));

await page.click('[data-tab="regex"]');
await page.click('#regex-sample');
await page.waitForFunction(() => document.getElementById('regex-highlight').innerText.includes('010-1234-5678'));
await page.click('#regex-extract-dedupe');
await page.waitForFunction(() => document.getElementById('regex-output').value.includes('010-1234-5678'));

await page.click('[data-tab="text"]');
await page.click('#text-sample');
await page.click('#text-dedupe');
await page.waitForFunction(() => document.getElementById('text-output').value.includes('서울'));

await page.click('[data-tab="codec"]');
await page.fill('#codec-input', '안녕하세요');
await page.click('#codec-b64-enc');
const b64 = await page.inputValue('#codec-output');
await page.fill('#codec-input', b64);
await page.click('#codec-b64-dec');
await page.waitForFunction(() => document.getElementById('codec-output').value === '안녕하세요');
await page.fill('#codec-unix', '0');
await page.selectOption('#codec-unit', 's');
await page.click('#codec-unix-go');
await page.waitForFunction(() => document.getElementById('time-kst').textContent.includes('09:00:00'));

await page.click('[data-tab="diff"]');
await page.click('#diff-sample');
await page.waitForFunction(() => Number(document.getElementById('diff-added').textContent) >= 1);

await page.click('#lang-btn');
await page.waitForFunction(() => document.documentElement.lang === 'ko');
const url = page.url();
if (!url.includes('lang=ko') || !url.includes('tab=diff')) {
  errors.push(`Deep link mismatch: ${url}`);
}

await page.click('[data-tab="jwt"]');
await page.click('#jwt-sample');
await page.waitForFunction(() => document.getElementById('jwt-payload').value.includes('김진'));
const jwtBadge = await page.locator('#jwt-badge').textContent();
if (!jwtBadge || !/Valid|Expired|유효|만료/.test(jwtBadge)) {
  errors.push(`JWT badge missing status: ${jwtBadge}`);
}

await page.click('[data-tab="cron"]');
await page.click('#cron-sample');
await page.waitForFunction(() => document.getElementById('cron-runs').querySelectorAll('tbody tr').length === 5);
const cronExplain = await page.locator('#cron-explain-text').textContent();
if (!cronExplain) errors.push('Cron explanation missing');

await page.click('#guides summary');
const guideLinks = await page.locator('#guide-index a').count();
if (guideLinks !== 24) errors.push(`Expected 24 guide links, found ${guideLinks}`);

const footerHrefs = await page.locator('.footer-links a').evaluateAll((nodes) => nodes.map((node) => node.href));
for (const expected of [
  'https://jinkimshcn.github.io/sheetfix-local/',
  'https://jinkimshcn.github.io/imgclean-local/',
  'https://jinkimshcn.github.io/pdf-local/',
  'https://jinkimshcn.github.io/qr-local/',
  'https://jinkimshcn.github.io/kbeauty-local/'
]) {
  if (!footerHrefs.some((href) => href.startsWith(expected.replace(/\/$/, '')))) {
    errors.push(`Missing footer link ${expected}`);
  }
}
const krPaid = await page.locator('#cta-paid').getAttribute('href');
const krFree = await page.locator('#cta-free').getAttribute('href');
if (!krPaid?.includes('devclean-kr-regex-json-automation-toolkit') || !krPaid.includes('utm_medium=footer_cta') || !krPaid.includes('utm_content=kr') || !krPaid.includes('utm_source=devclean-local')) {
  errors.push(`KR paid CTA mismatch: ${krPaid}`);
}
if (!krFree?.includes('devclean-kr-regex-json-cheatsheet-free') || !krFree.includes('utm_campaign=pack_free') || !krFree.includes('utm_medium=footer_cta')) {
  errors.push(`KR free CTA mismatch: ${krFree}`);
}

await page.click('[data-tab="json"]');
if (!(await page.locator('[data-result-cta="json"]').isVisible())) {
  errors.push('JSON result CTA missing after conversion');
}
const jsonPrimary = await page.locator('[data-result-cta="json"] .result-cta-primary').getAttribute('href');
if (!jsonPrimary?.includes('utm_medium=result_cta') || !jsonPrimary.includes('utm_campaign=json_free') || !jsonPrimary.includes('utm_content=kr')) {
  errors.push(`JSON result CTA mismatch: ${jsonPrimary}`);
}
await page.click('[data-tab="text"]');
if (!(await page.locator('[data-result-cta="text"]').isVisible())) {
  errors.push('Text result CTA missing after cleanup');
}
const textPrimary = await page.locator('[data-result-cta="text"] .result-cta-primary').getAttribute('href');
if (!textPrimary?.includes('devclean-kr-regex-json-cheatsheet-free') || !textPrimary.includes('utm_campaign=text_free') || !textPrimary.includes('utm_source=devclean-local')) {
  errors.push(`Text result CTA mismatch: ${textPrimary}`);
}
await page.click('[data-tab="codec"]');
if (!(await page.locator('[data-result-cta="codec"]').isVisible())) {
  errors.push('Encode result CTA missing after conversion');
}
const encodePrimary = await page.locator('[data-result-cta="codec"] .result-cta-primary').getAttribute('href');
if (!encodePrimary?.includes('utm_campaign=encode_free') || !encodePrimary.includes('cheatsheet-free')) {
  errors.push(`Encode result CTA mismatch: ${encodePrimary}`);
}

await page.click('#lang-btn');
await page.waitForFunction(() => document.documentElement.lang === 'en');
const enPaid = await page.locator('#cta-paid').getAttribute('href');
const enFree = await page.locator('#cta-free').getAttribute('href');
if (!enPaid?.includes('devclean-regex-json-ops-toolkit') || !enPaid.includes('utm_medium=footer_cta') || !enPaid.includes('utm_content=en') || !enPaid.includes('utm_source=devclean-local')) {
  errors.push(`EN paid CTA mismatch: ${enPaid}`);
}
if (!enFree?.includes('devclean-regex-json-cheatsheet-free') || !enFree.includes('utm_campaign=pack_free') || !enFree.includes('utm_medium=footer_cta')) {
  errors.push(`EN free CTA mismatch: ${enFree}`);
}
await page.click('[data-tab="cron"]');
if (!(await page.locator('[data-result-cta="cron"]').isVisible())) {
  errors.push('Cron result CTA missing after next-run listing');
}
const cronPrimary = await page.locator('[data-result-cta="cron"] .result-cta-primary').getAttribute('href');
if (!cronPrimary?.includes('devclean-regex-json-cheatsheet-free') || !cronPrimary.includes('utm_campaign=cron_free') || !cronPrimary.includes('utm_content=en')) {
  errors.push(`Cron result CTA mismatch: ${cronPrimary}`);
}
const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
if (!csp?.includes("connect-src 'none'")) {
  errors.push(`CSP missing connect-src none: ${csp}`);
}
const skipTab = await page.locator('#tool').getAttribute('tabindex');
if (skipTab !== '-1') errors.push(`Skip target tabindex mismatch: ${skipTab}`);
const verification = await page.locator('meta[name="google-site-verification"]').getAttribute('content');
if (verification !== 'mxK98tR5WlJCBDQMYTrxXlJ8VPRVt_---oWSYVXvLMU') {
  errors.push(`Search Console verification mismatch: ${verification}`);
}

for (const guide of GUIDES) {
  const response = await page.goto(`${base}${guide.slug}/`, { waitUntil: 'networkidle' });
  if (!response || response.status() !== 200) {
    errors.push(`Guide ${guide.slug} did not return 200`);
    continue;
  }
  const heading = await page.locator('h1').textContent();
  if (!heading) errors.push(`Guide ${guide.slug} missing h1`);
  const toolHref = await page.locator('.jump-btn').getAttribute('href');
  if (!toolHref || !toolHref.includes(`tab=${guide.tab}`) || !toolHref.includes(`lang=${guide.lang}`)) {
    errors.push(`Guide ${guide.slug} deep link mismatch: ${toolHref}`);
  }
}

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${base}?tab=json&lang=en`, { waitUntil: 'networkidle' });
const mobileVisible = await page.isVisible('#panel-json');
if (!mobileVisible) errors.push('JSON panel not visible on mobile viewport');

await browser.close();

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('browser-check ok');
