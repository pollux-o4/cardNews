// 소개 페이지용 미리보기 그림. 템플릿 표지는 한 번 그리면 기억해 둔다
import { FONTS, findTpl, fromTpl } from './catalog.js';
import { draw } from './render.js';
import { resetMeasures } from './text.js';

export function snap(D, i, q = 0.7, imgs) {
  const o = document.createElement('canvas');
  draw(o.getContext('2d'), D, i, null, imgs);
  return o.toDataURL('image/jpeg', q);
}

const demo = (t) => ({ ...fromTpl(t), handle: '@my_account' });
const covers = new Map();
/** 템플릿 표지 그림. 글꼴을 다 받은 뒤에는 같은 그림을 다시 쓴다 */
export function tplCover(t, { fresh = false } = {}) {
  if (fresh || !covers.has(t.id)) covers.set(t.id, snap(demo(t), 0, 0.78));
  return covers.get(t.id);
}
/** 첫 화면 카드 세 장: 뒤 두 장과 맨 앞 표지 (맨 앞은 글이 꽉 찬 표지라야 빈 카드처럼 보이지 않는다) */
export const heroImages = () => [tplCover(findTpl('report')), tplCover(findTpl('pop')), tplCover(findTpl('hl'))];

/** 카드에 쓰는 모든 글꼴(catalog의 FONTS)을 받고, 대체 글꼴로 잰 폭과 그려 둔 표지를 버린다 */
export function FONTS_READY() {
  const loads = FONTS.filter((f) => f.f !== 'Pretendard').map((f) =>
    document.fonts.load(`${f.w ? `${f.w} ` : ''}40px "${f.f}"`),
  );
  const pretendard = ['500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 40px Pretendard`));
  return Promise.allSettled([...loads, ...pretendard, document.fonts.load('700 200px "Gowun Batang"')]).then(() => {
    resetMeasures();
    covers.clear();
  });
}
