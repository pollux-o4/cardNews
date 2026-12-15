// 카드 위에서 글 고치기 (중재자). 캔버스가 남긴 칸 자리·글 모양(hit)으로 편집기·테두리·글 도구를 한 번에 맞춘다.
// 캔버스는 고치는 칸의 글만 비우고(draw의 hide) 그 자리에 편집기가 같은 글꼴로 글을 쓰므로, 고치기 시작해도 화면이 튀지 않는다
import { W } from '../cards/render.js';
import { fontMetrics } from '../cards/text.js';
import { fieldCss, toolbarTop } from './ui/fieldStyle.js';
import { createFocusRing } from './ui/focusRing.js';
import { createRichField } from './ui/richField.js';

/** 편집기 층에 칸 모양을 입힌다. 카드 좌표로 놓고 층 전체를 카드 크기에 맞춰 한 번 줄인다 */
function applyField(el, hit, m) {
  const { box, css } = fieldCss(hit, m);
  for (const [k, v] of Object.entries(css)) {
    if (k.startsWith('--')) el.style.setProperty(k, v);
    else el.style[k] = v;
  }
  for (const k of ['background', 'height', 'padding', 'borderRadius']) if (!(k in css)) el.style[k] = '';
  el.style.left = `${box.center ?? box.left}px`;
  el.style.top = `${box.top}px`;
  el.style.width = box.width == null ? '' : `${box.width}px`;
  el.style.translate = box.center == null ? '' : '-50% 0';
  el.classList.toggle('pill', !!hit.style.box);
  el.toggleAttribute('data-list', !!hit.style.list);
  return box;
}

export function createInline({ cv, layer, field, toolbar, onInput }) {
  const rich = createRichField(field, { onInput });
  const ring = createFocusRing(layer);
  const ctx = cv.getContext('2d');
  let hit = null;
  return {
    rich,
    get open() {
      return !field.hidden;
    },
    /** 칸 하나를 연다. plain은 강조 없는 칸(머리말) */
    show(markup, opts) {
      rich.load(markup, opts);
      field.hidden = false;
    },
    /** 다시 그린 카드의 칸 자리에 맞춘다 (글자 크기 맞춤으로 칸이 줄거나 옮겨 가도 따라간다) */
    place(h, H, { bar = true, hits = [] } = {}) {
      if (!h || field.hidden) return;
      hit = h;
      const k = cv.clientWidth / W;
      Object.assign(layer.style, { width: `${W}px`, height: `${H}px`, transform: `scale(${k})` });
      layer.style.setProperty('--ring', h.style.P.acc);
      const box = applyField(field, h, fontMetrics(ctx, h.style.font));
      const w = field.offsetWidth;
      const fh = field.offsetHeight;
      ring.show({ x: box.center == null ? box.left : box.center - w / 2, y: box.top, w, h: fh });
      toolbar.hidden = !bar;
      if (bar)
        toolbar.style.top = `${toolbarTop({
          fieldTop: (box.top - 12) * k,
          fieldBottom: (box.top + fh + 12) * k,
          barH: toolbar.offsetHeight,
          max: H * k,
          avoid: hits.filter((x) => x.f !== h.f).map((x) => ({ top: x.y * k, bottom: (x.y + x.h) * k })),
        })}px`;
    },
    hide() {
      field.hidden = true;
      toolbar.hidden = true;
      ring.hide();
      hit = null;
    },
    get hit() {
      return hit;
    },
  };
}
