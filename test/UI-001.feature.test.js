import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { expect } from 'vitest';
import { findTpl, fromTpl } from '../lib/cards/catalog.js';
import { draw } from '../lib/cards/render.js';
import { fieldCss, toolbarTop } from '../lib/editor/ui/fieldStyle.js';
import { attachIndicator } from '../lib/editor/ui/indicator.js';
import { createRichField } from '../lib/editor/ui/richField.js';
import { STORIES } from '../lib/editor/ui/stories.js';

// UI-001 사례의 정본은 features/UI-001.feature (명세: docs/specs/behavior/UI-001--inline-editor-motion.md)
const feature = await loadFeature('features/UI-001.feature', { language: 'ko' });
const tick = () => new Promise((r) => setTimeout(r, 0));

function field(markup) {
  document.body.innerHTML = '<div id="f"></div>';
  const el = document.getElementById('f');
  const rich = createRichField(el);
  rich.load(markup);
  el.focus();
  return rich;
}
/** 브라우저가 글자를 넣은 것처럼: 문단 끝에 글을 붙이고 input을 보낸다 */
function typeAtEnd(rich, s) {
  const p = rich.el.lastElementChild;
  p.append(document.createTextNode(s));
  rich.select(rich.text().length);
  const r = document.createRange();
  r.selectNodeContents(p);
  r.collapse(false);
  getSelection().removeAllRanges();
  getSelection().addRange(r);
  rich.el.dispatchEvent(new Event('input'));
}

describeFeature(feature, ({ Scenario }) => {
  Scenario('고치는 칸은 캔버스가 비우고 같은 자리·글 모양을 편집기에 넘긴다', ({ Given, When, Then, And }) => {
    let D;
    const drawn = [];
    const hits = [];
    Given('형광펜 템플릿의 표지 카드가 있다', () => {
      D = fromTpl(findTpl('hl'));
    });
    When('제목을 고치는 중으로 카드를 그리면', () => {
      const c = document.createElement('canvas').getContext('2d');
      c.fillText = (s) => drawn.push(s);
      draw(c, D, 0, hits, undefined, { hide: 'title' });
    });
    Then('캔버스는 제목 글자를 그리지 않는다', () => {
      expect(drawn.join('')).not.toContain('모으는');
      expect(drawn.join('')).toContain('월급 관리 꿀팁');
    });
    And('편집기는 제목과 같은 글꼴·줄 높이·폭·정렬로 놓인다', () => {
      const h = hits.find((x) => x.f === 'title');
      const { box, css } = fieldCss(h, { A: h.style.size * 0.95, D: h.style.size * 0.25, emA: h.style.size * 0.8 });
      expect(css.font).toBe(h.style.font);
      expect(css.lineHeight).toBe(`${h.style.lh}px`);
      expect([box.left, box.width, css.textAlign]).toEqual([h.style.x, h.style.w, h.style.align]);
    });
  });

  Scenario('편집기는 별표 없이 강조를 보여 주고 별표 글로 돌려준다', ({ Given, When, Then }) => {
    let rich;
    Given('편집기에 "월급 *1천만 원* 모으기"를 열었다', () => {
      rich = field('월급 *1천만 원* 모으기');
    });
    Then('화면 글에는 별표가 없고 "1천만 원"만 강조로 보인다', () => {
      expect(rich.el.textContent).toBe('월급 1천만 원 모으기');
      expect([...rich.el.querySelectorAll('.em')].map((s) => s.textContent)).toEqual(['1천만 원']);
    });
    When('"*큰*"을 직접 쳐 넣으면', () => typeAtEnd(rich, ' *큰*'));
    Then('저장 글은 "월급 *1천만 원* 모으기 *큰*"이 된다', () => {
      expect(rich.value).toBe('월급 *1천만 원* 모으기 *큰*');
      expect(rich.el.textContent).not.toContain('*');
    });
  });

  Scenario('강조 버튼·낱말 칩·키패드가 같은 강조 모델을 고친다', ({ Given, When, Then }) => {
    let rich;
    Given('편집기에 "작은 습관이 큰 차이"를 열었다', () => {
      rich = field('작은 습관이 큰 차이');
    });
    When('"큰"을 골라 강조하고 "습관이" 칩을 누르면', () => {
      const a = rich.text().indexOf('큰');
      rich.select(a, a + 1);
      rich.toggleEm();
      rich.toggleWord(1);
    });
    Then('저장 글은 "작은 *습관이* *큰* 차이"가 된다', () => {
      expect(rich.value).toBe('작은 *습관이* *큰* 차이');
    });
    When('키패드로 "작은" 뒤에 "요"를 넣으면', () => rich.replace('작은요 습관이 큰 차이', 3));
    Then('저장 글은 "작은요 *습관이* *큰* 차이"가 된다', () => {
      expect(rich.value).toBe('작은요 *습관이* *큰* 차이');
    });
  });

  Scenario('고른 칸 표시는 버튼의 고름 상태를 따라 미끄러진다', ({ Given, When, Then }) => {
    let box;
    Given('세 칸짜리 세그먼트의 첫 칸이 골라져 있다', () => {
      document.body.innerHTML =
        '<div class="seg"><button aria-pressed="true"></button><button aria-pressed="false"></button><button aria-pressed="false"></button></div>';
      box = document.querySelector('.seg');
      [...box.children].forEach((b, i) => {
        Object.defineProperties(b, {
          offsetLeft: { value: i * 100 },
          offsetTop: { value: 4 },
          offsetWidth: { value: 96 },
          offsetHeight: { value: 40 },
        });
      });
      attachIndicator(box);
    });
    When('셋째 칸을 고르면', async () => {
      for (const [i, b] of [...box.querySelectorAll('button')].entries())
        b.setAttribute('aria-pressed', String(i === 2));
      await tick();
    });
    Then('알약이 셋째 칸의 자리와 크기로 옮겨 간다', () => {
      const s = box.querySelector('.thumb').style;
      expect([s.getPropertyValue('--x'), s.getPropertyValue('--w'), s.opacity]).toEqual(['200px', '96px', '1']);
    });
  });

  Scenario('글 도구는 다른 글을 가리지 않는 가장 가까운 빈 곳에 뜬다', ({ Given, Then, And }) => {
    let at;
    Given('높이 52px짜리 글 도구가 있다', () => {
      at = (fieldTop, avoid) => toolbarTop({ fieldTop, fieldBottom: 100, barH: 52, avoid });
    });
    Then('칸 위가 200px이면 칸 위 138px에 뜬다', () => expect(at(200)).toBe(138));
    And('칸 위가 30px이면 칸 아래 110px에 뜬다', () => expect(at(30)).toBe(110));
    And('칸 위가 200px이고 80~130px에 다른 글이 있으면 그 글 위 18px에 뜬다', () =>
      expect(at(200, [{ top: 80, bottom: 130 }])).toBe(18),
    );
  });

  Scenario('컴포넌트 카탈로그의 모든 상태가 오류 없이 붙는다', ({ Given, When, Then }) => {
    const hosts = [];
    Given('카탈로그 이야기 목록이 있다', () => {
      document.body.innerHTML = '';
      expect(STORIES.length).toBeGreaterThan(0);
    });
    When('모든 상태를 화면에 붙이면', () => {
      for (const s of STORIES)
        for (const st of s.states) {
          const host = document.createElement('div');
          host.dataset.story = s.id;
          document.body.append(host);
          st.mount(host);
          hosts.push(host);
        }
    });
    Then('오류가 없고 카드 위 편집기 상태마다 테두리와 편집기가 보인다', () => {
      const inline = hosts.filter((h) => h.dataset.story === 'inline');
      expect(inline.length).toBeGreaterThan(0);
      for (const h of inline) {
        expect(h.querySelector('.ring.on')).toBeTruthy();
        expect(h.querySelector('.rich:not([hidden])').textContent).not.toBe('');
      }
    });
  });
});
