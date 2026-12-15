// 강조 조각이 섞인 글을 폭에 맞춰 줄로 나누고 그린다. 글자 폭은 글꼴별로 기억해 같은 글을 두 번 재지 않는다
import { words } from './emphasis.js';
import { emphasisOf, paintEmphasis } from './looks.js';

const LIMIT = 4000;
const cache = new Map(); // font → Map(text → width)

/** 웹 글꼴이 다 받아지면 대체 글꼴로 잰 폭을 버린다 (글꼴 이름은 같아도 폭이 달라진다) */
export function resetMeasures() {
  cache.clear();
}

/** c.font 기준 글자 폭 (기억해 둔 값) */
export function measure(c, t) {
  let byFont = cache.get(c.font);
  if (!byFont) {
    if (cache.size > 32) cache.clear();
    byFont = new Map();
    cache.set(c.font, byFont);
  }
  let w = byFont.get(t);
  if (w === undefined) {
    if (byFont.size > LIMIT) byFont.clear();
    w = c.measureText(t).width;
    byFont.set(t, w);
  }
  return w;
}
const wordW = (c, w) => w.reduce((a, p) => a + measure(c, p.t), 0);

/** 글을 max 폭 줄 목록으로 나눈다. 줄 = 낱말 목록, 너무 긴 낱말은 글자 단위로 자른다 */
export function wrapRich(c, text, max) {
  const lines = [];
  const sp = measure(c, ' ');
  for (const para of String(text || '').split('\n')) {
    let line = [];
    let lw = 0;
    for (const w of words(para)) {
      const width = wordW(c, w);
      if (width > max) {
        for (const p of w)
          for (const ch of p.t) {
            const cw = measure(c, ch);
            if (lw + cw > max && line.length) {
              lines.push(line);
              line = [];
              lw = 0;
            }
            if (!line.length) line.push([]);
            line[line.length - 1].push({ t: ch, em: p.em });
            lw += cw;
          }
        continue;
      }
      if (line.length && lw + sp + width > max) {
        lines.push(line);
        line = [];
        lw = 0;
      }
      lw += (line.length ? sp : 0) + width;
      line.push(w);
    }
    lines.push(line);
  }
  return lines;
}

const lineW = (c, line, sp) => line.reduce((a, w, i) => a + (i ? sp : 0) + wordW(c, w), 0);

/** 한 줄을 그린다. 바탕을 모두 먼저 칠하고 글자를 나중에 써서 바탕이 앞 글자를 덮지 않게 한다 */
export function drawLine(c, line, x, y, size, align, P) {
  const sp = measure(c, ' ');
  const em = emphasisOf(P.em);
  let cx = align === 'center' ? x - lineW(c, line, sp) / 2 : x;
  c.textAlign = 'left';
  c.textBaseline = 'top';
  const bgs = [];
  const txt = [];
  line.forEach((w, wi) => {
    if (wi) {
      const prev = line[wi - 1].at(-1);
      if (prev.em && w[0].em && em.band) bgs.push(cx, sp); // 강조가 이어지면 띄어쓰기 칸도 칠한다
      cx += sp;
    }
    for (const p of w) {
      const pw = measure(c, p.t);
      if (p.em && em.band) bgs.push(cx, pw);
      txt.push(p.t, cx, p.em ? em.ink(P) : P.ink);
      cx += pw;
    }
  });
  for (let k = 0; k < bgs.length; k += 2) paintEmphasis(c, P, em.band, bgs[k], bgs[k + 1], y, size);
  for (let k = 0; k < txt.length; k += 3) {
    c.fillStyle = txt[k + 2];
    c.fillText(txt[k], txt[k + 1], y);
  }
}

const fontPx = (font) => Number.parseFloat(/(\d+(?:\.\d+)?)px/.exec(font)?.[1]) || 16;
/** 글꼴의 세로 치수 {A 위, D 아래, emA 글자 상자 위까지}. 웹 글꼴마다 다르므로 브라우저가 잰 값을 쓴다 */
export function fontMetrics(c, font) {
  c.font = font;
  c.textBaseline = 'alphabetic';
  const m = c.measureText('가Hg');
  const s = fontPx(font);
  const A = m.fontBoundingBoxAscent ?? s * 0.95;
  const D = m.fontBoundingBoxDescent ?? s * 0.25;
  return { A, D, emA: m.emHeightAscent ?? (s * A) / (A + D) };
}
/**
 * 캔버스 줄 위치(글자 상자 위, textBaseline 'top')와 HTML 줄 상자 위의 차이.
 * HTML은 줄 높이 lh 안에서 글자를 가운데 두므로 기준선 = 위 + (lh − A − D)/2 + A, 캔버스 기준선 = y + emA
 */
export const lineShift = ({ A, D, emA }, lh) => emA - (lh + A - D) / 2;
