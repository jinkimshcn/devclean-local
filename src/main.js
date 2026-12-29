import { STRINGS, TABS, detectInitialLang, detectInitialTab } from './i18n.js';
import { footerFreeLink, resultCtaLinks } from './links.js';
import { GUIDES } from './guides-data.js';
import { convertJsonTool } from './lib/convert.js';
import { REGEX_PRESETS, findMatches, extractMatches, highlightMatches, normalizeFlags, presetPattern, presetSample } from './lib/regex.js';
import {
  countText,
  trimLines,
  removeBlankLines,
  dedupeLines,
  sortLines,
  wrapLines,
  convertCase,
  toSqlInList
} from './lib/text.js';
import {
  encodeUrlComponent,
  decodeUrlComponent,
  encodeBase64Utf8,
  decodeBase64Utf8,
  parseUrlParts,
  buildUrlFromParts,
  unixToIso,
  isoToUnix,
  nowTimestamps
} from './lib/codec.js';
import { diffLines, toSideBySide, toInline, prettyJsonIfPossible } from './lib/diff.js';
import { buildDemoJwt, decodeJwt } from './lib/jwt.js';
import { CRON_PRESETS, buildCronExpression, explainCron, nextCronRuns, parseCron } from './lib/cron.js';

const SAMPLES = {
  ko: {
    json: `[
  {"id": 1, "name": "김진", "city": "서울", "note": "pipe | ok"},
  {"id": 2, "name": "Ada", "city": "Busan", "note": "comma, ok"}
]`,
    csv: 'id,name,city\n1,김진,서울\n2,"Ada, L","Busan"',
    text: '서울\n부산\n서울\n  대구  \n\n제주\n부산',
    codec: 'https://example.com/search?q=한글&city=서울&n=2',
    diffLeft: '{\n  "name": "김진",\n  "role": "ops"\n}',
    diffRight: '{\n  "name": "김진",\n  "role": "lead",\n  "city": "서울"\n}',
    jwt: buildDemoJwt({
      sub: 'user-1',
      name: '김진',
      city: '서울',
      role: 'ops',
      iat: 1766620800,
      exp: 4102444800
    }),
    jwtExpired: buildDemoJwt({
      sub: 'user-1',
      name: '김진',
      iat: 1700000000,
      exp: 1700003600
    }),
    cron: '0 9 * * 1-5'
  },
  en: {
    json: `[
  {"id": 1, "name": "Jin", "city": "Seoul", "note": "pipe | ok"},
  {"id": 2, "name": "Ada", "city": "Busan", "note": "comma, ok"}
]`,
    csv: 'id,name,city\n1,Jin,Seoul\n2,"Ada, L","Busan"',
    text: 'Seoul\nBusan\nSeoul\n  Daegu  \n\nJeju\nBusan',
    codec: 'https://example.com/search?q=hello&city=Seoul&n=2',
    diffLeft: '{\n  "name": "Jin",\n  "role": "ops"\n}',
    diffRight: '{\n  "name": "Jin",\n  "role": "lead",\n  "city": "Seoul"\n}',
    jwt: buildDemoJwt({
      sub: 'user-1',
      name: 'Jin',
      city: 'Seoul',
      role: 'ops',
      iat: 1766620800,
      exp: 4102444800
    }),
    jwtExpired: buildDemoJwt({
      sub: 'user-1',
      name: 'Jin',
      iat: 1700000000,
      exp: 1700003600
    }),
    cron: '0 9 * * 1-5'
  }
};

function samples() {
  return SAMPLES[state.lang] || SAMPLES.ko;
}

function syncHeaderOffset() {
  const header = document.querySelector('.topbar');
  const height = header ? Math.ceil(header.getBoundingClientRect().height) : 64;
  document.documentElement.style.setProperty('--header-h', `${height}px`);
}

function revealResult(id) {
  const el = $(id);
  if (!el) return;
  syncHeaderOffset();
  const mobile = window.matchMedia('(max-width: 860px)').matches;
  el.scrollIntoView({ block: mobile ? 'start' : 'nearest', inline: 'nearest' });
}

const CRON_OPTIONS = {
  minute: ['*', '*/5', '*/10', '*/15', '*/30', '0', '15', '30', '45'],
  hour: ['*', '0', '6', '9', '12', '18'],
  dom: ['*', '1', '15', '28'],
  month: ['*', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
  dow: ['*', '1-5', '0,6', '0', '1', '2', '3', '4', '5', '6']
};

const state = {
  lang: 'ko',
  tab: 'json',
  regexFlags: 'g',
  diffView: 'side',
  codecBase: '',
  lastJsonAction: 'pretty',
  jwtTimer: null
};

const $ = (id) => document.getElementById(id);

function t(key) {
  return STRINGS[state.lang][key] ?? STRINGS.en[key] ?? key;
}

function jsonReason(message) {
  const map = STRINGS[state.lang].jsonReasons || {};
  return map[message] || message;
}

function codecReason(message) {
  const map = {
    'Empty URL': t('emptyUrl'),
    'Invalid URL': t('invalidUrl'),
    'Empty timestamp': t('emptyTimestamp'),
    'Timestamp is not a number': t('invalidTimestamp'),
    'Invalid timestamp': t('invalidTimestamp'),
    'Empty datetime': t('emptyTimestamp'),
    'Invalid datetime': t('invalidDatetime')
  };
  return map[message] || message;
}

let announceTimer = 0;

function announce(message, kind = 'ok') {
  const polite = $('live-polite');
  const alert = $('live-alert');
  if (!message) return;
  window.clearTimeout(announceTimer);
  announceTimer = window.setTimeout(() => {
    if (kind === 'error') {
      if (polite) polite.textContent = '';
      if (alert && alert.textContent !== message) alert.textContent = message;
      return;
    }
    if (alert) alert.textContent = '';
    if (polite && polite.textContent !== message) polite.textContent = message;
  }, 200);
}

function setStatus(el, message, kind = 'empty') {
  el.className = kind;
  el.textContent = message;
  if (message && (kind === 'ok' || kind === 'error')) announce(message, kind);
}

function clearNode(node) {
  if (node) node.replaceChildren();
}

function appendTextCell(tr, value) {
  const td = document.createElement('td');
  td.textContent = value == null ? '' : String(value);
  tr.appendChild(td);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

function downloadText(filename, text, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function persistUrl() {
  const params = new URLSearchParams();
  params.set('lang', state.lang);
  params.set('tab', state.tab);
  const next = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, '', next);
}

function applyI18n() {
  const dict = STRINGS[state.lang];
  document.documentElement.lang = dict.htmlLang;
  document.title = dict.title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', dict.description);
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key]) el.setAttribute('placeholder', dict[key]);
  });
  $('lang-btn').setAttribute('aria-label', dict.langSwitchAria);
  const jwtNoticeKo = document.querySelector('.jwt-notice-ko');
  if (jwtNoticeKo) jwtNoticeKo.hidden = state.lang !== 'ko';
  updateGumroadLinks();
  renderPresets();
  renderCronPresets();
  renderGuideIndex();
  document.documentElement.classList.add('i18n-ready');
}

function updateGumroadLinks() {
  const result = resultCtaLinks(state.lang);
  const paid = $('result-cta-paid');
  const free = $('result-cta-free');
  const footer = $('footer-gumroad');
  if (paid) paid.href = result.paid;
  if (free) free.href = result.free;
  if (footer) footer.href = footerFreeLink(state.lang);
  syncResultCtas();
}

function hasModeResult(tab) {
  if (tab === 'json') return Boolean($('json-output').value.trim());
  if (tab === 'regex') {
    return Boolean($('regex-output').value.trim()) || Boolean($('regex-highlight').querySelector('mark'));
  }
  if (tab === 'text') return Boolean($('text-output').value.trim());
  if (tab === 'codec') {
    return Boolean($('codec-output').value.trim()) || ($('time-iso').textContent && $('time-iso').textContent !== '—');
  }
  if (tab === 'diff') return Boolean($('diff-left').value || $('diff-right').value);
  if (tab === 'jwt') return Boolean($('jwt-payload').value.trim());
  if (tab === 'cron') return $('cron-runs').querySelectorAll('tbody tr').length > 0;
  return false;
}

function syncResultCtas() {
  const block = $('result-cta');
  if (block) block.classList.toggle('hidden', !hasModeResult(state.tab));
}

function renderGuideIndex() {
  const host = $('guide-index');
  if (!host) return;
  clearNode(host);
  const langs = state.lang === 'ko' ? ['ko', 'en'] : ['en', 'ko'];
  for (const lang of langs) {
    const group = document.createElement('section');
    group.className = 'guide-group';
    const heading = document.createElement('h2');
    heading.textContent = lang === 'ko' ? t('guidesKo') : t('guidesEn');
    const links = document.createElement('div');
    links.className = 'guide-group-links';
    for (const guide of GUIDES.filter((item) => item.lang === lang)) {
      const link = document.createElement('a');
      link.href = `./${guide.slug}/`;
      link.textContent = guide.h1;
      links.appendChild(link);
    }
    group.append(heading, links);
    host.appendChild(group);
  }
}

function setTab(tab) {
  state.tab = TABS.includes(tab) ? tab : 'json';
  document.querySelectorAll('.tab').forEach((btn) => {
    btn.setAttribute('aria-selected', btn.dataset.tab === state.tab ? 'true' : 'false');
  });
  document.querySelectorAll('.panel').forEach((panel) => {
    panel.classList.toggle('active', panel.dataset.panel === state.tab);
  });
  document.querySelector(`.tab[data-tab="${state.tab}"]`)?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  persistUrl();
  syncResultCtas();
}

function setLang(lang) {
  state.lang = lang === 'en' ? 'en' : 'ko';
  window.localStorage.setItem('devclean-lang', state.lang);
  applyI18n();
  persistUrl();
  renderParams(readParams());
  runRegex();
  renderDiff();
  if ($('json-input').value.trim()) runJson(state.lastJsonAction);
  if ($('jwt-input').value.trim()) runJwt();
  if ($('cron-expr').value.trim()) runCron();
}

function jsonOptions() {
  return {
    delimiter: $('json-delim').value,
    header: $('json-header').checked,
    pretty: true
  };
}

function runJson(action) {
  state.lastJsonAction = action;
  const input = $('json-input').value;
  const result = convertJsonTool(input, action, jsonOptions());
  if (!result.ok) {
    $('json-output').value = '';
    $('json-input').classList.add('invalid');
    const err = result.error || {};
    setStatus(
      $('json-status'),
      `${t('jsonError')}: ${jsonReason(err.message || '')} · ${t('line')} ${err.line || 1} · ${t('column')} ${err.column || 1}`,
      'error'
    );
    syncResultCtas();
    return;
  }
  $('json-input').classList.remove('invalid');
  if (action === 'validate') {
    $('json-output').value = input;
    setStatus($('json-status'), t('validJson'), 'ok');
    syncResultCtas();
    return;
  }
  $('json-output').value = result.value;
  const statusKey = {
    pretty: 'formattedJson',
    minify: 'minifiedJson',
    csv: 'convertedCsv',
    markdown: 'convertedMarkdown',
    'csv-to-json': 'convertedJson'
  }[action] || 'validJson';
  setStatus($('json-status'), t(statusKey), 'ok');
  syncResultCtas();
}

function currentFlags() {
  return normalizeFlags(state.regexFlags);
}

function renderPresets() {
  const host = $('regex-presets');
  if (!host) return;
  const labels = {
    email: t('presetEmail'),
    url: t('presetUrl'),
    'kr-phone': t('presetPhone'),
    'iso-date': t('presetDate'),
    money: t('presetMoney'),
    'csv-quotes': t('presetCsv')
  };
  clearNode(host);
  const title = document.createElement('span');
  title.className = 'stat-label';
  title.textContent = t('presets');
  host.appendChild(title);
  for (const preset of REGEX_PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-btn';
    btn.dataset.preset = preset.id;
    btn.textContent = labels[preset.id] || preset.id;
    host.appendChild(btn);
  }
  host.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = REGEX_PRESETS.find((item) => item.id === btn.dataset.preset);
      if (!preset) return;
      $('regex-pattern').value = presetPattern(preset, state.lang);
      state.regexFlags = preset.flags;
      syncFlagButtons();
      if (!$('regex-input').value.trim()) $('regex-input').value = presetSample(preset, state.lang);
      runRegex();
    });
  });
}

function syncFlagButtons() {
  document.querySelectorAll('.flag-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', state.regexFlags.includes(btn.dataset.flag) ? 'true' : 'false');
  });
}

function runRegex() {
  const pattern = $('regex-pattern').value;
  const text = $('regex-input').value;
  const result = findMatches(text, pattern, currentFlags());
  const highlight = $('regex-highlight');
  const tbody = $('regex-groups').querySelector('tbody');
  clearNode(tbody);
  clearNode(highlight);
  if (!pattern) {
    setStatus($('regex-status'), t('emptyOutput'), 'empty');
    highlight.textContent = text;
    syncResultCtas();
    return;
  }
  if (!result.ok) {
    setStatus($('regex-status'), `${t('regexError')}: ${result.error}`, 'error');
    highlight.textContent = text;
    syncResultCtas();
    return;
  }
  setStatus($('regex-status'), `${t('matches')}: ${result.matches.length}`, result.matches.length ? 'ok' : 'empty');
  const parts = highlightMatches(text, result.matches);
  for (const part of parts) {
    if (part.type === 'match') {
      const mark = document.createElement('mark');
      mark.textContent = part.value;
      highlight.appendChild(mark);
    } else {
      highlight.appendChild(document.createTextNode(part.value));
    }
  }
  result.matches.forEach((item, idx) => {
    if (!item.groups.length) {
      const tr = document.createElement('tr');
      appendTextCell(tr, idx + 1);
      appendTextCell(tr, item.index);
      appendTextCell(tr, 0);
      appendTextCell(tr, item.match);
      tbody.appendChild(tr);
      return;
    }
    item.groups.forEach((group) => {
      const tr = document.createElement('tr');
      appendTextCell(tr, idx + 1);
      appendTextCell(tr, item.index);
      appendTextCell(tr, group.index);
      appendTextCell(tr, group.value);
      tbody.appendChild(tr);
    });
  });
  syncResultCtas();
}

function extractRegex(dedupe) {
  const result = extractMatches($('regex-input').value, $('regex-pattern').value, currentFlags(), { dedupe });
  if (!result.ok) {
    setStatus($('regex-status'), `${t('regexError')}: ${result.error}`, 'error');
    syncResultCtas();
    return;
  }
  $('regex-output').value = result.list.join('\n');
  setStatus($('regex-status'), `${t('matches')}: ${result.list.length}`, result.list.length ? 'ok' : 'empty');
  syncResultCtas();
}

function refreshTextStats(source) {
  const stats = countText(source ?? $('text-input').value);
  $('text-lines').textContent = String(stats.lines);
  $('text-chars').textContent = String(stats.chars);
  $('text-chars-ns').textContent = String(stats.charsNoSpace);
  $('text-words').textContent = String(stats.words);
}

function applyText(next) {
  $('text-output').value = next;
  refreshTextStats(next);
  syncResultCtas();
}

function renderParams(params) {
  const tbody = $('codec-params').querySelector('tbody');
  clearNode(tbody);
  const rows = params.length ? params : [{ key: '', value: '' }];
  rows.forEach((row, index) => {
    const tr = document.createElement('tr');
    const keyTd = document.createElement('td');
    const valTd = document.createElement('td');
    const keyLabel = document.createElement('label');
    const valLabel = document.createElement('label');
    const keyInput = document.createElement('input');
    const valInput = document.createElement('input');
    keyInput.type = 'text';
    valInput.type = 'text';
    keyInput.id = `codec-param-key-${index}`;
    valInput.id = `codec-param-value-${index}`;
    keyInput.value = row.key;
    valInput.value = row.value;
    keyInput.dataset.role = 'key';
    valInput.dataset.role = 'value';
    keyLabel.htmlFor = keyInput.id;
    valLabel.htmlFor = valInput.id;
    keyLabel.className = 'sr-only';
    valLabel.className = 'sr-only';
    keyLabel.textContent = `${t('paramKey')} ${index + 1}`;
    valLabel.textContent = `${t('paramValue')} ${index + 1}`;
    keyTd.append(keyLabel, keyInput);
    valTd.append(valLabel, valInput);
    tr.append(keyTd, valTd);
    tbody.appendChild(tr);
  });
}

function readParams() {
  return [...$('codec-params').querySelectorAll('tbody tr')].map((tr) => ({
    key: tr.querySelector('[data-role="key"]').value,
    value: tr.querySelector('[data-role="value"]').value
  }));
}

function showTime(result) {
  if (!result.ok) {
    setStatus($('codec-status'), `${t('timeError')}: ${codecReason(result.error)}`, 'error');
    return;
  }
  $('time-iso').textContent = result.iso;
  $('time-utc').textContent = result.utc;
  $('time-kst').textContent = result.kst;
  $('time-unix').textContent = String(result.unixSec);
  $('codec-unix').value = String(result.unixSec);
  $('codec-iso').value = result.iso;
  setStatus($('codec-status'), `${t('unixMs')}: ${result.unixMs}`, 'ok');
  syncResultCtas();
}

function renderDiff() {
  let left = $('diff-left').value;
  let right = $('diff-right').value;
  if ($('diff-pretty').checked) {
    left = prettyJsonIfPossible(left);
    right = prettyJsonIfPossible(right);
  }
  const view = $('diff-view');
  clearNode(view);
  if (!left && !right) {
    $('diff-added').textContent = '0';
    $('diff-removed').textContent = '0';
    $('diff-unchanged').textContent = '0';
    $('diff-state').textContent = '—';
    view.textContent = t('emptyDiff');
    syncResultCtas();
    return;
  }
  const diff = diffLines(left, right);
  $('diff-added').textContent = String(diff.summary.added);
  $('diff-removed').textContent = String(diff.summary.removed);
  $('diff-unchanged').textContent = String(diff.summary.unchanged);
  $('diff-state').textContent = diff.identical ? t('identical') : `${t('changed')} ${diff.summary.changed}`;

  if (state.diffView === 'inline') {
    for (const row of toInline(diff.ops)) {
      const el = document.createElement('div');
      el.className = `diff-row ${row.type === 'equal' ? '' : row.type}`;
      const ln = document.createElement('div');
      ln.className = 'ln';
      ln.textContent = row.type === 'add' ? `+${row.rightNo}` : row.type === 'del' ? `-${row.leftNo}` : String(row.leftNo ?? '');
      const tx = document.createElement('div');
      tx.className = 'tx';
      tx.textContent = row.text ?? '';
      el.append(ln, tx);
      view.appendChild(el);
    }
    syncResultCtas();
    return;
  }

  for (const row of toSideBySide(diff.ops)) {
    const el = document.createElement('div');
    el.className = `diff-row side ${row.type === 'equal' ? '' : row.type}`;
    const leftNo = document.createElement('div');
    leftNo.className = 'ln';
    leftNo.textContent = row.leftNo == null ? '' : String(row.leftNo);
    const leftTx = document.createElement('div');
    leftTx.className = 'tx left';
    leftTx.textContent = row.left ?? '';
    const rightNo = document.createElement('div');
    rightNo.className = 'ln right-ln';
    rightNo.textContent = row.rightNo == null ? '' : String(row.rightNo);
    const rightTx = document.createElement('div');
    rightTx.className = 'tx right';
    rightTx.textContent = row.right ?? '';
    el.append(leftNo, leftTx, rightNo, rightTx);
    view.appendChild(el);
  }
  syncResultCtas();
}

function jwtReason(message) {
  const map = STRINGS[state.lang].jwtReasons || {};
  return map[message] || message;
}

function cronReason(message) {
  const map = STRINGS[state.lang].cronReasons || {};
  return map[message] || message;
}

function jwtStatusLabel(status) {
  return {
    valid: t('jwtValid'),
    expired: t('jwtExpired'),
    pending: t('jwtPending'),
    'no-exp': t('jwtNoExp')
  }[status] || '—';
}

function renderJwtClaims(claims) {
  const tbody = $('jwt-claims').querySelector('tbody');
  clearNode(tbody);
  for (const claim of claims) {
    const tr = document.createElement('tr');
    appendTextCell(tr, claim.name);
    appendTextCell(tr, claim.numeric == null ? '—' : claim.numeric);
    appendTextCell(tr, claim.utc || '—');
    appendTextCell(tr, claim.kst || '—');
    tbody.appendChild(tr);
  }
}

function runJwt() {
  const input = $('jwt-input').value;
  const badge = $('jwt-badge');
  if (!input.trim()) {
    $('jwt-header').value = '';
    $('jwt-payload').value = '';
    $('jwt-signature').value = '';
    renderJwtClaims([]);
    badge.dataset.status = 'empty';
    badge.textContent = '—';
    setStatus($('jwt-status'), t('emptyJwt'), 'empty');
    syncResultCtas();
    return;
  }
  const result = decodeJwt(input);
  if (!result.ok) {
    $('jwt-header').value = '';
    $('jwt-payload').value = '';
    $('jwt-signature').value = '';
    renderJwtClaims([]);
    badge.dataset.status = 'empty';
    badge.textContent = '—';
    setStatus($('jwt-status'), `${t('jwtError')}: ${jwtReason(result.error)}`, 'error');
    syncResultCtas();
    return;
  }
  $('jwt-header').value = result.headerJson;
  $('jwt-payload').value = result.payloadJson;
  $('jwt-signature').value = result.signature;
  renderJwtClaims(result.claims);
  badge.dataset.status = result.status;
  badge.textContent = jwtStatusLabel(result.status);
  setStatus($('jwt-status'), `${t('jwtStatus')}: ${jwtStatusLabel(result.status)}`, result.status === 'expired' ? 'error' : 'ok');
  syncResultCtas();
}

function startJwtClock() {
  if (state.jwtTimer) return;
  state.jwtTimer = window.setInterval(() => {
    if (state.tab === 'jwt' && $('jwt-input').value.trim()) runJwt();
  }, 1000);
}

function fillCronSelect(id, values, current) {
  const select = $(id);
  const options = [...values];
  if (current && !options.includes(current)) options.push(current);
  clearNode(select);
  for (const value of options) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  }
  select.value = current && options.includes(current) ? current : values[0];
}

function renderCronBuilder(fields = { minute: '*', hour: '*', dom: '*', month: '*', dow: '*' }) {
  fillCronSelect('cron-minute', CRON_OPTIONS.minute, fields.minute);
  fillCronSelect('cron-hour', CRON_OPTIONS.hour, fields.hour);
  fillCronSelect('cron-dom', CRON_OPTIONS.dom, fields.dom);
  fillCronSelect('cron-month', CRON_OPTIONS.month, fields.month);
  fillCronSelect('cron-dow', CRON_OPTIONS.dow, fields.dow);
}

function readCronBuilder() {
  return {
    minute: $('cron-minute').value,
    hour: $('cron-hour').value,
    dom: $('cron-dom').value,
    month: $('cron-month').value,
    dow: $('cron-dow').value
  };
}

function renderCronPresets() {
  const host = $('cron-presets');
  if (!host) return;
  const labels = {
    'every-5': t('presetEvery5'),
    hourly: t('presetHourly'),
    'daily-9': t('presetDaily9'),
    'weekdays-9': t('presetWeekdays9'),
    'monthly-1': t('presetMonthly1')
  };
  clearNode(host);
  const title = document.createElement('span');
  title.className = 'stat-label';
  title.textContent = t('presets');
  host.appendChild(title);
  for (const preset of CRON_PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-btn';
    btn.dataset.preset = preset.id;
    btn.textContent = labels[preset.id] || preset.id;
    btn.addEventListener('click', () => {
      $('cron-expr').value = preset.expr;
      runCron();
    });
    host.appendChild(btn);
  }
}

function renderCronRuns(runs) {
  const tbody = $('cron-runs').querySelector('tbody');
  clearNode(tbody);
  runs.forEach((run, index) => {
    const tr = document.createElement('tr');
    appendTextCell(tr, index + 1);
    appendTextCell(tr, run.kst);
    appendTextCell(tr, run.utc);
    tbody.appendChild(tr);
  });
}

function runCron() {
  const expr = $('cron-expr').value;
  const parsed = parseCron(expr);
  if (!parsed.ok) {
    $('cron-explain-text').textContent = '';
    renderCronRuns([]);
    setStatus($('cron-status'), `${t('cronError')}: ${cronReason(parsed.error)}`, 'error');
    syncResultCtas();
    return;
  }
  renderCronBuilder({
    minute: parsed.fields.minute.raw,
    hour: parsed.fields.hour.raw,
    dom: parsed.fields.dom.raw,
    month: parsed.fields.month.raw,
    dow: parsed.fields.dow.raw
  });
  const explained = explainCron(parsed, state.lang);
  const next = nextCronRuns(parsed, { count: 5 });
  $('cron-explain-text').textContent = explained.ok ? explained.text : '';
  renderCronRuns(next.runs || []);
  if (!next.runs.length) {
    setStatus($('cron-status'), `${t('cronError')}: ${cronReason(next.error)}`, 'error');
    syncResultCtas();
    return;
  }
  setStatus($('cron-status'), `${t('cronRunsReady')}: ${next.runs.length}`, 'ok');
  syncResultCtas();
}

function loadCurrentExample() {
  if (state.tab === 'regex') {
    const preset = REGEX_PRESETS[2];
    $('regex-pattern').value = presetPattern(preset, state.lang);
    $('regex-input').value = presetSample(preset, state.lang);
    state.regexFlags = preset.flags;
    syncFlagButtons();
    runRegex();
    extractRegex(false);
    revealResult('regex-output-panel');
    return;
  }
  if (state.tab === 'text') {
    $('text-input').value = samples().text;
    applyText(dedupeLines(samples().text));
    revealResult('text-output-panel');
    return;
  }
  if (state.tab === 'codec') {
    $('codec-input').value = samples().codec;
    $('codec-parse').click();
    revealResult('codec-output-panel');
    return;
  }
  if (state.tab === 'diff') {
    $('diff-left').value = samples().diffLeft;
    $('diff-right').value = samples().diffRight;
    $('diff-pretty').checked = true;
    renderDiff();
    revealResult('diff-output-panel');
    return;
  }
  if (state.tab === 'jwt') {
    $('jwt-input').value = samples().jwt;
    runJwt();
    revealResult('jwt-output-panel');
    return;
  }
  if (state.tab === 'cron') {
    $('cron-expr').value = samples().cron;
    runCron();
    revealResult('cron-output-panel');
    return;
  }
  $('json-input').value = samples().json;
  runJson('pretty');
  revealResult('json-output-panel');
}

function bind() {
  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab));
  });
  $('lang-btn').addEventListener('click', () => setLang(state.lang === 'ko' ? 'en' : 'ko'));

  const runJsonAndReveal = (action) => {
    runJson(action);
    revealResult('json-output-panel');
  };
  $('json-pretty').addEventListener('click', () => runJsonAndReveal('pretty'));
  $('json-minify').addEventListener('click', () => runJsonAndReveal('minify'));
  $('json-validate').addEventListener('click', () => runJsonAndReveal('validate'));
  $('json-csv').addEventListener('click', () => runJsonAndReveal('csv'));
  $('json-md').addEventListener('click', () => runJsonAndReveal('markdown'));
  $('json-from-csv').addEventListener('click', () => runJsonAndReveal('csv-to-json'));
  $('hero-try').addEventListener('click', loadCurrentExample);
  $('json-clear').addEventListener('click', () => {
    $('json-input').value = '';
    $('json-output').value = '';
    setStatus($('json-status'), t('emptyOutput'), 'empty');
    syncResultCtas();
  });
  $('json-copy').addEventListener('click', async () => {
    const ok = await copyText($('json-output').value);
    setStatus($('json-status'), ok ? t('copied') : t('copyFailed'), ok ? 'ok' : 'error');
  });
  $('json-download').addEventListener('click', () => {
    const ext = { csv: 'csv', markdown: 'md', 'csv-to-json': 'json', pretty: 'json', minify: 'json', validate: 'json' }[state.lastJsonAction] || 'txt';
    downloadText(`devclean-output.${ext}`, $('json-output').value);
  });

  document.querySelectorAll('.flag-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const flag = btn.dataset.flag;
      state.regexFlags = state.regexFlags.includes(flag)
        ? state.regexFlags.replace(flag, '')
        : `${state.regexFlags}${flag}`;
      state.regexFlags = normalizeFlags(state.regexFlags);
      syncFlagButtons();
      runRegex();
    });
  });
  $('regex-pattern').addEventListener('input', runRegex);
  $('regex-input').addEventListener('input', runRegex);
  $('regex-extract').addEventListener('click', () => extractRegex(false));
  $('regex-extract-dedupe').addEventListener('click', () => extractRegex(true));
  $('regex-clear').addEventListener('click', () => {
    $('regex-pattern').value = '';
    $('regex-input').value = '';
    $('regex-output').value = '';
    runRegex();
  });
  $('regex-copy').addEventListener('click', async () => {
    const ok = await copyText($('regex-output').value);
    setStatus($('regex-status'), ok ? t('copied') : t('copyFailed'), ok ? 'ok' : 'error');
  });
  $('regex-download').addEventListener('click', () => downloadText('devclean-matches.txt', $('regex-output').value));

  $('text-input').addEventListener('input', refreshTextStats);
  $('text-trim').addEventListener('click', () => applyText(trimLines($('text-input').value)));
  $('text-blank').addEventListener('click', () => applyText(removeBlankLines($('text-input').value)));
  $('text-dedupe').addEventListener('click', () => applyText(dedupeLines($('text-input').value)));
  $('text-az').addEventListener('click', () => applyText(sortLines($('text-input').value, 'az', state.lang)));
  $('text-za').addEventListener('click', () => applyText(sortLines($('text-input').value, 'za', state.lang)));
  $('text-num').addEventListener('click', () => applyText(sortLines($('text-input').value, 'numeric', state.lang)));
  $('text-len').addEventListener('click', () => applyText(sortLines($('text-input').value, 'length', state.lang)));
  $('text-wrap').addEventListener('click', () => applyText(wrapLines($('text-input').value, $('text-prefix').value, $('text-suffix').value)));
  $('text-sql').addEventListener('click', () => {
    applyText(toSqlInList($('text-input').value));
  });
  $('text-md').addEventListener('click', () => {
    $('text-prefix').value = '- ';
    $('text-suffix').value = '';
    applyText(wrapLines($('text-input').value, '- ', ''));
  });
  $('text-upper').addEventListener('click', () => applyText(convertCase($('text-input').value, 'upper')));
  $('text-lower').addEventListener('click', () => applyText(convertCase($('text-input').value, 'lower')));
  $('text-title').addEventListener('click', () => applyText(convertCase($('text-input').value, 'title')));
  $('text-sentence').addEventListener('click', () => applyText(convertCase($('text-input').value, 'sentence')));
  $('text-camel').addEventListener('click', () => applyText(convertCase($('text-input').value, 'camel')));
  $('text-snake').addEventListener('click', () => applyText(convertCase($('text-input').value, 'snake')));
  $('text-kebab').addEventListener('click', () => applyText(convertCase($('text-input').value, 'kebab')));
  $('text-clear').addEventListener('click', () => {
    $('text-input').value = '';
    $('text-output').value = '';
    refreshTextStats();
    syncResultCtas();
  });
  $('text-copy').addEventListener('click', async () => {
    await copyText($('text-output').value || $('text-input').value);
  });
  $('text-download').addEventListener('click', () => downloadText('devclean-text.txt', $('text-output').value || $('text-input').value));
  $('text-use-output').addEventListener('click', () => {
    if ($('text-output').value) $('text-input').value = $('text-output').value;
    refreshTextStats();
  });

  $('codec-url-enc').addEventListener('click', () => {
    $('codec-output').value = encodeUrlComponent($('codec-input').value);
    setStatus($('codec-status'), t('urlEncode'), 'ok');
    syncResultCtas();
  });
  $('codec-url-dec').addEventListener('click', () => {
    const result = decodeUrlComponent($('codec-input').value);
    $('codec-output').value = result.ok ? result.value : '';
    setStatus($('codec-status'), result.ok ? t('urlDecode') : t('invalidUrlEncoding'), result.ok ? 'ok' : 'error');
    syncResultCtas();
  });
  $('codec-b64-enc').addEventListener('click', () => {
    $('codec-output').value = encodeBase64Utf8($('codec-input').value, $('codec-urlsafe').checked);
    setStatus($('codec-status'), t('b64Encode'), 'ok');
    syncResultCtas();
  });
  $('codec-b64-dec').addEventListener('click', () => {
    const result = decodeBase64Utf8($('codec-input').value);
    $('codec-output').value = result.ok ? result.value : '';
    setStatus($('codec-status'), result.ok ? t('b64Decode') : t('invalidBase64'), result.ok ? 'ok' : 'error');
    syncResultCtas();
  });
  $('codec-parse').addEventListener('click', () => {
    const result = parseUrlParts($('codec-input').value);
    if (!result.ok) {
      setStatus($('codec-status'), `${t('urlError')}: ${codecReason(result.error)}`, 'error');
      syncResultCtas();
      return;
    }
    state.codecBase = result.href;
    renderParams(result.params);
    $('codec-output').value = result.href;
    setStatus($('codec-status'), `${result.params.length} params`, 'ok');
    syncResultCtas();
  });
  $('codec-add-param').addEventListener('click', () => {
    renderParams([...readParams(), { key: '', value: '' }]);
  });
  $('codec-rebuild').addEventListener('click', () => {
    const base = state.codecBase || $('codec-input').value;
    const result = buildUrlFromParts(base, readParams());
    if (!result.ok) {
      setStatus($('codec-status'), `${t('urlError')}: ${codecReason(result.error)}`, 'error');
      syncResultCtas();
      return;
    }
    $('codec-output').value = result.href;
    setStatus($('codec-status'), t('rebuildUrl'), 'ok');
    syncResultCtas();
  });
  $('codec-clear').addEventListener('click', () => {
    $('codec-input').value = '';
    $('codec-output').value = '';
    renderParams([]);
    $('time-iso').textContent = '—';
    $('time-utc').textContent = '—';
    $('time-kst').textContent = '—';
    $('time-unix').textContent = '—';
    setStatus($('codec-status'), t('emptyOutput'), 'empty');
    syncResultCtas();
  });
  $('codec-copy').addEventListener('click', async () => {
    const ok = await copyText($('codec-output').value);
    setStatus($('codec-status'), ok ? t('copied') : t('copyFailed'), ok ? 'ok' : 'error');
  });
  $('codec-download').addEventListener('click', () => downloadText('devclean-codec.txt', $('codec-output').value));
  $('codec-unix-go').addEventListener('click', () => showTime(unixToIso($('codec-unix').value, $('codec-unit').value)));
  $('codec-iso-go').addEventListener('click', () => showTime(isoToUnix($('codec-iso').value)));
  $('codec-now').addEventListener('click', () => showTime(nowTimestamps()));

  $('diff-side').addEventListener('click', () => {
    state.diffView = 'side';
    renderDiff();
  });
  $('diff-inline').addEventListener('click', () => {
    state.diffView = 'inline';
    renderDiff();
  });
  $('diff-run').addEventListener('click', renderDiff);
  $('diff-pretty').addEventListener('change', renderDiff);
  $('diff-left').addEventListener('input', renderDiff);
  $('diff-right').addEventListener('input', renderDiff);
  $('diff-clear').addEventListener('click', () => {
    $('diff-left').value = '';
    $('diff-right').value = '';
    renderDiff();
  });

  $('jwt-decode').addEventListener('click', runJwt);
  $('jwt-input').addEventListener('input', runJwt);
  $('jwt-clear').addEventListener('click', () => {
    $('jwt-input').value = '';
    runJwt();
  });
  $('jwt-copy').addEventListener('click', async () => {
    const text = [$('jwt-header').value, $('jwt-payload').value].filter(Boolean).join('\n\n');
    const ok = await copyText(text);
    setStatus($('jwt-status'), ok ? t('copied') : t('copyFailed'), ok ? 'ok' : 'error');
  });

  $('cron-run').addEventListener('click', runCron);
  $('cron-expr').addEventListener('input', runCron);
  ['cron-minute', 'cron-hour', 'cron-dom', 'cron-month', 'cron-dow'].forEach((id) => {
    $(id).addEventListener('change', () => {
      $('cron-expr').value = buildCronExpression(readCronBuilder());
      runCron();
    });
  });
  $('cron-clear').addEventListener('click', () => {
    $('cron-expr').value = '';
    renderCronBuilder();
    $('cron-explain-text').textContent = '';
    renderCronRuns([]);
    setStatus($('cron-status'), '', 'empty');
    syncResultCtas();
  });
  $('cron-copy').addEventListener('click', async () => {
    const ok = await copyText($('cron-expr').value);
    setStatus($('cron-status'), ok ? t('copied') : t('copyFailed'), ok ? 'ok' : 'error');
  });
}

function init() {
  state.lang = detectInitialLang();
  state.tab = detectInitialTab();
  applyI18n();
  bind();
  setTab(state.tab);
  syncFlagButtons();
  renderParams([]);
  refreshTextStats();
  renderDiff();
  renderCronBuilder();
  renderCronPresets();
  startJwtClock();
  if (state.tab === 'jwt' && $('jwt-input').value.trim()) runJwt();
  if (state.tab === 'cron') {
    if (!$('cron-expr').value.trim()) $('cron-expr').value = samples().cron;
    runCron();
  }
  syncResultCtas();
  syncHeaderOffset();
  window.addEventListener('resize', syncHeaderOffset);
  document.documentElement.classList.add('app-ready');
  document.documentElement.classList.add('i18n-ready');
}

init();
