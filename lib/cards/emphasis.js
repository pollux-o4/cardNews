// *별표* 강조 문법의 원본(SSoT). 카드 그리기, 카드 위 글 편집기, 낱말 칩이 이 모델 하나를 함께 쓴다 (명세: CARD-001)
// 모델 = { text 별표 없는 글, mask 글자마다 강조 여부(0·1) }. 별표 글(markup)은 저장 형식이고, 편집은 모델로 한다
const MARK = '*';

/** 별표 글 → 모델. 강조 짝은 줄마다 새로 센다 (한 줄의 닫히지 않은 별표가 다음 줄로 번지지 않게) */
export function parse(markup) {
  let text = '';
  const mask = [];
  String(markup ?? '')
    .split('\n')
    .forEach((line, li) => {
      if (li) {
        text += '\n';
        mask.push(0);
      }
      line.split(MARK).forEach((seg, si) => {
        text += seg;
        for (let k = 0; k < seg.length; k++) mask.push(si % 2);
      });
    });
  return { text, mask };
}

/** 모델 → 별표 글. 같은 강조가 이어지는 구간을 별표 한 쌍으로 감싼다 */
export function serialize({ text, mask }) {
  let out = '';
  let on = 0;
  for (let k = 0; k <= text.length; k++) {
    const ch = text[k];
    const want = ch === undefined || ch === '\n' ? 0 : mask[k] ? 1 : 0;
    if (want !== on) {
      out += MARK;
      on = want;
    }
    if (ch !== undefined) out += ch;
  }
  return out;
}

/** 모델을 같은 강조끼리 묶은 조각 [{t, em}]으로 (줄바꿈은 조각 안에 그대로) */
export function runs({ text, mask }) {
  const out = [];
  for (let k = 0; k < text.length; k++) {
    const em = text[k] !== '\n' && mask[k] === 1;
    const last = out.at(-1);
    if (last && last.em === em) last.t += text[k];
    else out.push({ t: text[k], em });
  }
  return out;
}

/** 한 문단을 낱말 단위로 나눈다. 낱말은 [{t, em}] 조각 목록이다 (카드 줄바꿈용) */
export function words(para) {
  const out = [];
  let cur = [];
  for (const r of runs(parse(para))) {
    r.t.split(' ').forEach((part, j) => {
      if (j > 0 && cur.length) {
        out.push(cur);
        cur = [];
      }
      if (part) cur.push({ t: part, em: r.em });
    });
  }
  if (cur.length) out.push(cur);
  return out;
}

/** 공백으로 나눈 낱말의 [시작, 끝) 목록 */
const wordRanges = (text) => [...text.matchAll(/\S+/g)].map((x) => [x.index, x.index + x[0].length]);

/** 캐럿 a에 걸친 낱말 구간. 공백 위면 빈 구간 */
export const wordAt = (text, a) => wordRanges(text).find(([s, e]) => a >= s && a <= e) ?? [a, a];

/** [a, b) 구간의 강조를 뒤집는다. 모두 강조면 끄고, 하나라도 아니면 켠다 (공백·줄바꿈은 판단에서 뺀다) */
export function toggleRange(m, a, b) {
  const ink = [];
  for (let k = a; k < b; k++) if (!/\s/.test(m.text[k])) ink.push(k);
  if (!ink.length) return m;
  const v = ink.every((k) => m.mask[k]) ? 0 : 1;
  const mask = m.mask.slice();
  for (let k = a; k < b; k++) if (m.text[k] !== '\n') mask[k] = v;
  return { text: m.text, mask };
}

/** idx번째 낱말의 강조를 켜고 끈다 (낱말 칩) */
export function toggleWord(m, idx) {
  const r = wordRanges(m.text)[idx];
  return r ? toggleRange(m, r[0], r[1]) : m;
}

/** 모델 낱말 목록 [{t, em}] (낱말 칩용. em은 낱말 전체가 강조일 때) */
export const wordList = (m) =>
  wordRanges(m.text).map(([s, e]) => ({ t: m.text.slice(s, e), em: m.mask.slice(s, e).every(Boolean) }));

/**
 * 글이 next로 바뀌었을 때 강조를 옮긴다. 앞뒤 같은 부분은 그대로 두고, 새로 들어온 글자는 바로 앞 글자의 강조를 잇는다.
 * 한 번의 편집은 한 구간만 바꾸므로 공통 앞·뒤를 한 번씩 훑는 O(n)이면 된다
 */
export function applyText(m, next) {
  const prev = m.text;
  const lim = Math.min(prev.length, next.length);
  let p = 0;
  while (p < lim && prev[p] === next[p]) p++;
  let s = 0;
  while (s < lim - p && prev[prev.length - 1 - s] === next[next.length - 1 - s]) s++;
  const inherit = p > 0 && prev[p - 1] !== '\n' ? m.mask[p - 1] : 0;
  const added = Array.from({ length: next.length - p - s }, (_, k) => (next[p + k] === '\n' ? 0 : inherit));
  return { text: next, mask: [...m.mask.slice(0, p), ...added, ...m.mask.slice(prev.length - s)] };
}

/**
 * 직접 친 별표를 별표 문법대로 다시 읽는다. 줄마다 짝이 맞는 별표만 강조로 바꾸고, 아직 닫지 않은 마지막 별표는
 * 글자로 남겨 둔다 (한 글자씩 "*낱말*"을 칠 때 여는 별표가 사라지지 않게). 캐럿은 사라진 별표 수만큼 당긴다
 */
export function normalize(m, caret = m.text.length) {
  if (!m.text.includes(MARK)) return { model: m, caret };
  const HOLD = '\u0000';
  let text = '';
  let gone = 0;
  let at = 0;
  for (const line of m.text.split('\n')) {
    const n = line.split(MARK).length - 1;
    const keep = n % 2 ? line.lastIndexOf(MARK) : -1;
    for (let k = 0; k < line.length; k++) {
      const star = line[k] === MARK;
      if (star && k !== keep && at + k < caret) gone++;
      text += star && k === keep ? HOLD : line[k];
    }
    text += '\n';
    at += line.length + 1;
  }
  const back = parse(serialize({ text: text.slice(0, -1), mask: m.mask }));
  return { model: { text: back.text.replaceAll(HOLD, MARK), mask: back.mask }, caret: Math.max(0, caret - gone) };
}
