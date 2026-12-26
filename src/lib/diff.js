export function splitDiffLines(text) {
  const src = String(text ?? '');
  if (src === '') return [];
  return src.split(/\r\n|\n|\r/);
}

function lcsTable(a, b) {
  const rows = a.length;
  const cols = b.length;
  const table = Array.from({ length: rows + 1 }, () => new Uint32Array(cols + 1));
  for (let i = rows - 1; i >= 0; i -= 1) {
    for (let j = cols - 1; j >= 0; j -= 1) {
      table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  return table;
}

export function diffLines(leftText, rightText) {
  const left = splitDiffLines(leftText);
  const right = splitDiffLines(rightText);

  if (left.length * right.length > 4_000_000) {
    return diffLinesFallback(left, right);
  }

  const table = lcsTable(left, right);
  const ops = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] === right[j]) {
      ops.push({ type: 'equal', left: left[i], right: right[j], leftNo: i + 1, rightNo: j + 1 });
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      ops.push({ type: 'del', left: left[i], right: null, leftNo: i + 1, rightNo: null });
      i += 1;
    } else {
      ops.push({ type: 'add', left: null, right: right[j], leftNo: null, rightNo: j + 1 });
      j += 1;
    }
  }
  while (i < left.length) {
    ops.push({ type: 'del', left: left[i], right: null, leftNo: i + 1, rightNo: null });
    i += 1;
  }
  while (j < right.length) {
    ops.push({ type: 'add', left: null, right: right[j], leftNo: null, rightNo: j + 1 });
    j += 1;
  }
  return summarize(ops);
}

function diffLinesFallback(left, right) {
  const ops = [];
  const max = Math.max(left.length, right.length);
  for (let i = 0; i < max; i += 1) {
    const a = left[i];
    const b = right[i];
    if (a === b && a !== undefined) {
      ops.push({ type: 'equal', left: a, right: b, leftNo: i + 1, rightNo: i + 1 });
    } else {
      if (a !== undefined) ops.push({ type: 'del', left: a, right: null, leftNo: i + 1, rightNo: null });
      if (b !== undefined) ops.push({ type: 'add', left: null, right: b, leftNo: null, rightNo: i + 1 });
    }
  }
  return summarize(ops);
}

function summarize(ops) {
  const summary = { added: 0, removed: 0, unchanged: 0, changed: 0 };
  for (const op of ops) {
    if (op.type === 'add') summary.added += 1;
    else if (op.type === 'del') summary.removed += 1;
    else summary.unchanged += 1;
  }
  summary.changed = summary.added + summary.removed;
  return { ops, summary, identical: summary.added === 0 && summary.removed === 0 };
}

export function toSideBySide(ops) {
  const rows = [];
  let i = 0;
  while (i < ops.length) {
    const op = ops[i];
    if (op.type === 'equal') {
      rows.push({
        type: 'equal',
        leftNo: op.leftNo,
        rightNo: op.rightNo,
        left: op.left,
        right: op.right
      });
      i += 1;
      continue;
    }
    const dels = [];
    const adds = [];
    while (i < ops.length && ops[i].type === 'del') {
      dels.push(ops[i]);
      i += 1;
    }
    while (i < ops.length && ops[i].type === 'add') {
      adds.push(ops[i]);
      i += 1;
    }
    const max = Math.max(dels.length, adds.length);
    for (let k = 0; k < max; k += 1) {
      const del = dels[k];
      const add = adds[k];
      rows.push({
        type: del && add ? 'change' : del ? 'del' : 'add',
        leftNo: del ? del.leftNo : null,
        rightNo: add ? add.rightNo : null,
        left: del ? del.left : '',
        right: add ? add.right : ''
      });
    }
  }
  return rows;
}

export function toInline(ops) {
  return ops.map((op) => ({
    type: op.type,
    leftNo: op.leftNo,
    rightNo: op.rightNo,
    text: op.type === 'add' ? op.right : op.left
  }));
}

export function prettyJsonIfPossible(text) {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return String(text ?? '');
  }
}
