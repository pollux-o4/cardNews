// 고치는 칸 테두리 (CDD 컴포넌트, 명세: UI-001). SVG 둥근 사각형이 칸을 따라 그려지고(stroke 그리기),
// 다른 칸으로 옮기면 자리와 크기가 이어서 바뀐다. 카드 좌표로 받고 선 굵기는 화면에서 늘 같다
const NS = 'http://www.w3.org/2000/svg';

export function createFocusRing(layer, { pad = [16, 12] } = {}) {
  const doc = layer.ownerDocument;
  const svg = doc.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'ring');
  svg.setAttribute('aria-hidden', 'true');
  const rect = doc.createElementNS(NS, 'rect');
  for (const [k, v] of Object.entries({
    width: '100%',
    height: '100%',
    rx: 18,
    pathLength: 1,
    'vector-effect': 'non-scaling-stroke',
  }))
    rect.setAttribute(k, v);
  svg.append(rect);
  layer.append(svg);
  return {
    el: svg,
    /** r = {x, y, w, h} 카드 좌표 */
    show({ x, y, w, h }) {
      const [px, py] = pad;
      const was = !svg.classList.contains('on');
      svg.classList.add('on');
      svg.style.transform = `translate(${x - px}px,${y - py}px)`;
      svg.style.width = `${w + px * 2}px`;
      svg.style.height = `${h + py * 2}px`;
      if (was) {
        // 처음 보일 때는 그 자리에서 선을 그리고, 열린 채 다른 칸으로 옮길 때만 자리·크기가 이어서 바뀐다
        svg.classList.remove('draw');
        svg.classList.add('still');
        void svg.getBoundingClientRect();
        svg.classList.add('draw');
        layer.ownerDocument.defaultView.requestAnimationFrame(() => svg.classList.remove('still'));
      }
    },
    hide() {
      svg.classList.remove('on', 'draw');
    },
  };
}
