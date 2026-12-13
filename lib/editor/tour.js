// 처음 쓰는 사람을 위한 4단계 안내. 집중 표시(spot)와 설명 상자(coach)를 대상 옆에 놓는다
/** 대상 사각형 r 옆에 상자를 놓을 자리 (순수 함수). vw·vh 화면, bw·bh 상자 크기 */
export function coachPlace(r0, { vw, vh, bw, bh, m = 8, edge = 12 }) {
  const L = Math.max(edge, r0.left - m); const T = Math.max(edge, r0.top - m);
  const R = Math.min(vw - edge, r0.right + m); const B = Math.min(vh - edge, r0.bottom + m);
  const r = { left: L + m, top: T + m, bottom: B - m, width: Math.max(0, R - L - m * 2) };
  const spot = { left: L, top: T, width: Math.max(24, R - L), height: Math.max(24, B - T) };
  const left = Math.min(vw - bw - 16, Math.max(16, r.left + r.width / 2 - bw / 2));
  const below = vh - r.bottom - m; const above = r.top - m;
  const box = below >= bh + 20 ? { left, top: r.bottom + m + 14 } : above >= bh + 20 ? { left, bottom: vh - r.top + m + 14 } : { left, bottom: 16 };
  return { spot, box };
}

/**
 * @param {{ $: (id) => HTMLElement, steps: {el: () => Element, t: string, b: string}[], before: () => void, done: () => void }} o
 */
export function createTour({ $, steps, before, done }) {
  let i = -1;
  const px = v => (v === undefined ? 'auto' : `${v}px`);
  function place() {
    if (i < 0 || i >= steps.length) return;
    const box = $('coach'); const bw = Math.min(380, innerWidth - 32);
    const p = coachPlace(steps[i].el().getBoundingClientRect(), { vw: innerWidth, vh: innerHeight, bw, bh: box.offsetHeight || 190 });
    Object.assign($('spot').style, { left: px(p.spot.left), top: px(p.spot.top), width: px(p.spot.width), height: px(p.spot.height) });
    Object.assign(box.style, { width: px(bw), left: px(p.box.left), top: px(p.box.top), bottom: px(p.box.bottom) });
  }
  function show() {
    const on = i >= 0 && i < steps.length;
    $('coach').hidden = $('spot').hidden = $('shade').hidden = !on;
    document.body.classList.toggle('touring', on);
    if (!on) { done(); return; }
    before(i);
    $('coachN').textContent = `${i + 1} / ${steps.length}`;
    $('coachT').textContent = steps[i].t; $('coachB').textContent = steps[i].b;
    $('coachNext').textContent = i === steps.length - 1 ? '시작하기' : '다음';
    $('coachPrev').hidden = i === 0;
    requestAnimationFrame(() => requestAnimationFrame(place));
  }
  const go = n => { i = n >= steps.length ? -1 : n; show(); };
  $('coachNext').onclick = () => go(i + 1);
  $('coachPrev').onclick = () => go(Math.max(0, i - 1));
  $('coachSkip').onclick = () => go(-1);
  $('shade').onclick = () => $('coach').animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 220 });
  let q = 0; const placeSoon = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; place(); }); };
  addEventListener('resize', placeSoon); addEventListener('scroll', placeSoon, { capture: true, passive: true });
  window.visualViewport?.addEventListener('resize', placeSoon);
  document.addEventListener('keydown', e => {
    if (i < 0) return;
    if (e.key === 'Escape') go(-1);
    if (e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
  });
  return { start: () => go(0), stop: () => { if (i >= 0) go(-1); }, get on() { return i >= 0; } };
}
