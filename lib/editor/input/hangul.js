// 두벌식 한글 조합기 (순수 함수). 앱 키패드가 자모를 하나씩 넣으면 완성된 글과 조합 중인 글자를 돌려준다 (INPUT-001)
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const VOWEL_PAIR = { ㅗㅏ: 'ㅘ', ㅗㅐ: 'ㅙ', ㅗㅣ: 'ㅚ', ㅜㅓ: 'ㅝ', ㅜㅔ: 'ㅞ', ㅜㅣ: 'ㅟ', ㅡㅣ: 'ㅢ' };
const FINAL_PAIR = { ㄱㅅ: 'ㄳ', ㄴㅈ: 'ㄵ', ㄴㅎ: 'ㄶ', ㄹㄱ: 'ㄺ', ㄹㅁ: 'ㄻ', ㄹㅂ: 'ㄼ', ㄹㅅ: 'ㄽ', ㄹㅌ: 'ㄾ', ㄹㅍ: 'ㄿ', ㄹㅎ: 'ㅀ', ㅂㅅ: 'ㅄ' };
const SHIFTED = { ㅂ: 'ㅃ', ㅈ: 'ㅉ', ㄷ: 'ㄸ', ㄱ: 'ㄲ', ㅅ: 'ㅆ', ㅐ: 'ㅒ', ㅔ: 'ㅖ' };

const isConsonant = k => CHO.includes(k) || (k !== '' && JONG.includes(k));
const isVowel = k => JUNG.includes(k);
export const isJamo = k => isConsonant(k) || isVowel(k);
export const shift = k => SHIFTED[k] || k;

const syllable = (c, v, j) =>
  c && v && CHO.includes(c) ? String.fromCharCode(0xac00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(j || '')) : (c || '') + (v || '');

/** 자모 목록 → { out 끝난 글, block 조합 중 글자, keys 조합 중 글자의 자모 } */
export function feed(keys) {
  let out = ''; let c = null; let v = null; let j = null; let jk = []; let bk = [];
  const flush = () => { out += syllable(c, v, j); c = v = j = null; jk = []; bk = []; };
  const start = k => { flush(); c = k; bk = [k]; };
  for (const k of keys) {
    if (isConsonant(k)) {
      if (!c && !v) { c = k; bk = [k]; }
      else if (c && !v) start(k);
      else if (v && !j) { if (c && JONG.includes(k)) { j = k; jk = [k]; bk.push(k); } else start(k); }
      else { const pair = jk.length === 1 && FINAL_PAIR[j + k]; if (pair) { j = pair; jk.push(k); bk.push(k); } else start(k); }
    } else if (isVowel(k)) {
      if (c && !v) { v = k; bk.push(k); }
      else if (v && !j) { const pair = VOWEL_PAIR[v + k]; if (pair) { v = pair; bk.push(k); } else { flush(); v = k; bk = [k]; } }
      else if (j) { // 받침이 다음 글자의 첫소리로 넘어간다
        const moved = jk.length === 2 ? jk[1] : j; j = jk.length === 2 ? jk[0] : null;
        flush(); c = moved; v = k; bk = [moved, k];
      } else { v = k; bk = [k]; }
    } else { flush(); out += k; }
  }
  return { out, block: syllable(c, v, j), keys: bk };
}

/** 입력칸 하나의 조합 상태. keys 조합 중 자모, at 조합 글자 위치, len 그 길이 */
export const EMPTY = Object.freeze({ keys: [], at: -1, len: 0 });
const composing = (st, a, b) => st.keys.length && a === b && a === st.at + st.len;

/** 글자 str을 넣는다. 결과: { value, caret, state } */
export function insert(st, { value, a, b }, str, jamo) {
  if (!(jamo && composing(st, a, b))) st = EMPTY;
  if (!jamo) return { value: value.slice(0, a) + str + value.slice(b), caret: a + str.length, state: EMPTY };
  const base = st.keys.length ? st.at : a; const end = st.keys.length ? st.at + st.len : b;
  const r = feed([...st.keys, str]); const ins = r.out + r.block;
  return { value: value.slice(0, base) + ins + value.slice(end), caret: base + ins.length, state: { keys: r.keys, at: base + r.out.length, len: r.block.length } };
}

/** 한 칸 지운다. 조합 중이면 자모 하나만 지운다 */
export function backspace(st, { value, a, b }) {
  if (composing(st, a, b)) {
    const keys = st.keys.slice(0, -1); const blk = feed(keys).block;
    return { value: value.slice(0, st.at) + blk + value.slice(a), caret: st.at + blk.length, state: keys.length ? { keys, at: st.at, len: blk.length } : EMPTY };
  }
  if (a !== b) return { value: value.slice(0, a) + value.slice(b), caret: a, state: EMPTY };
  if (a === 0) return { value, caret: 0, state: EMPTY };
  const n = a - [...value.slice(0, a)].pop().length;
  return { value: value.slice(0, n) + value.slice(a), caret: n, state: EMPTY };
}
