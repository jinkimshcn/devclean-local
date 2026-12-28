import { chromium } from 'playwright';

const base = process.env.DEVCLEAN_URL || 'http://127.0.0.1:4174/devclean-local/';
const KR_PAID = 'https://jinkim6.gumroad.com/l/devclean-kr-regex-json-automation-toolkit?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=kr';
const KR_FREE = 'https://jinkim6.gumroad.com/l/devclean-kr-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=secondary_free&utm_content=kr';
const KR_FOOTER = 'https://jinkim6.gumroad.com/l/devclean-kr-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=footer_cta&utm_campaign=pack_free&utm_content=kr';
const EN_PAID = 'https://jinkim6.gumroad.com/l/devclean-regex-json-ops-toolkit?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=en';
const EN_FREE = 'https://jinkim6.gumroad.com/l/devclean-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=secondary_free&utm_content=en';
const EN_FOOTER = 'https://jinkim6.gumroad.com/l/devclean-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=footer_cta&utm_campaign=pack_free&utm_content=en';

const cases = [
  { name: 'desktop-kr', width: 1280, height: 800, path: '?lang=ko', lang: 'ko' },
  { name: 'desktop-en', width: 1280, height: 800, path: '?lang=en', lang: 'en' },
  { name: 'mobile-kr', width: 390, height: 844, path: '?lang=ko', lang: 'ko' },
  { name: 'mobile-en', width: 390, height: 844, path: '?lang=en', lang: 'en' },
  { name: 'desktop-default', width: 1280, height: 800, path: '', lang: 'ko' }
];

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/local/bin/google-chrome',
  args: ['--no-sandbox']
});

const results = [];
let failed = false;

for (const testCase of cases) {
  const context = await browser.newContext({
    viewport: { width: testCase.width, height: testCase.height },
    locale: testCase.lang === 'en' ? 'en-US' : 'ko-KR'
  });
  const page = await context.newPage();
  const consoleErrors = [];
  const external = [];
  page.on('pageerror', (err) => consoleErrors.push(String(err)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('request', (req) => {
    const url = req.url();
    if (!url.startsWith('http://127.0.0.1:') && !url.startsWith('data:') && !url.startsWith('blob:')) {
      external.push(url);
    }
  });

  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });

  const response = await page.goto(`${base}${testCase.path}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const status = response?.status() ?? 0;
  const cls = await page.evaluate(() => window.__cls || 0);
  const cookies = await context.cookies();
  const gumroadCount = await page.locator('a[href*="jinkim6.gumroad.com"]').count();
  const paid = await page.locator('#result-cta-paid').getAttribute('href');
  const free = await page.locator('#result-cta-free').getAttribute('href');
  const footer = await page.locator('#footer-gumroad').getAttribute('href');
  const paidCopy = (await page.locator('#result-cta-paid').textContent()) || '';
  const htmlLang = await page.evaluate(() => document.documentElement.lang);
  const expected = testCase.lang === 'en'
    ? { paid: EN_PAID, free: EN_FREE, footer: EN_FOOTER, copy: 'paid toolkit' }
    : { paid: KR_PAID, free: KR_FREE, footer: KR_FOOTER, copy: '유료 툴킷' };

  await page.click('#json-sample');
  await page.waitForFunction(() => document.getElementById('json-output').value.length > 0);
  const ctaVisible = await page.locator('#result-cta').isVisible();

  if (testCase.lang === 'ko') {
    await page.click('#lang-btn');
    await page.waitForFunction(() => document.documentElement.lang === 'en');
  } else {
    await page.click('#lang-btn');
    await page.waitForFunction(() => document.documentElement.lang === 'ko');
  }
  const toggledPaid = await page.locator('#result-cta-paid').getAttribute('href');
  const toggledFree = await page.locator('#result-cta-free').getAttribute('href');
  const toggledCopy = (await page.locator('#result-cta-paid').textContent()) || '';
  const afterToggle = testCase.lang === 'ko'
    ? { paid: EN_PAID, free: EN_FREE, copy: 'paid toolkit' }
    : { paid: KR_PAID, free: KR_FREE, copy: '유료 툴킷' };

  const row = {
    name: testCase.name,
    status,
    cls: Number(cls.toFixed(4)),
    consoleErrors: consoleErrors.length,
    external: external.length,
    cookies: cookies.length,
    gumroadCount,
    htmlLang,
    paid,
    free,
    footer,
    paidCopy,
    ctaVisible,
    toggledPaid,
    toggledFree,
    toggledCopy
  };
  results.push(row);

  const problems = [];
  if (status !== 200) problems.push(`HTTP ${status}`);
  if (cls >= 0.05) problems.push(`CLS ${cls}`);
  if (consoleErrors.length) problems.push(`console: ${consoleErrors.join(' | ')}`);
  if (external.length) problems.push(`external: ${external.join(', ')}`);
  if (cookies.length) problems.push(`cookies: ${cookies.length}`);
  if (gumroadCount !== 3) problems.push(`gumroad count ${gumroadCount}`);
  if (htmlLang !== testCase.lang) problems.push(`lang ${htmlLang}`);
  if (paid !== expected.paid) problems.push(`paid ${paid}`);
  if (free !== expected.free) problems.push(`free ${free}`);
  if (footer !== expected.footer) problems.push(`footer ${footer}`);
  if (!paidCopy.includes(expected.copy)) problems.push(`copy ${paidCopy}`);
  if (!ctaVisible) problems.push('result CTA hidden after sample');
  if (toggledPaid !== afterToggle.paid) problems.push(`toggled paid ${toggledPaid}`);
  if (toggledFree !== afterToggle.free) problems.push(`toggled free ${toggledFree}`);
  if (!toggledCopy.includes(afterToggle.copy)) problems.push(`toggled copy ${toggledCopy}`);
  if (problems.length) {
    failed = true;
    row.problems = problems;
  }

  await context.close();
}

await browser.close();
console.log(JSON.stringify({ before: 17, after: 3, results }, null, 2));
if (failed) process.exit(1);
