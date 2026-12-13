// 캔버스 그리기의 작은 도구들 (상태 없음)
export const W = 1080;

const luminance = (hex) => {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return 1;
  const n = Number.parseInt(m[1], 16);
  return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
};
/** 바탕색 위에서 읽히는 글자색 */
export const on = (hex) => (luminance(hex) < 0.55 ? '#ffffff' : '#111111');

export function fill(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

export function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
}
export function pill(c, x, y, w, h, r) {
  roundRect(c, x, y, w, h, r);
  c.fill();
}
