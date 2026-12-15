// 카드 한 장을 캔버스에 그린다 (명세: CARD-001 강조·줄바꿈·글 맞춤)
// 흐름: 바탕 → 머리(계정·쪽) → 본문 블록 쌓기·맞춤 → 아래(진행 막대·안내). 모양별 차이는 looks.js 전략 표가 맡는다
import { CARD_TYPES, FONTS, lookOf, TPL, tplColors, typeOf } from './catalog.js';
import { decoOf, LIST_MARKERS } from './looks.js';
import { on, pill, roundRect, W } from './paint.js';
import { drawLine, measure, wrapRich } from './text.js';

export { W };

const weightOf = (f) => FONTS.find((x) => x.f === f)?.w;
export const tFont = (f, px) => `${weightOf(f) ? `${weightOf(f)} ` : ''}${Math.round(px)}px "${f}"`;
const bFont = (px) => `500 ${Math.round(px)}px Pretendard`;

const MIN_STEP = 9; // 글이 넘치면 5%씩 줄이고 최대 45%까지 (scale = 1 - 0.05k)
const scaleAt = (k) => 1 - 0.05 * k;

/** 앞에서부터 센 본문·목록 카드 번호 (number 장식의 01, 02…) */
const numberOf = (slides, i) =>
  slides.slice(0, i + 1).filter((x) => (x.type || 'body') === 'body' || x.type === 'list').length;

/** 그리기 결과를 바꾸는 값만 모은 열쇠. 같으면 썸네일을 다시 그리지 않아도 된다 */
export function drawKey(D, i, img) {
  const s = D.slides[i];
  return JSON.stringify([
    D.tpl,
    D.colors,
    D.font,
    D.size,
    D.h,
    D.handle,
    D.slides.length,
    i,
    numberOf(D.slides, i),
    s,
    img?.src ?? null,
  ]);
}

function paintBackground(c, s, C, P, deco, H, pad, im) {
  c.fillStyle = C.bg;
  c.fillRect(0, 0, W, H);
  if (im) {
    const r = Math.max(W / im.width, H / im.height);
    const w = im.width * r;
    const h = im.height * r;
    c.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
    const g = c.createLinearGradient(0, 0, 0, H);
    const d = (s.dim ?? 45) / 100;
    g.addColorStop(0, `rgba(0,0,0,${d * 0.7})`);
    g.addColorStop(1, `rgba(0,0,0,${Math.min(0.92, d * 1.3)})`);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    Object.assign(P, {
      ink: '#ffffff',
      acc: '#ffe14d',
      hl: P.em === 'hl' ? 'rgba(255,225,77,.55)' : '#ffe14d',
      boxInk: '#111111',
    });
  } else deco.backdrop?.(c, C, W, H, pad);
  deco.overlay?.(c, P, W, H);
}

function paintHeader(c, D, i, N, P, pad) {
  const hy = pad + 24;
  if (D.handle) {
    c.fillStyle = P.acc;
    c.beginPath();
    c.arc(pad + 24, hy, 24, 0, 7);
    c.fill();
    c.fillStyle = on(P.acc);
    c.font = '800 24px Pretendard';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText((D.handle.replace('@', '')[0] || 'C').toUpperCase(), pad + 24, hy + 1);
    c.fillStyle = P.ink;
    c.globalAlpha = 0.88;
    c.font = '600 28px Pretendard';
    c.textAlign = 'left';
    c.fillText(D.handle, pad + 62, hy + 1);
    c.globalAlpha = 1;
  }
  c.font = '700 24px Pretendard';
  const pt = `${i + 1} / ${N}`;
  const pw = measure(c, pt) + 36;
  c.fillStyle = P.ink;
  c.globalAlpha = 0.1;
  pill(c, W - pad - pw, hy - 22, pw, 44, 22);
  c.globalAlpha = 0.85;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(pt, W - pad - pw / 2, hy + 1);
  c.globalAlpha = 1;
}

/** 크기 sc에서 쌓을 블록 목록. 블록 = {f 편집 칸, fs 글자 크기, h 높이, g 아래 간격, d(c, y) 그리기} */
function buildBlocks(c, ctx, sc) {
  const { D, s, type, T, L, deco, P, x, align, center, pad, maxW, k, num } = ctx;
  const it = [];
  const look = { align, color: P.ink, alpha: 1, x: pad, w: maxW, P: { ...P } };
  if (s.kicker && type !== 'quote') it.push(kickerBlock(s.kicker, sc, ctx));
  const lead = !s.kicker && deco.lead?.({ type, num, sc, x, align, center, P });
  if (lead) it.push(lead);
  if (type === 'quote')
    it.push({
      h: 110 * sc,
      g: 20 * sc,
      d: (c, y) => {
        c.font = `700 ${Math.round(240 * sc)}px "Gowun Batang"`;
        c.fillStyle = P.acc;
        c.textAlign = 'center';
        c.textBaseline = 'top';
        c.fillText('“', x, y - 20 * sc);
      },
    });

  const ts = T.title * k * sc;
  c.font = tFont(D.font, ts);
  const tl = wrapRich(c, s.title, maxW);
  const tlh = ts * 1.22;
  it.push({
    f: 'title',
    fs: ts,
    h: tl.length * tlh,
    g: s.body ? T.gap * sc : 0,
    style: { ...look, font: tFont(D.font, ts), size: ts, lh: tlh },
    d: (c, y, text = true) => {
      if (!text) return;
      c.font = tFont(D.font, ts);
      tl.forEach((l, j) => {
        drawLine(c, l, x, y + j * tlh, ts, align, P);
      });
    },
  });
  if (!s.body) return it;

  const bs = T.body * k * sc;
  c.font = bFont(bs);
  if (type === 'list') {
    const mk = LIST_MARKERS[L.list] || LIST_MARKERS.dot;
    const ms = 54 * sc;
    const ind = mk.indent(ms, sc);
    const blh = bs * 1.5;
    const items = String(s.body)
      .split('\n')
      .filter((l) => l.trim())
      .map((l) => wrapRich(c, l, maxW - ms - 26 * sc));
    const hs = items.map((ls) => Math.max(ms, ls.length * blh));
    it.push({
      f: 'body',
      fs: bs,
      h: hs.reduce((a, b) => a + b, 0) + (items.length - 1) * 30 * sc,
      g: 0,
      style: {
        ...look,
        align: 'left',
        font: bFont(bs),
        size: bs,
        lh: blh,
        list: { indent: ind, width: maxW - ms - 26 * sc, min: ms, gap: 30 * sc, nudge: bs * 0.18 },
      },
      d: (c, y, text = true) =>
        items.forEach((ls, j) => {
          mk.paint(c, { P, pad, sc, ms, blh }, j, y, y + ms / 2);
          const ty = y + (ls.length === 1 ? Math.max(0, (ms - blh) / 2) : 0);
          c.font = bFont(bs);
          if (text)
            ls.forEach((l, q) => {
              drawLine(c, l, pad + ind, ty + q * blh + bs * 0.18, bs, 'left', P);
            });
          y += hs[j] + 30 * sc;
        }),
    });
  } else {
    const bl = wrapRich(c, type === 'quote' ? `— ${s.body}` : s.body, maxW);
    const blh = bs * 1.6;
    const alpha = type === 'body' ? 0.9 : 0.78;
    it.push({
      f: 'body',
      fs: bs,
      h: bl.length * blh,
      g: 0,
      style: { ...look, font: bFont(bs), size: bs, lh: blh, alpha, prefix: type === 'quote' ? '— ' : '' },
      d: (c, y, text = true) => {
        if (!text) return;
        c.font = bFont(bs);
        c.globalAlpha = alpha;
        bl.forEach((l, j) => {
          drawLine(c, l, x, y + j * blh, bs, align, P);
        });
        c.globalAlpha = 1;
      },
    });
  }
  return it;
}

/** 머리말: 알약(기본) 또는 글자만(plainKicker). 별표 강조 없이 글 그대로 쓴다 */
function kickerBlock(text, sc, ctx) {
  const { deco, P, x, center } = ctx;
  const style = kickerStyle(sc, ctx);
  const { font, size: fs } = style;
  if (deco.plainKicker)
    return {
      f: 'kicker',
      fs,
      h: 34 * sc,
      g: 30 * sc,
      style,
      d: (c, y, show = true) => {
        if (!show) return;
        c.font = font;
        c.fillStyle = P.acc;
        c.textAlign = style.align;
        c.textBaseline = 'top';
        c.fillText(text, x, y);
      },
    };
  return {
    f: 'kicker',
    fs,
    h: 58 * sc,
    g: 34 * sc,
    style,
    d: (c, y, show = true) => {
      if (!show) return; // 알약도 편집기가 함께 그린다 (글 길이에 따라 폭이 바뀌므로)
      c.font = font;
      const tw = measure(c, text) + 44 * sc;
      const x0 = center ? x - tw / 2 : x;
      c.fillStyle = P.acc;
      pill(c, x0, y, tw, 58 * sc, 29 * sc);
      c.fillStyle = on(P.acc);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(text, x0 + tw / 2, y + 30 * sc);
    },
  };
}
function kickerStyle(sc, { deco, P, align, pad, maxW }) {
  const fs = 30 * sc;
  const base = {
    align,
    alpha: 1,
    x: pad,
    w: maxW,
    P: { ...P },
    plain: true,
    font: `700 ${Math.round(fs)}px Pretendard`,
    size: fs,
  };
  if (deco.plainKicker) return { ...base, color: P.acc, lh: 34 * sc };
  return { ...base, color: on(P.acc), lh: 58 * sc, box: { bg: P.acc, h: 58 * sc, padX: 22 * sc, r: 29 * sc } };
}

const heightOf = (it) => it.reduce((a, b) => a + b.h + b.g, 0);
/** 넘치지 않는 가장 큰 크기를 찾는다. 높이는 크기에 따라 줄어드므로 이분 탐색 (최대 4번 쌓기) */
function fitBlocks(c, ctx, room) {
  const it = buildBlocks(c, ctx, 1);
  if (heightOf(it) <= room) return it;
  let lo = 1;
  let hi = MIN_STEP;
  let best = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const cand = buildBlocks(c, ctx, scaleAt(mid));
    if (heightOf(cand) <= room) {
      best = cand;
      hi = mid - 1;
    } else lo = mid + 1;
  }
  return best || buildBlocks(c, ctx, scaleAt(MIN_STEP));
}

function ghost(c, P, gx, gy, gw, gh, label) {
  c.save();
  c.globalAlpha = 0.55;
  c.strokeStyle = P.ink;
  c.lineWidth = 3;
  c.setLineDash([12, 10]);
  roundRect(c, gx, gy, gw, gh, 16);
  c.stroke();
  c.fillStyle = P.ink;
  c.font = '600 30px Pretendard';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(label, gx + gw / 2, gy + gh / 2 + 1);
  c.restore();
}

function paintFooter(c, i, N, type, P, pad, H) {
  const by = H - pad + 14;
  const seg = (W - pad * 2 - (N - 1) * 8) / N;
  for (let j = 0; j < N; j++) {
    c.fillStyle = P.ink;
    c.globalAlpha = j <= i ? 0.9 : 0.18;
    pill(c, pad + j * (seg + 8), by, seg, 6, 3);
  }
  c.globalAlpha = 1;
  if (type === 'cover' && N > 1) {
    c.font = '700 30px Pretendard';
    c.fillStyle = P.ink;
    c.textAlign = 'right';
    c.textBaseline = 'alphabetic';
    c.fillText('밀어서 보기', W - pad - 56, by - 34);
    c.fillStyle = P.acc;
    c.beginPath();
    c.arc(W - pad - 20, by - 44, 20, 0, 7);
    c.fill();
    c.strokeStyle = on(P.acc);
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(W - pad - 26, by - 54);
    c.lineTo(W - pad - 16, by - 44);
    c.lineTo(W - pad - 26, by - 34);
    c.stroke();
  }
  if (type === 'cta')
    CTA_ICONS.forEach((icon, j) => {
      paintCtaIcon(c, P, icon, W / 2 + (j - 1) * 210, H - pad - 150);
    });
}

const CTA_ICONS = [
  {
    label: '저장',
    path: (c, x, y) => {
      c.moveTo(x - 14, y - 20);
      c.lineTo(x + 14, y - 20);
      c.lineTo(x + 14, y + 20);
      c.lineTo(x, y + 9);
      c.lineTo(x - 14, y + 20);
      c.closePath();
    },
  },
  {
    label: '공유',
    path: (c, x, y) => {
      c.moveTo(x - 20, y - 2);
      c.lineTo(x + 20, y - 18);
      c.lineTo(x + 6, y + 20);
      c.lineTo(x - 2, y + 4);
      c.closePath();
    },
  },
  {
    label: '팔로우',
    path: (c, x, y) => {
      c.moveTo(x - 16, y);
      c.lineTo(x + 16, y);
      c.moveTo(x, y - 16);
      c.lineTo(x, y + 16);
    },
  },
];
function paintCtaIcon(c, P, icon, cx, iy) {
  c.fillStyle = P.acc;
  c.beginPath();
  c.arc(cx, iy, 50, 0, 7);
  c.fill();
  const fg = on(P.acc);
  c.strokeStyle = fg;
  c.fillStyle = fg;
  c.lineWidth = 5;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.beginPath();
  icon.path(c, cx, iy);
  c.stroke();
  c.fillStyle = P.ink;
  c.font = '700 28px Pretendard';
  c.textAlign = 'center';
  c.textBaseline = 'top';
  c.fillText(icon.label, cx, iy + 66);
}

/**
 * D 덱의 i번째 카드를 c에 그린다. hits가 있으면 편집 칸 자리와 글 모양(style)을 채우고 빈 칸 안내를 그린다 (저장 이미지에는 없음).
 * hide 칸은 자리만 재고 글은 그리지 않는다: 카드 위 편집기가 같은 style로 그 자리에 글을 그린다
 */
export function draw(c, D, i, hits, imgs = new Map(), { hide } = {}) {
  const L = lookOf(D);
  const C = D.colors || tplColors(TPL[0]);
  const deco = decoOf(L.deco);
  const s = D.slides[i];
  const N = D.slides.length;
  const H = D.h;
  const k = (D.size || 100) / 100;
  const type = typeOf(s, i);
  const T = CARD_TYPES[type];
  const pad = deco.pad;
  c.canvas.width = W;
  c.canvas.height = H;
  const P = { ink: C.ink, acc: C.acc, hl: C.hl, em: L.em, boxInk: on(C.hl) };
  paintBackground(c, s, C, P, deco, H, pad, imgs.get(s.id));
  paintHeader(c, D, i, N, P, pad);

  const top = pad + 96;
  const bottom = H - pad - T.foot;
  const center = T.center || (type === 'cover' && s.layout === 'center');
  const x = center ? W / 2 : pad;
  const maxW = W - pad * 2;
  const ctx = {
    D,
    s,
    type,
    T,
    L,
    deco,
    P,
    x,
    align: center ? 'center' : 'left',
    center,
    pad,
    maxW,
    k,
    num: numberOf(D.slides, i),
  };
  const it = fitBlocks(c, ctx, bottom - top);
  const total = heightOf(it);
  const lay = center && type !== 'cover' ? 'center' : s.layout || 'top';
  let y = lay === 'top' ? top : lay === 'bottom' ? bottom - total : top + (bottom - top - total) / 2;
  const y0 = y;
  for (const b of it) {
    b.d(c, y, !b.f || b.f !== hide);
    if (hits && b.f) hits.push({ f: b.f, x: pad, y, w: maxW, h: b.h, fs: b.fs, style: b.style });
    y += b.h + b.g;
  }
  if (hits) {
    if (!s.body && y + 30 + 90 < H - pad - 40) {
      if (hide !== 'body') ghost(c, P, pad, y + 30, maxW, 90, '+ 본문 추가');
      const bs = T.body * k;
      const style = {
        align: ctx.align,
        color: P.ink,
        alpha: 0.9,
        x: pad,
        w: maxW,
        P: { ...P },
        font: `500 ${Math.round(bs)}px Pretendard`,
        size: bs,
        lh: bs * 1.6,
      };
      hits.push({ f: 'body', x: pad, y: y + 30, w: maxW, h: 90, fs: bs, style });
    }
    if (type === 'cover' && !s.kicker && y0 - 84 > pad + 60) {
      const gw = 220;
      if (hide !== 'kicker') ghost(c, P, center ? W / 2 - gw / 2 : pad, y0 - 84, gw, 60, '+ 머리말');
      hits.push({ f: 'kicker', x: pad, y: y0 - 84, w: maxW, h: 60, fs: 30, style: kickerStyle(1, ctx) });
    }
  }
  paintFooter(c, i, N, type, P, pad, H);
}
