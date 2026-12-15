// 카드 칸의 글 모양(render.js가 hits에 남기는 style) → 카드 위 편집기 CSS. 순수 함수라 화면 없이 확인할 수 있다 (명세: UI-001)
// 캔버스와 같은 글꼴·줄 높이·폭·강조 띠를 쓰므로 편집을 시작해도 글자가 제자리에 있다
import { bandSpan, emphasisOf } from '../../cards/looks.js';
import { lineShift } from '../../cards/text.js';

const px = (n) => `${Math.round(n * 100) / 100}px`;

/**
 * hit = {x, y, style}, m = fontMetrics(style.font). 돌려주는 값은 카드 좌표(1080 기준)라
 * 편집기 층 전체를 카드 크기에 맞춰 한 번 줄이면(scale) 모든 칸이 함께 맞는다
 */
export function fieldCss({ y, style: st }, m) {
  const em = emphasisOf(st.P.em);
  const css = {
    font: st.font,
    lineHeight: px(st.lh),
    color: st.color,
    opacity: String(st.alpha ?? 1),
    textAlign: st.align,
    caretColor: st.P.acc,
    '--em-ink': em.ink(st.P),
    '--em-bg': 'none',
    '--em-pad': '0px',
    '--prefix': st.prefix ? JSON.stringify(st.prefix) : '""',
  };
  if (em.band) {
    // span 바탕은 글꼴의 위·아래(A+D) 상자에 칠해진다. 글자 상자 위는 그 상자 위에서 A − emA 아래
    const [t, h] = bandSpan(em.band, st.size);
    const a = m.A - m.emA + t;
    const c = st.P[em.band.fill];
    css['--em-bg'] = `linear-gradient(transparent ${px(a)},${c} ${px(a)},${c} ${px(a + h)},transparent ${px(a + h)})`;
    css['--em-pad'] = px(em.band.dx);
  }
  const box = { left: st.x, top: y, width: st.w };
  if (st.box) {
    Object.assign(css, {
      background: st.box.bg,
      height: px(st.box.h),
      lineHeight: px(st.box.h),
      padding: `0 ${px(st.box.padX)}`,
      borderRadius: px(st.box.r),
    });
    box.width = null; // 알약은 글 길이만큼
    if (st.align === 'center') box.center = st.x + st.w / 2;
  } else box.top = y + lineShift(m, st.lh) + (st.list?.nudge ?? 0);
  if (st.list) {
    Object.assign(css, {
      '--li-indent': px(st.list.indent),
      '--li-width': px(st.list.indent + st.list.width),
      '--li-gap': px(st.list.gap),
    });
  }
  return { box, css };
}

/**
 * 글 도구 막대의 세로 자리(화면 px). 칸 바로 위부터 위로, 자리가 없으면 칸 아래부터 아래로
 * 다른 글(avoid: {top, bottom})을 건너뛰며 처음 빈 곳을 찾는다. 막대가 막는 칸이 없게 한다
 */
export function toolbarTop({
  fieldTop,
  fieldBottom,
  barH,
  gap = 10,
  min = 4,
  max = Number.POSITIVE_INFINITY,
  avoid = [],
}) {
  const blocker = (y) => avoid.find((b) => y < b.bottom + gap && y + barH > b.top - gap);
  let y = fieldTop - gap - barH;
  for (let b = blocker(y); b && y >= min; b = blocker(y)) y = b.top - gap - barH;
  if (y >= min) return y;
  y = fieldBottom + gap;
  for (let b = blocker(y); b && y + barH <= max; b = blocker(y)) y = b.bottom + gap;
  return y + barH <= max ? y : fieldBottom + gap;
}
