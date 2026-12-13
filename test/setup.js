// jsdom에 없는 브라우저 기능을 흉내 낸다 (캔버스, dialog, 글꼴, 화면 크기 질의)
import { afterEach } from 'vitest';
const ctx = () => {
  const t = {};
  return new Proxy(t, {
    get: (o, k) => k in o ? o[k] : k === 'measureText' ? (s => ({ width: String(s).length * 10 })) :
      k === 'createLinearGradient' ? (() => ({ addColorStop() {} })) : (() => {}),
    set: (o, k, v) => { o[k] = v; return true; },
  });
};
HTMLCanvasElement.prototype.getContext = function () { const c = ctx(); c.canvas = this; return c; };
HTMLCanvasElement.prototype.toDataURL = () => 'data:image/jpeg;base64,AA==';
HTMLCanvasElement.prototype.toBlob = cb => cb(new Blob(['x'], { type: 'image/png' }));
HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
window.scrollTo = () => {}; window.scrollBy = () => {};
Element.prototype.scrollTo = () => {}; Element.prototype.scrollIntoView = () => {};
URL.createObjectURL = () => 'blob:x';
document.fonts = { load: () => Promise.resolve() };
afterEach(() => { localStorage.clear(); });
