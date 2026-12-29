import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES, SITE, getGuide } from '../src/guides-data.js';
import { STRINGS } from '../src/i18n.js';
import { SISTER_TOOLS, gumroadLinks, sisterHref } from '../src/links.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderGuide(guide) {
  const isKo = guide.lang === 'ko';
  const canonical = `${SITE}/${guide.slug}/`;
  const pair = getGuide(guide.pair);
  const homeHref = isKo ? '../?lang=ko' : '../?lang=en';
  const toolHref = `../?tab=${guide.tab}&lang=${guide.lang}`;
  const related = guide.related.map((slug) => getGuide(slug)).filter(Boolean);

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: guide.lang,
    url: canonical,
    mainEntity: guide.faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a }
    }))
  };

  const howtoLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: guide.howtoTitle,
    inLanguage: guide.lang,
    url: canonical,
    description: guide.description,
    step: guide.howto.map((text, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: `${isKo ? '단계' : 'Step'} ${index + 1}`,
      text
    }))
  };

  const causeCards = guide.causes
    .map(
      (cause, index) => `<article class="cause-card">
              <h3>${escapeHtml(cause.title)}</h3>
              <p>${escapeHtml(cause.body)}</p>
              <p class="cause-index">${isKo ? '원인' : 'Cause'} ${index + 1}</p>
            </article>`
    )
    .join('\n');

  const tableHead = guide.tableHeaders.map((header) => `<th>${escapeHtml(header)}</th>`).join('');
  const tableBody = guide.tableRows
    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
    .join('\n');
  const steps = guide.howto.map((step) => `<li>${escapeHtml(step)}</li>`).join('\n');
  const faqs = guide.faq
    .map(
      (item) => `<details>
              <summary>${escapeHtml(item.q)}</summary>
              <p>${escapeHtml(item.a)}</p>
            </details>`
    )
    .join('\n');
  const relatedLinks = related
    .map((item) => `<li><a href="../${item.slug}/">${escapeHtml(item.h1)}</a></li>`)
    .join('\n');
  const packs = gumroadLinks(guide.lang, 'guide_cta', 'guide');
  const footerPacks = gumroadLinks(guide.lang, 'footer_cta', 'pack');
  const sisterLinks = SISTER_TOOLS
    .map((tool) => `<a href="${escapeHtml(sisterHref(tool, 'guide_footer'))}" rel="noopener noreferrer">${escapeHtml(tool.label)}</a>`)
    .join('\n          ');

  const html = `<!DOCTYPE html>
<html lang="${guide.lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>${escapeHtml(guide.title)} · DevClean Local</title>
    <meta name="description" content="${escapeHtml(guide.description)}" />
    <meta name="robots" content="index,follow" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'none'; base-uri 'none'; form-action 'self';" />
    <meta name="theme-color" content="#07080a" />
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="${guide.lang}" href="${canonical}" />
    <link rel="alternate" hreflang="${pair.lang}" href="${SITE}/${pair.slug}/" />
    <link rel="alternate" hreflang="x-default" href="${SITE}/${guide.lang === 'en' ? guide.slug : pair.slug}/" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:title" content="${escapeHtml(guide.title)}" />
    <meta property="og:description" content="${escapeHtml(guide.description)}" />
    <meta property="og:locale" content="${isKo ? 'ko_KR' : 'en_US'}" />
    <meta property="og:image" content="${SITE}/og.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(guide.title)}" />
    <meta name="twitter:description" content="${escapeHtml(guide.description)}" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="/src/styles.css" />
    <script type="application/ld+json">${JSON.stringify(faqLd)}</script>
    <script type="application/ld+json">${JSON.stringify(howtoLd)}</script>
  </head>
  <body class="guide-page">
    <a class="skip" href="#guide-main">${isKo ? '본문으로 건너뛰기' : 'Skip to guide'}</a>
    <header class="topbar">
      <div class="wrap topbar-inner">
        <div class="brand-block">
          <a class="brand" href="${homeHref}">DevClean Local</a>
          <div class="sys-line">SYS:LOCAL  UPLINK:NONE  MODE:CLIENT</div>
        </div>
        <div class="privacy">${isKo ? '100% 브라우저 로컬 처리 · 입력값이 서버로 전송되지 않습니다' : '100% Browser Local · Input Never Leaves Your Device'}</div>
        <div class="top-actions">
          <a class="lang-btn" href="../${pair.slug}/">${isKo ? 'EN' : '한국어'}</a>
        </div>
      </div>
    </header>
    <main class="wrap" id="guide-main" tabindex="-1">
      <article class="landing">
        <p class="landing-kicker">${isKo ? '실무 가이드' : 'Field guide'}</p>
        <h1>${escapeHtml(guide.h1)}</h1>
        <p class="landing-lead">${escapeHtml(guide.lead)}</p>
        <p class="landing-actions">
          <a class="btn btn-primary jump-btn" href="${toolHref}">${escapeHtml(guide.toolLabel)}</a>
          <a class="btn" href="${homeHref}">${isKo ? 'DevClean Local 홈' : 'DevClean Local home'}</a>
        </p>
        <section>
          <h2>${escapeHtml(guide.causesTitle)}</h2>
          <div class="cause-grid">
            ${causeCards}
          </div>
        </section>
        <section>
          <h2>${escapeHtml(guide.tableTitle)}</h2>
          <div class="guide-table-wrap">
            <table class="guide-table">
              <thead><tr>${tableHead}</tr></thead>
              <tbody>
                ${tableBody}
              </tbody>
            </table>
          </div>
        </section>
        <section>
          <h2>${escapeHtml(guide.howtoTitle)}</h2>
          <ol class="steps">${steps}</ol>
        </section>
        <section class="faq">
          <h2>FAQ</h2>
          ${faqs}
        </section>
        <section class="related-guides">
          <h2>${isKo ? '관련 가이드' : 'Related guides'}</h2>
          <ul>
            ${relatedLinks}
            <li><a href="${homeHref}">${isKo ? 'DevClean Local 홈으로 돌아가기' : 'Back to DevClean Local home'}</a></li>
          </ul>
        </section>
        <aside class="gumroad-cta">
          <p class="cta-kicker">${isKo ? '무료 $0 스타터' : 'Free $0 starter'}</p>
          <h2>${isKo ? '무료 정규식·JSON 치트시트' : 'Free regex and JSON cheat sheet'}</h2>
          <p class="cta-lead">${isKo ? '먼저 $0 무료 치트시트를 받고, 필요할 때만 유료 툴킷을 이어서 보세요' : 'Start with the $0 cheat sheet, then open the paid toolkit only if you need batch scripts'}</p>
          <div class="cta-actions">
            <a class="btn btn-primary" href="${escapeHtml(packs.free)}" rel="noopener noreferrer">${isKo ? '무료 치트시트 받기 ($0)' : 'Get the free cheat sheet ($0)'}</a>
            <a class="btn" href="${escapeHtml(packs.paid)}" rel="noopener noreferrer">${isKo ? '유료 툴킷' : 'Paid toolkit'}</a>
          </div>
        </aside>
      </article>
    </main>
    <footer class="footer">
      <div class="wrap">
        <div>${isKo ? 'DevClean Local은 브라우저 전용 로컬 도구 모음과 함께 씁니다. 업로드, 계정, 외부 API가 없습니다' : 'DevClean Local sits alongside the other browser-only local tools. No uploads, accounts, or external APIs'}</div>
        <div class="footer-links">
          ${sisterLinks}
          <a href="${escapeHtml(footerPacks.free)}" rel="noopener noreferrer">${isKo ? '무료 치트시트 받기 ($0)' : 'Get the free cheat sheet ($0)'}</a>
        </div>
      </div>
    </footer>
  </body>
</html>
`;

  const outDir = join(root, guide.slug);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'index.html'), html);
}

function renderSitemap() {
  const urls = [
    `${SITE}/`,
    ...GUIDES.map((guide) => `${SITE}/${guide.slug}/`)
  ];
  const body = urls
    .map(
      (loc, index) => `  <url>
    <loc>${loc}</loc>
    <changefreq>weekly</changefreq>
    <priority>${index === 0 ? '1.0' : '0.8'}</priority>
  </url>`
    )
    .join('\n');
  writeFileSync(
    join(root, 'public', 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`
  );
}

function flattenStrings(dict) {
  return Object.fromEntries(Object.entries(dict).filter(([, value]) => typeof value === 'string'));
}

function renderBootI18n() {
  const payload = {
    ko: flattenStrings(STRINGS.ko),
    en: flattenStrings(STRINGS.en)
  };
  writeFileSync(
    join(root, 'public', 'boot-i18n.js'),
    `window.DEVCLEAN_I18N=${JSON.stringify(payload)};
(function () {
  var lang = document.documentElement.getAttribute('data-boot-lang') || document.documentElement.lang || 'ko';
  if (lang !== 'en' && lang !== 'ko') lang = 'ko';
  var dict = window.DEVCLEAN_I18N[lang] || window.DEVCLEAN_I18N.ko;
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    var key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
    var key = el.getAttribute('data-i18n-placeholder');
    if (dict[key]) el.setAttribute('placeholder', dict[key]);
  });
  var langBtn = document.getElementById('lang-btn');
  if (langBtn && dict.langSwitchAria) langBtn.setAttribute('aria-label', dict.langSwitchAria);
  var jwtNoticeKo = document.querySelector('.jwt-notice-ko');
  if (jwtNoticeKo) jwtNoticeKo.hidden = lang !== 'ko';
  var packs = {
    ko: {
      paid: 'https://jinkim6.gumroad.com/l/devclean-kr-regex-json-automation-toolkit?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=kr',
      free: 'https://jinkim6.gumroad.com/l/devclean-kr-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=secondary_free&utm_content=kr',
      footer: 'https://jinkim6.gumroad.com/l/devclean-kr-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=footer_cta&utm_campaign=pack_free&utm_content=kr'
    },
    en: {
      paid: 'https://jinkim6.gumroad.com/l/devclean-regex-json-ops-toolkit?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=en',
      free: 'https://jinkim6.gumroad.com/l/devclean-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=result_cta&utm_campaign=secondary_free&utm_content=en',
      footer: 'https://jinkim6.gumroad.com/l/devclean-regex-json-cheatsheet-free?utm_source=devclean-local&utm_medium=footer_cta&utm_campaign=pack_free&utm_content=en'
    }
  };
  var pack = packs[lang] || packs.ko;
  var paid = document.getElementById('result-cta-paid');
  var free = document.getElementById('result-cta-free');
  var footer = document.getElementById('footer-gumroad');
  if (paid) paid.setAttribute('href', pack.paid);
  if (free) free.setAttribute('href', pack.free);
  if (footer) footer.setAttribute('href', pack.footer);
  document.documentElement.classList.add('i18n-ready');
})();
`
  );
}

for (const guide of GUIDES) renderGuide(guide);
renderSitemap();
renderBootI18n();
writeFileSync(
  join(root, 'public', 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`
);
console.log(`generated ${GUIDES.length} guide pages`);
