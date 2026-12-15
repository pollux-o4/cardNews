// 고른 칸 표시 (CDD 컴포넌트, 명세: UI-001). 버튼 뒤에서 미끄러지는 SVG 알약 하나가 세그먼트·탭·칸 고르기를 모두 맡는다.
// 고름 상태의 원본은 버튼의 aria 속성이고, 표시는 그것을 따라갈 뿐이다 (상태를 두 군데 두지 않음)
const NS = 'http://www.w3.org/2000/svg';

/** box 안에서 attr="true"인 버튼 뒤로 알약을 옮긴다. 이미 붙어 있으면 그대로 돌려준다 */
export function attachIndicator(box, { attr = 'aria-pressed' } = {}) {
  if (box._indicator) return box._indicator;
  const doc = box.ownerDocument;
  const svg = doc.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'thumb still');
  svg.setAttribute('aria-hidden', 'true');
  const rect = doc.createElementNS(NS, 'rect');
  rect.setAttribute('width', '100%');
  rect.setAttribute('height', '100%');
  svg.append(rect);
  box.classList.add('has-thumb');
  box.append(svg);
  let shown = false;
  const place = () => {
    const on = box.querySelector(`:scope > [${attr}="true"]`);
    if (!on?.offsetWidth) {
      svg.style.opacity = '0';
      shown = false;
      return;
    }
    const set = (k, v) => svg.style.setProperty(k, `${v}px`);
    set('--x', on.offsetLeft);
    set('--y', on.offsetTop);
    set('--w', on.offsetWidth);
    set('--h', on.offsetHeight);
    const r = Math.min(on.offsetHeight, svg.clientHeight || on.offsetHeight) / 2;
    rect.setAttribute('rx', r);
    rect.setAttribute('ry', r);
    svg.style.opacity = '1';
    if (!shown) {
      // 처음 보일 때는 0에서 날아오지 않고 그 자리에 바로 선다
      shown = true;
      svg.classList.add('still');
      void svg.getBoundingClientRect();
      requestAnimationFrame(() => svg.classList.remove('still'));
    }
  };
  const win = doc.defaultView;
  new win.MutationObserver(place).observe(box, {
    attributes: true,
    subtree: true,
    attributeFilter: [attr],
    childList: true,
  });
  if (win.ResizeObserver) new win.ResizeObserver(place).observe(box);
  place();
  box._indicator = { place, el: svg };
  return box._indicator;
}
