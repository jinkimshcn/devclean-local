import { formatInZone } from './codec.js';

const MONTH_NAMES = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12
};

const DOW_NAMES = {
  sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6
};

export const CRON_PRESETS = [
  { id: 'every-5', expr: '*/5 * * * *' },
  { id: 'hourly', expr: '0 * * * *' },
  { id: 'daily-9', expr: '0 9 * * *' },
  { id: 'weekdays-9', expr: '0 9 * * 1-5' },
  { id: 'monthly-1', expr: '0 0 1 * *' }
];

export const CRON_ZONE = 'Asia/Seoul';

const FIELD_META = [
  { key: 'minute', min: 0, max: 59, names: null },
  { key: 'hour', min: 0, max: 23, names: null },
  { key: 'dom', min: 1, max: 31, names: null },
  { key: 'month', min: 1, max: 12, names: MONTH_NAMES },
  { key: 'dow', min: 0, max: 7, names: DOW_NAMES }
];

function fail(error) {
  return { ok: false, error };
}

function resolveToken(token, names) {
  const raw = String(token ?? '').trim().toLowerCase();
  if (!raw) return null;
  if (names && names[raw] != null) return names[raw];
  if (!/^\d+$/.test(raw)) return null;
  return Number(raw);
}

function addRange(set, start, end, step, min, max) {
  if (start == null || end == null || step == null) return 'Invalid cron field';
  if (step <= 0) return 'Cron step must be greater than 0';
  if (start < min || end > max || start > end) return 'Cron value is out of range';
  for (let value = start; value <= end; value += step) set.add(value);
  return null;
}

function parseField(raw, meta) {
  const text = String(raw ?? '').trim();
  if (!text) return fail('Empty cron field');
  if (text === '?' ) {
    if (meta.key !== 'dom' && meta.key !== 'dow') return fail('? is only valid in day fields');
    return parseField('*', meta);
  }

  const values = new Set();
  const chunks = text.split(',');
  for (const chunk of chunks) {
    const piece = chunk.trim();
    if (!piece) return fail('Empty cron list item');
    const [rangePart, stepPart] = piece.split('/');
    if (piece.split('/').length > 2) return fail('Invalid cron step');
    const step = stepPart == null ? 1 : Number(stepPart);
    if (stepPart != null && !/^\d+$/.test(stepPart)) return fail('Invalid cron step');

    let start;
    let end;
    if (rangePart === '*') {
      start = meta.min;
      end = meta.max;
    } else if (rangePart.includes('-')) {
      const [left, right] = rangePart.split('-');
      if (rangePart.split('-').length !== 2) return fail('Invalid cron range');
      start = resolveToken(left, meta.names);
      end = resolveToken(right, meta.names);
    } else {
      start = resolveToken(rangePart, meta.names);
      end = stepPart == null ? start : meta.max;
    }
    const error = addRange(values, start, end, step, meta.min, meta.max);
    if (error) return fail(error);
  }

  if (meta.key === 'dow' && values.has(7)) {
    values.delete(7);
    values.add(0);
  }

  return {
    ok: true,
    raw: text,
    star: text === '*' || text === '?',
    values: [...values].sort((a, b) => a - b)
  };
}

export function parseCron(expression) {
  const raw = String(expression ?? '').trim().replace(/\s+/g, ' ');
  if (!raw) return fail('Empty cron expression');
  const fields = raw.split(' ');
  if (fields.length !== 5) return fail('Cron expression must have 5 fields');

  const parsed = { ok: true, error: null, expression: raw, fields: {} };
  for (let i = 0; i < FIELD_META.length; i += 1) {
    const result = parseField(fields[i], FIELD_META[i]);
    if (!result.ok) return result;
    parsed.fields[FIELD_META[i].key] = result;
  }
  return parsed;
}

function pad(n) {
  return String(n).padStart(2, '0');
}

function listOrStar(field, formatter = (value) => String(value)) {
  if (field.star) return '*';
  return field.values.map(formatter).join(',');
}

function isWeekdays(field) {
  return !field.star && field.values.join(',') === '1,2,3,4,5';
}

function isWeekend(field) {
  return !field.star && field.values.join(',') === '0,6';
}

const EN_DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const KO_DOW = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const EN_MONTH = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const KO_MONTH = ['', '1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

function describeField(field, lang, kind) {
  if (field.star) {
    if (lang === 'ko') {
      return { minute: '매분', hour: '매시', dom: '매일', month: '매월', dow: '모든 요일' }[kind];
    }
    return { minute: 'every minute', hour: 'every hour', dom: 'every day of the month', month: 'every month', dow: 'every weekday name' }[kind];
  }
  if (kind === 'minute' && field.raw.startsWith('*/') && field.values[0] === 0) {
    const step = Number(field.raw.slice(2));
    return lang === 'ko' ? `${step}분마다` : `every ${step} minutes`;
  }
  if (kind === 'hour' && field.raw.startsWith('*/') && field.values[0] === 0) {
    const step = Number(field.raw.slice(2));
    return lang === 'ko' ? `${step}시간마다` : `every ${step} hours`;
  }
  if (kind === 'dow' && isWeekdays(field)) return lang === 'ko' ? '평일' : 'weekdays';
  if (kind === 'dow' && isWeekend(field)) return lang === 'ko' ? '주말' : 'weekends';
  if (kind === 'dow') {
    const names = lang === 'ko' ? KO_DOW : EN_DOW;
    return field.values.map((value) => names[value]).join(lang === 'ko' ? ', ' : ', ');
  }
  if (kind === 'month') {
    const names = lang === 'ko' ? KO_MONTH : EN_MONTH;
    return field.values.map((value) => names[value]).join(', ');
  }
  if (kind === 'minute' || kind === 'hour') {
    return field.values.map((value) => pad(value)).join(', ');
  }
  return field.values.join(', ');
}

export function explainCron(expression, lang = 'en') {
  const parsed = typeof expression === 'string' ? parseCron(expression) : expression;
  if (!parsed.ok) return parsed;
  const { minute, hour, dom, month, dow } = parsed.fields;
  const locale = lang === 'ko' ? 'ko' : 'en';

  const minuteStep = minute.raw.startsWith('*/') ? Number(minute.raw.slice(2)) : null;

  if (locale === 'ko') {
    const time = minute.star && hour.star
      ? '매분'
      : minuteStep && hour.star
        ? `${minuteStep}분마다`
        : minuteStep && hour.values.length === 1
          ? `${pad(hour.values[0])}시에 ${minuteStep}분마다`
          : hour.star && minute.values.length === 1
            ? `매시 ${pad(minute.values[0])}분`
            : minute.values.length === 1 && hour.values.length === 1
              ? `${pad(hour.values[0])}:${pad(minute.values[0])}`
              : `${describeField(hour, 'ko', 'hour')}시 ${describeField(minute, 'ko', 'minute')}분`;
    const day = [];
    if (!month.star) day.push(describeField(month, 'ko', 'month'));
    if (!dom.star) day.push(`${describeField(dom, 'ko', 'dom')}일`);
    if (!dow.star) day.push(describeField(dow, 'ko', 'dow'));
    if (month.star && dom.star && dow.star) day.push('매일');
    return {
      ok: true,
      error: null,
      text: `${day.join(' ')} ${time}에 실행`.replace(/\s+/g, ' ').trim(),
      fields: {
        minute: describeField(minute, 'ko', 'minute'),
        hour: describeField(hour, 'ko', 'hour'),
        dom: describeField(dom, 'ko', 'dom'),
        month: describeField(month, 'ko', 'month'),
        dow: describeField(dow, 'ko', 'dow')
      }
    };
  }

  const time = minute.star && hour.star
    ? 'every minute'
    : minuteStep && hour.star
      ? `every ${minuteStep} minutes`
      : minuteStep && hour.values.length === 1
        ? `every ${minuteStep} minutes during hour ${pad(hour.values[0])}`
        : hour.star && minute.values.length === 1
          ? `at minute ${minute.values[0]} of every hour`
          : minute.values.length === 1 && hour.values.length === 1
            ? `at ${pad(hour.values[0])}:${pad(minute.values[0])}`
            : `at hour ${describeField(hour, 'en', 'hour')} and minute ${describeField(minute, 'en', 'minute')}`;
  const day = [];
  if (!dow.star) day.push(`on ${describeField(dow, 'en', 'dow')}`);
  if (!dom.star) day.push(`on day ${describeField(dom, 'en', 'dom')} of the month`);
  if (!month.star) day.push(`in ${describeField(month, 'en', 'month')}`);
  if (dom.star && dow.star && month.star) day.push('every day');
  return {
    ok: true,
    error: null,
    text: `${time} ${day.join(' ')}`.replace(/\s+/g, ' ').trim(),
    fields: {
      minute: describeField(minute, 'en', 'minute'),
      hour: describeField(hour, 'en', 'hour'),
      dom: describeField(dom, 'en', 'dom'),
      month: describeField(month, 'en', 'month'),
      dow: describeField(dow, 'en', 'dow')
    }
  };
}

function zonedParts(date, timeZone) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    weekday: 'short',
    hourCycle: 'h23'
  });
  const parts = Object.fromEntries(fmt.formatToParts(date).map((part) => [part.type, part.value]));
  const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
    dow: weekdayMap[parts.weekday]
  };
}

function dayMatches(parsed, parts) {
  const { dom, month, dow } = parsed.fields;
  if (!month.values.includes(parts.month)) return false;
  const domOk = dom.values.includes(parts.day);
  const dowOk = dow.values.includes(parts.dow);
  if (dom.star && dow.star) return true;
  if (dom.star) return dowOk;
  if (dow.star) return domOk;
  return domOk || dowOk;
}

function kstWallToUtcMs(year, month, day, hour, minute) {
  return Date.UTC(year, month - 1, day, hour - 9, minute, 0);
}

function addCalendarDays(year, month, day, days) {
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate()
  };
}

export function nextCronRuns(expression, options = {}) {
  const parsed = typeof expression === 'string' ? parseCron(expression) : expression;
  if (!parsed.ok) return parsed;
  const count = options.count ?? 5;
  const timeZone = options.timeZone || CRON_ZONE;
  const from = options.from instanceof Date ? options.from : new Date(options.from ?? Date.now());
  if (Number.isNaN(from.getTime())) return fail('Invalid start time');

  const start = zonedParts(from, timeZone);
  const runs = [];
  const maxDays = options.maxDays ?? 366 * 5;
  let cursorDay = { year: start.year, month: start.month, day: start.day };

  for (let i = 0; i < maxDays && runs.length < count; i += 1) {
    const noonMs = timeZone === 'Asia/Seoul'
      ? kstWallToUtcMs(cursorDay.year, cursorDay.month, cursorDay.day, 12, 0)
      : Date.UTC(cursorDay.year, cursorDay.month - 1, cursorDay.day, 12, 0, 0);
    const dayParts = zonedParts(new Date(noonMs), timeZone);
    if (dayMatches(parsed, dayParts)) {
      for (const hour of parsed.fields.hour.values) {
        for (const minute of parsed.fields.minute.values) {
          const ms = timeZone === 'Asia/Seoul'
            ? kstWallToUtcMs(cursorDay.year, cursorDay.month, cursorDay.day, hour, minute)
            : Date.UTC(cursorDay.year, cursorDay.month - 1, cursorDay.day, hour, minute, 0);
          if (ms <= from.getTime()) continue;
          const instant = new Date(ms);
          const parts = zonedParts(instant, timeZone);
          if (parts.hour !== hour || parts.minute !== minute || parts.day !== cursorDay.day) continue;
          runs.push({
            iso: instant.toISOString(),
            utc: formatInZone(instant, 'UTC'),
            kst: formatInZone(instant, 'Asia/Seoul'),
            unixMs: instant.getTime()
          });
          if (runs.length >= count) break;
        }
        if (runs.length >= count) break;
      }
    }
    cursorDay = addCalendarDays(cursorDay.year, cursorDay.month, cursorDay.day, 1);
  }

  return {
    ok: true,
    error: runs.length ? null : 'No upcoming run found in the search window',
    expression: parsed.expression,
    timeZone,
    runs
  };
}

export function buildCronExpression(fields) {
  const minute = String(fields.minute ?? '*').trim() || '*';
  const hour = String(fields.hour ?? '*').trim() || '*';
  const dom = String(fields.dom ?? '*').trim() || '*';
  const month = String(fields.month ?? '*').trim() || '*';
  const dow = String(fields.dow ?? '*').trim() || '*';
  return `${minute} ${hour} ${dom} ${month} ${dow}`;
}

export function cronFieldSummary(parsed) {
  if (!parsed?.ok) return null;
  return {
    minute: listOrStar(parsed.fields.minute, pad),
    hour: listOrStar(parsed.fields.hour, pad),
    dom: listOrStar(parsed.fields.dom),
    month: listOrStar(parsed.fields.month),
    dow: listOrStar(parsed.fields.dow)
  };
}
