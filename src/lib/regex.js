export const REGEX_PRESETS = [
  {
    id: 'email',
    pattern: '[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}',
    flags: 'gi',
    sample: 'Contact ops@example.com or 한글메일 아님, backup@team.co.kr',
    sampleEn: 'Contact ops@example.com or backup@team.co.kr'
  },
  {
    id: 'url',
    pattern: 'https?:\\/\\/[^\\s/$.?#].[^\\s]*',
    flags: 'gi',
    sample: 'Docs: https://example.com/path?q=한글 and http://localhost:4174/?tab=regex',
    sampleEn: 'Docs: https://example.com/path?q=hello and http://localhost:4174/?tab=regex'
  },
  {
    id: 'kr-phone',
    pattern: '(?:\\+82[-\\s]?|0)(?:1[0-9]|2|[3-6][1-5]|70)[-\\s]?\\d{3,4}[-\\s]?\\d{4}',
    flags: 'g',
    sample: '서울 02-123-4567 / 휴대폰 010-1234-5678 / +82 10-9876-5432',
    sampleEn: 'Office 02-123-4567 / Mobile 010-1234-5678 / +82 10-9876-5432'
  },
  {
    id: 'iso-date',
    pattern: '\\d{4}-\\d{2}-\\d{2}(?:[T ]\\d{2}:\\d{2}(?::\\d{2})?(?:\\.\\d+)?(?:Z|[+-]\\d{2}:?\\d{2})?)?',
    flags: 'g',
    sample: 'Created 2026-12-24, shipped 2026-12-24T09:30:00+09:00, due 2026-01-01',
    sampleEn: 'Created 2026-12-24, shipped 2026-12-24T09:30:00+09:00, due 2026-01-01'
  },
  {
    id: 'money',
    pattern: '(?:₩|\\$|USD\\s?|KRW\\s?)\\s?\\d{1,3}(?:,\\d{3})*(?:\\.\\d+)?|\\d{1,3}(?:,\\d{3})*(?:\\.\\d+)?\\s?(?:원|USD|KRW)',
    patternEn: '(?:₩|\\$|USD\\s?|KRW\\s?)\\s?\\d{1,3}(?:,\\d{3})*(?:\\.\\d+)?|\\d{1,3}(?:,\\d{3})*(?:\\.\\d+)?\\s?(?:USD|KRW)',
    flags: 'gi',
    sample: 'Invoice ₩1,250,000 / $19.90 / 3500원 / KRW 12,000 / USD 8.5',
    sampleEn: 'Invoice $19.90 / KRW 12,000 / USD 8.5'
  },
  {
    id: 'csv-quotes',
    pattern: '"(?:[^"]|"")*"',
    flags: 'g',
    sample: 'id,name,note\n1,"Kim, Jin","said ""hello"""\n2,plain,ok',
    sampleEn: 'id,name,note\n1,"Kim, Jin","said ""hello"""\n2,plain,ok'
  }
];

export function presetPattern(preset, lang) {
  return lang === 'en' && preset.patternEn ? preset.patternEn : preset.pattern;
}

export function presetSample(preset, lang) {
  return lang === 'en' && preset.sampleEn ? preset.sampleEn : preset.sample;
}

const ALLOWED_FLAGS = new Set(['g', 'i', 'm', 's']);

export function normalizeFlags(flags) {
  const seen = new Set();
  for (const ch of String(flags ?? '')) {
    if (ALLOWED_FLAGS.has(ch)) seen.add(ch);
  }
  return ['g', 'i', 'm', 's'].filter((flag) => seen.has(flag)).join('');
}

export function compileRegex(pattern, flags) {
  const normalized = normalizeFlags(flags);
  try {
    return { ok: true, regex: new RegExp(pattern, normalized), flags: normalized, error: null };
  } catch (err) {
    return { ok: false, regex: null, flags: normalized, error: err.message };
  }
}

function collectGroups(match) {
  const groups = [];
  for (let i = 1; i < match.length; i += 1) {
    groups.push({
      index: i,
      value: match[i] == null ? '' : match[i],
      named: null
    });
  }
  if (match.groups) {
    for (const [name, value] of Object.entries(match.groups)) {
      groups.push({
        index: name,
        value: value == null ? '' : value,
        named: name
      });
    }
  }
  return groups;
}

export function findMatches(text, pattern, flags) {
  const compiled = compileRegex(pattern, flags);
  if (!compiled.ok) {
    return { ok: false, error: compiled.error, matches: [], flags: compiled.flags };
  }
  const src = String(text ?? '');
  const regex = compiled.regex;
  const matches = [];
  if (!regex.global) {
    const match = regex.exec(src);
    if (match) {
      matches.push({
        match: match[0],
        index: match.index,
        end: match.index + match[0].length,
        groups: collectGroups(match)
      });
    }
    return { ok: true, error: null, matches, flags: compiled.flags };
  }

  let guard = 0;
  let match;
  while ((match = regex.exec(src))) {
    matches.push({
      match: match[0],
      index: match.index,
      end: match.index + match[0].length,
      groups: collectGroups(match)
    });
    if (match[0] === '') {
      regex.lastIndex += 1;
    }
    guard += 1;
    if (guard > 100000) break;
  }
  return { ok: true, error: null, matches, flags: compiled.flags };
}

export function extractMatches(text, pattern, flags, options = {}) {
  const result = findMatches(text, pattern, flags.includes('g') ? flags : `${flags}g`);
  if (!result.ok) return result;
  const values = result.matches.map((item) => item.match);
  const list = options.dedupe ? [...new Set(values)] : values;
  return { ok: true, error: null, matches: result.matches, list, flags: result.flags };
}

export function highlightMatches(text, matches) {
  const src = String(text ?? '');
  if (!matches?.length) return [{ type: 'text', value: src }];
  const parts = [];
  let cursor = 0;
  const ordered = [...matches].sort((a, b) => a.index - b.index);
  for (const item of ordered) {
    if (item.index < cursor) continue;
    if (item.index > cursor) parts.push({ type: 'text', value: src.slice(cursor, item.index) });
    parts.push({ type: 'match', value: src.slice(item.index, item.end) });
    cursor = item.end;
  }
  if (cursor < src.length) parts.push({ type: 'text', value: src.slice(cursor) });
  return parts;
}
