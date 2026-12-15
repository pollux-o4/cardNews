// 템플릿 모양(look)의 전략 표. 새 강조·장식·목록 표시는 표에 한 줄을 더하면 되고 그리기 코드는 그대로다 (OCP)
import { fill, on } from './paint.js';

/**
 * 강조 방식. band는 글자 크기 s에 대한 띠 모양(x·폭 여백 px, 위치·높이 비율)이고 ink는 강조 글자색이다.
 * 캔버스(paintEmphasis)와 카드 위 편집기(CSS)가 같은 band를 읽어 두 화면의 강조 모양이 어긋나지 않는다 (SSoT)
 */
const EMPHASIS = {
  hl: { band: { fill: 'hl', dx: 4, top: 0.5, h: 0.44 }, ink: (P) => P.ink },
  box: { band: { fill: 'hl', dx: 10, top: -0.06, h: 1.16 }, ink: (P) => P.boxInk },
  underline: { band: { fill: 'acc', dx: 0, top: 1.02, h: 0.08, minH: 4 }, ink: (P) => P.ink },
  color: { band: null, ink: (P) => P.acc },
};
export const emphasisOf = (k) => EMPHASIS[k] || EMPHASIS.hl;
/** 띠의 세로 자리 [위, 높이] (글자 크기 s, 글자 상자 위 기준) */
export const bandSpan = (b, s) => [s * b.top, Math.max(b.minH || 0, s * b.h)];
/** 강조 띠 한 칸을 칠한다. x·w는 글자 자리, y는 글자 상자 위 */
export function paintEmphasis(c, P, b, x, w, y, s) {
  const [top, h] = bandSpan(b, s);
  fill(c, P[b.fill], x - b.dx, y + top, w + b.dx * 2, h);
}

const NONE = { pad: 88 };
/**
 * 장식: pad 바깥 여백, backdrop 사진이 없을 때 바탕 무늬, overlay 테두리,
 * lead 머리말이 없을 때 제목 위에 얹는 것, plainKicker 머리말을 알약 없이 글자로만
 */
const DECOS = {
  none: NONE,
  paper: {
    pad: 88,
    backdrop(c, C, W, H, pad) {
      c.fillStyle = C.ink;
      c.globalAlpha = 0.07;
      for (let y = 150; y < H - 60; y += 72) c.fillRect(0, y, W, 2);
      c.globalAlpha = 0.45;
      c.fillStyle = C.acc;
      c.fillRect(pad - 36, 0, 3, H);
      c.globalAlpha = 1;
    },
  },
  grid: {
    pad: 88,
    backdrop(c, C, W, H) {
      c.fillStyle = C.ink;
      c.globalAlpha = 0.13;
      for (let y = 30; y < H; y += 60)
        for (let x = 30; x < W; x += 60) {
          c.beginPath();
          c.arc(x, y, 2.6, 0, 7);
          c.fill();
        }
      c.globalAlpha = 1;
    },
  },
  frame: {
    pad: 120,
    overlay(c, P, W, H) {
      c.strokeStyle = P.acc;
      c.lineWidth = 6;
      c.strokeRect(52, 52, W - 104, H - 104);
    },
  },
  number: {
    pad: 88,
    lead: ({ type, num, sc, x, align, P }) =>
      (type === 'body' || type === 'list') && {
        h: 118 * sc,
        g: 18 * sc,
        d: (c, y) => {
          c.font = `800 ${Math.round(130 * sc)}px Pretendard`;
          c.fillStyle = P.acc;
          c.textAlign = align;
          c.textBaseline = 'top';
          c.fillText(String(num).padStart(2, '0'), x, y - 14 * sc);
        },
      },
  },
  bar: {
    pad: 88,
    lead: ({ type, sc, x, center, P }) =>
      type !== 'quote' &&
      type !== 'cta' && {
        h: 14,
        g: 40 * sc,
        d: (c, y) => fill(c, P.acc, center ? x - 48 : x, y, 96, 14),
      },
  },
  minimal: { pad: 88, plainKicker: true },
};
export const decoOf = (k) => DECOS[k] || NONE;

/** 목록 표시: indent 글 시작 위치, paint(c, j, y, cy) 표시 그리기 */
export const LIST_MARKERS = {
  dot: {
    indent: (_ms, sc) => 40 * sc,
    paint(c, { P, pad, sc, blh }, _j, y) {
      c.fillStyle = P.acc;
      c.beginPath();
      c.arc(pad + 12 * sc, y + blh / 2, 9 * sc, 0, 7);
      c.fill();
    },
  },
  check: {
    indent: (ms, sc) => ms + 26 * sc,
    paint(c, { P, pad, sc, ms }, _j, _y, cy) {
      disc(c, P, pad, ms, cy);
      c.fillStyle = on(P.acc);
      c.strokeStyle = c.fillStyle;
      c.lineWidth = 6 * sc;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(pad + ms * 0.28, cy);
      c.lineTo(pad + ms * 0.44, cy + ms * 0.16);
      c.lineTo(pad + ms * 0.74, cy - ms * 0.16);
      c.stroke();
    },
  },
  num: {
    indent: (ms, sc) => ms + 26 * sc,
    paint(c, { P, pad, sc, ms }, j, _y, cy) {
      disc(c, P, pad, ms, cy);
      c.fillStyle = on(P.acc);
      c.font = `800 ${Math.round(28 * sc)}px Pretendard`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(j + 1, pad + ms / 2, cy + 1);
    },
  },
};
function disc(c, P, pad, ms, cy) {
  c.fillStyle = P.acc;
  c.beginPath();
  c.arc(pad + ms / 2, cy, ms / 2, 0, 7);
  c.fill();
}
