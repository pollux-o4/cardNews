// 시나리오 사이 정리는 각 기능 테스트의 BeforeEachScenario/AfterEachScenario가 맡는다 (단계마다 비우면 조건이 사라진다)
// jsdom에 없는 브라우저 기능을 흉내 낸다 (캔버스, dialog, 글꼴, 화면 크기 질의)
// 글자 폭은 글자 수 × 글꼴 크기에 비례 (글자 줄이기 확인용)
const fontPx = (f) => Number.parseFloat(/(\d+(?:\.\d+)?)px/.exec(f || '')?.[1]) || 10;
const ctx = () => {
  const t = {};
  return new Proxy(t, {
    get: (o, k) =>
      k in o
        ? o[k]
        : k === 'measureText'
          ? (s) => ({ width: String(s).length * fontPx(o.font) * 0.9 })
          : k === 'createLinearGradient'
            ? () => ({ addColorStop() {} })
            : () => {},
    set: (o, k, v) => {
      o[k] = v;
      return true;
    },
  });
};
HTMLCanvasElement.prototype.getContext = function () {
  const c = ctx();
  c.canvas = this;
  return c;
};
HTMLCanvasElement.prototype.toDataURL = () => 'data:image/jpeg;base64,AA==';
HTMLCanvasElement.prototype.toBlob = (cb) => cb(new Blob(['x'], { type: 'image/png' }));
HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close = function () {
  this.removeAttribute('open');
};
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
window.scrollTo = () => {};
window.scrollBy = () => {};
Element.prototype.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};
URL.createObjectURL = () => 'blob:x';
document.fonts = { load: () => Promise.resolve() };
