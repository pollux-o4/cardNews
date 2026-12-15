// 컴포넌트 카탈로그(CDD)의 이야기 목록. 컴포넌트마다 상태별로 따로 띄워 보고, 같은 목록을 /lab/ 화면과 테스트가 함께 쓴다 (명세: UI-001)
// 이야기는 화면 틀(React)을 모른다. mount(host)가 host 안에 진짜 컴포넌트를 붙일 뿐이다
import { findTpl, fromTpl } from '../../cards/catalog.js';
import { draw, W } from '../../cards/render.js';
import { createInline } from '../inline.js';
import { attachIndicator } from './indicator.js';

const h = (doc, html) => {
  const t = doc.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};

/** 버튼 묶음 + 알약. 누르면 고름이 옮겨 가고 알약이 따라간다 */
function group(host, { cls, attr, labels, on }) {
  const box = h(
    host.ownerDocument,
    `<div class="${cls}">${labels.map((l, i) => `<button type="button" ${attr}="${i === on}">${l}</button>`).join('')}</div>`,
  );
  host.append(box);
  box.onclick = (e) => {
    const b = e.target.closest('button');
    if (b) for (const x of box.querySelectorAll('button')) x.setAttribute(attr, String(x === b));
  };
  attachIndicator(box, { attr });
  return box;
}

/** 카드 한 장과 그 위 편집기. 왼쪽은 그대로 그린 카드, 오른쪽은 같은 칸을 고치는 중인 카드 */
function card(host, { tpl, slide, field }) {
  const doc = host.ownerDocument;
  const D = fromTpl(findTpl(tpl), { cur: slide });
  const wrap = h(doc, '<div class="cat-pair"></div>');
  host.append(wrap);
  const make = (editing) => {
    const box = h(
      doc,
      `<div class="cvwrap cat-card"><canvas width="${W}" height="${D.h}"></canvas><div class="card-layer"><div class="rich" hidden></div></div><div class="itb" hidden></div></div>`,
    );
    wrap.append(box);
    const cv = box.querySelector('canvas');
    const hits = [];
    draw(cv.getContext('2d'), D, slide, hits, undefined, editing ? { hide: field } : {});
    if (!editing) return;
    const inline = createInline({
      cv,
      layer: box.querySelector('.card-layer'),
      field: box.querySelector('.rich'),
      toolbar: box.querySelector('.itb'),
      onInput: () => {},
    });
    inline.show(D.slides[slide][field] || '', { plain: field === 'kicker', multiline: field !== 'kicker' });
    inline.place(
      hits.find((x) => x.f === field),
      D.h,
      { bar: false },
    );
  };
  make(false);
  make(true);
}

const FIELD_STATES = [
  ['형광펜 제목 (표지)', { tpl: 'hl', slide: 0, field: 'title' }],
  ['상자 강조 제목', { tpl: 'pop', slide: 0, field: 'title' }],
  ['밑줄 강조 제목', { tpl: 'mag', slide: 0, field: 'title' }],
  ['색 강조 제목', { tpl: 'report', slide: 0, field: 'title' }],
  ['머리말 알약', { tpl: 'pop', slide: 0, field: 'kicker' }],
  ['목록 본문', { tpl: 'hl', slide: 1, field: 'body' }],
  ['인용 본문', { tpl: 'quote', slide: 0, field: 'body' }],
];

export const STORIES = [
  {
    id: 'segmented',
    title: '세그먼트 (형식·글자 위치·비율)',
    states: [0, 1, 3].map((on) => ({
      name: `${on + 1}번째 고름`,
      mount: (host) => group(host, { cls: 'seg', attr: 'aria-pressed', labels: ['표지', '본문', '목록', '인용'], on }),
    })),
  },
  {
    id: 'tabs',
    title: '편집기 탭',
    states: [0, 2].map((on) => ({
      name: `${on + 1}번째 탭`,
      mount: (host) =>
        group(host, { cls: 'tabs', attr: 'aria-selected', labels: ['배치', '디자인', '사진', '카드'], on }),
    })),
  },
  {
    id: 'toolbar',
    title: '글 도구 (카드 위)',
    states: [320, 540].map((w) => ({
      name: `카드 폭 ${w}px`,
      mount: (host) => {
        const doc = host.ownerDocument;
        const stage = h(doc, `<div class="cat-stage" style="width:${w}px"></div>`);
        const bar = h(
          doc,
          '<div class="itb" role="toolbar"><span class="ifields fields"></span><button type="button">강조</button><select><option>표지</option></select><button type="button" class="pri">완료</button></div>',
        );
        stage.append(bar);
        host.append(stage);
        const fields = bar.querySelector('.ifields');
        fields.replaceWith(
          group(doc.createElement('div'), {
            cls: 'ifields fields',
            attr: 'aria-selected',
            labels: ['머리말', '제목', '본문'],
            on: 1,
          }),
        );
      },
    })),
  },
  {
    id: 'inline',
    title: '카드 위 편집기 (왼쪽: 카드, 오른쪽: 고치는 중)',
    states: FIELD_STATES.map(([name, s]) => ({ name, mount: (host) => card(host, s) })),
  },
];
