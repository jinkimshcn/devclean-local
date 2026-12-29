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
if (await page.locator('#result-cta').isVisible()) {
  errors.push('Result CTA should stay hidden until a result exists');
}
if (!(await page.locator('#hero-try').isVisible())) {
  errors.push('Hero try-example button missing on first screen');
}
const heroTitle = (await page.locator('h1').textContent()) || '';
if (!/Paste, clean, and convert/i.test(heroTitle)) {
  errors.push(`EN benefit headline missing: ${heroTitle}`);
}
await page.click('#hero-try');
await page.waitForFunction(() => document.getElementById('json-output').value.includes('Jin'));
await page.click('#json-clear');
await page.click('#hero-try');
await page.waitForFunction(() => document.getElementById('json-output').value.includes('Jin'));
await page.click('#json-csv');
await page.waitForFunction(() => document.getElementById('json-output').value.includes('name,city'));

await page.click('[data-tab="regex"]');
await page.click('#hero-try');
await page.waitForFunction(() => document.getElementById('regex-highlight').innerText.includes('010-1234-5678'));
await page.click('#regex-extract-dedupe');
await page.waitForFunction(() => document.getElementById('regex-output').value.includes('010-1234-5678'));

await page.click('[data-tab="text"]');
await page.click('#hero-try');
await page.waitForFunction(() => document.getElementById('text-output').value.includes('Seoul'));
await page.click('#text-dedupe');
await page.waitForFunction(() => document.getElementById('text-output').value.includes('Seoul'));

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
await page.click('#hero-try');
await page.waitForFunction(() => Number(document.getElementById('diff-added').textContent) >= 1);

await page.click('#lang-btn');
await page.waitForFunction(() => document.documentElement.lang === 'ko');
const url = page.url();
if (!url.includes('lang=ko') || !url.includes('tab=diff')) {
  errors.push(`Deep link mismatch: ${url}`);
}

await page.click('[data-tab="jwt"]');
await page.click('#hero-try');
await page.waitForFunction(() => document.getElementById('jwt-payload').value.includes('김진'));
const jwtBadge = await page.locator('#jwt-badge').textContent();
if (!jwtBadge || !/Valid|Expired|유효|만료/.test(jwtBadge)) {
  errors.push(`JWT badge missing status: ${jwtBadge}`);
}

await page.click('[data-tab="cron"]');
await page.click('#hero-try');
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
const KR_PAID = 'https://jinkim6.gumroad.com/l/devclean-kr-regex-json-automation-toolkit?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=kr';
const KR_FREE = 'https://jinkim6.gumroad.com/l/devclean-kr-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=secondary_free&utm_content=kr';
const KR_FOOTER = 'https://jinkim6.gumroad.com/l/devclean-kr-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=footer_cta&utm_campaign=pack_free&utm_content=kr';
const EN_PAID = 'https://jinkim6.gumroad.com/l/devclean-regex-json-ops-toolkit?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=en';
const EN_FREE = 'https://jinkim6.gumroad.com/l/devclean-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=secondary_free&utm_content=en';
const EN_FOOTER = 'https://jinkim6.gumroad.com/l/devclean-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=footer_cta&utm_campaign=pack_free&utm_content=en';

const gumroadCount = await page.locator('a[href*="jinkim6.gumroad.com"]').count();
if (gumroadCount !== 3) errors.push(`Expected 3 homepage Gumroad links, found ${gumroadCount}`);
const krFooter = await page.locator('#footer-gumroad').getAttribute('href');
if (krFooter !== KR_FOOTER) errors.push(`KR footer CTA mismatch: ${krFooter}`);

await page.click('[data-tab="json"]');
if (!(await page.locator('#result-cta').isVisible())) {
  errors.push('JSON result CTA missing after conversion');
}
const krPaid = await page.locator('#result-cta-paid').getAttribute('href');
const krFree = await page.locator('#result-cta-free').getAttribute('href');
if (krPaid !== KR_PAID) errors.push(`KR paid result CTA mismatch: ${krPaid}`);
if (krFree !== KR_FREE) errors.push(`KR free result CTA mismatch: ${krFree}`);
const krPaidCopy = await page.locator('#result-cta-paid').textContent();
if (!krPaidCopy?.includes('유료 툴킷')) errors.push(`KR paid CTA copy mismatch: ${krPaidCopy}`);

await page.click('[data-tab="text"]');
if (!(await page.locator('#result-cta').isVisible())) {
  errors.push('Text result CTA missing after cleanup');
}
await page.click('[data-tab="codec"]');
if (!(await page.locator('#result-cta').isVisible())) {
  errors.push('Encode result CTA missing after conversion');
}

await page.click('#lang-btn');
await page.waitForFunction(() => document.documentElement.lang === 'en');
const enPaid = await page.locator('#result-cta-paid').getAttribute('href');
const enFree = await page.locator('#result-cta-free').getAttribute('href');
const enFooter = await page.locator('#footer-gumroad').getAttribute('href');
if (enPaid !== EN_PAID) errors.push(`EN paid result CTA mismatch: ${enPaid}`);
if (enFree !== EN_FREE) errors.push(`EN free result CTA mismatch: ${enFree}`);
if (enFooter !== EN_FOOTER) errors.push(`EN footer CTA mismatch: ${enFooter}`);
const enPaidCopy = await page.locator('#result-cta-paid').textContent();
if (!enPaidCopy?.includes('paid toolkit')) errors.push(`EN paid CTA copy mismatch: ${enPaidCopy}`);
await page.click('[data-tab="cron"]');
if (!(await page.locator('#result-cta').isVisible())) {
  errors.push('Cron result CTA missing after next-run listing');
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
if (!(await page.locator('#hero-try').isVisible())) {
  errors.push('Hero try-example button not visible on mobile first screen');
}
await page.click('#hero-try');
await page.waitForFunction(() => document.getElementById('json-output').value.includes('Jin'));
if (!(await page.locator('#json-output').isVisible())) {
  errors.push('JSON output missing after mobile try-example');
}

const tryCount = await page.locator('[data-i18n="tryExample"]').count();
if (tryCount !== 1) errors.push(`Expected 1 try-example button, found ${tryCount}`);
const mobileHeader = await page.locator('.topbar').evaluate((el) => {
  const rect = el.getBoundingClientRect();
  return { height: rect.height, position: getComputedStyle(el).position };
});
if (mobileHeader.height > 80) errors.push(`Mobile header height ${mobileHeader.height} exceeds 80px`);
if (mobileHeader.position !== 'sticky') errors.push(`Mobile header position ${mobileHeader.position}`);

const hangul = /[\uAC00-\uD7A3\u3131-\u318E]/;
await page.setViewportSize({ width: 1280, height: 800 });
await page.goto(`${base}?tab=json&lang=en`, { waitUntil: 'networkidle' });
const exampleTabs = ['json', 'regex', 'text', 'codec', 'diff', 'jwt', 'cron'];
for (const tab of exampleTabs) {
  if (tab !== 'json') await page.click(`[data-tab="${tab}"]`);
  await page.click('#hero-try');
  await page.waitForTimeout(150);
  const visible = await page.evaluate(() => document.body.innerText);
  if (hangul.test(visible)) {
    const hit = visible.match(hangul);
    errors.push(`EN mode Hangul after ${tab} example: ${hit && hit[0]}`);
  }
}
const desktopTryCount = await page.locator('[data-i18n="tryExample"]').count();
if (desktopTryCount !== 1) errors.push(`Expected 1 desktop try-example button, found ${desktopTryCount}`);

async function contrastRatio(page, selector) {
  return page.locator(selector).evaluate((el) => {
    const parse = (value) => {
      const match = String(value).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
    };
    const lin = (channel) => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const style = getComputedStyle(el);
    const fg = parse(style.color);
    const bg = parse(style.backgroundColor);
    if (!fg || !bg) return 0;
    const lighter = Math.max(lum(fg), lum(bg));
    const darker = Math.min(lum(fg), lum(bg));
    return (lighter + 0.05) / (darker + 0.05);
  });
}

async function assertPrimaryContrast(page, label) {
  const selectors = ['#hero-try'];
  if (await page.locator('#result-cta-paid').isVisible()) selectors.push('#result-cta-paid');
  for (const selector of selectors) {
    const button = page.locator(selector);
    if (!(await button.isVisible())) continue;
    const states = [
      ['default', async () => {}],
      ['hover', async () => { await button.hover(); }],
      ['focus', async () => { await button.focus(); }]
    ];
    for (const [state, apply] of states) {
      await apply();
      const ratio = await contrastRatio(page, selector);
      if (ratio < 4.5) {
        errors.push(`${label} ${selector} ${state} contrast ${ratio.toFixed(2)} < 4.5`);
      }
    }
  }
}

for (const contrastCase of [
  { name: 'desktop-kr', width: 1280, height: 800, path: '?lang=ko' },
  { name: 'desktop-en', width: 1280, height: 800, path: '?lang=en' },
  { name: 'mobile-kr', width: 390, height: 844, path: '?lang=ko' },
  { name: 'mobile-en', width: 390, height: 844, path: '?lang=en' }
]) {
  await page.setViewportSize({ width: contrastCase.width, height: contrastCase.height });
  await page.goto(`${base}${contrastCase.path}`, { waitUntil: 'networkidle' });
  await assertPrimaryContrast(page, `${contrastCase.name} first`);
  await page.click('#hero-try');
  await page.waitForFunction(() => document.getElementById('json-output').value.length > 0);
  await assertPrimaryContrast(page, `${contrastCase.name} result`);
}

await browser.close();

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('browser-check ok');
