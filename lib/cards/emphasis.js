// *별표* 강조 문법의 원본(SSoT). 카드 그리기와 편집 도구가 이 규칙 하나를 함께 쓴다 (명세: CARD-001)
const MARK = '*';
const WRAPPED = /^\*[^*]+\*$/;

/** 한 문단을 낱말 단위로 나눈다. 낱말은 [{t, em}] 조각 목록이다. */
export function words(para) {
  const out = [];
  let cur = [];
  String(para)
    .split(MARK)
    .forEach((seg, si) => {
      const em = si % 2 === 1;
      seg.split(' ').forEach((part, j) => {
        if (j > 0 && cur.length) {
          out.push(cur);
          cur = [];
        }
        if (part) cur.push({ t: part, em });
      });
    });
  if (cur.length) out.push(cur);
  return out;
}

/** 고른 범위 [a, b)를 강조로 감싼다. 감싼 뒤의 선택 범위도 돌려준다. */
export const wrapEm = (v, a, b) => ({
  v: v.slice(0, a) + MARK + v.slice(a, b) + MARK + v.slice(b),
  a: a + 1,
  b: b + 1,
});

export const isEm = (w) => WRAPPED.test(w);
export const plainWord = (w) => w.replaceAll(MARK, '');

/** idx번째 낱말(공백으로 나눈)의 강조를 켜고 끈다. 공백은 그대로 둔다. */
export function toggleEm(text, idx) {
  let n = -1;
  return text
    .split(/(\s+)/)
    .map((t) => {
      if (/^\s*$/.test(t)) return t;
      n++;
      if (n !== idx) return t;
      return isEm(t) ? t.slice(1, -1) : MARK + plainWord(t) + MARK;
    })
    .join('');
}
