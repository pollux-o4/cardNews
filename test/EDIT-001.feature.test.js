import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { expect, vi } from 'vitest';
import { EVENTS, KEYS, readLocal, replaceDeck } from '../lib/deckStore.js';
import markup from '../lib/editor/markup.js';

const feature = await loadFeature('features/EDIT-001.feature', { language: 'ko' });

const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const SAVED = 350; // 편집기는 300ms 뒤 이 기기에 저장한다
async function boot(url) {
  history.replaceState(null, '', url);
  document.body.className = '';
  document.body.innerHTML = markup;
  vi.resetModules();
  const { initEditor } = await import('../lib/editor/editor.js');
  initEditor();
  await tick();
}
const $ = (id) => document.getElementById(id);
const view = () => [...document.querySelectorAll('[data-view]')].find((s) => !s.hidden).dataset.view;
const click = (el) => el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
const typeHandle = (v) => {
  const h = $('handle');
  h.value = v;
  h.dispatchEvent(new Event('input'));
};

describeFeature(feature, ({ Scenario, BeforeEachScenario }) => {
  BeforeEachScenario(() => {
    localStorage.clear();
    localStorage.setItem(KEYS.tour, '1');
  });

  Scenario('시작 안내 세 단계를 마치면 편집기가 열린다', ({ Given, When, Then }) => {
    Given('처음 편집기에 왔다', async () => {
      await boot('/editor/');
      expect(view()).toBe('start');
    });
    When('목적을 고르고 다음을 세 번 누르면', async () => {
      click(document.querySelector('#purp [data-k=tips]'));
      for (let i = 0; i < 3; i++) click($('obNext'));
      await tick();
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    Then('카드 5장짜리 편집기가 열린다', () => {
      expect(location.hash).toBe('#editor');
      expect(view()).toBe('editor');
      expect($('count').textContent).toBe('1 / 5');
    });
  });

  Scenario('소개 페이지에서 고른 템플릿으로 편집기가 열린다', ({ Given, Then, And }) => {
    Given('소개 페이지에서 "report" 템플릿을 눌렀다', () => boot('/editor/?tpl=report'));
    Then('주소에서 템플릿 표시를 지우고 편집기가 열린다', () => {
      expect(location.search).toBe('');
      expect(view()).toBe('editor');
    });
    And('이 기기에는 "report" 템플릿 카드가 저장된다', async () => {
      await tick(SAVED);
      expect(readLocal().deck.tpl).toBe('report');
    });
  });

  Scenario('글을 고치면 이 기기에 저장하고 계정 저장에 알린다', ({ Given, When, Then }) => {
    const got = [];
    const on = (e) => got.push(e.detail.deck);
    Given('편집기를 열었다', () => boot('/editor/?tpl=hl'));
    When('계정 이름을 "@pollux"로 고치면', async () => {
      addEventListener(EVENTS.changed, on);
      typeHandle('@pollux');
      await tick(SAVED);
      removeEventListener(EVENTS.changed, on);
    });
    Then('이 기기에 "@pollux"가 저장되고 계정 저장에도 알린다', () => {
      expect(readLocal().deck.handle).toBe('@pollux');
      expect(got.at(-1).handle).toBe('@pollux');
    });
  });

  Scenario('고친 것을 되돌린다', ({ Given, When, Then }) => {
    let before;
    Given('계정 이름을 "@pollux"로 고쳤다', async () => {
      await boot('/editor/?tpl=hl');
      before = $('handle').value;
      typeHandle('@pollux');
      expect($('undo').disabled).toBe(false);
    });
    When('되돌리기를 누르면', () => click($('undo')));
    Then('계정 이름은 고치기 전으로 돌아온다', () => {
      expect($('handle').value).toBe(before);
    });
  });

  Scenario('계정 카드로 바뀌면 편집기도 따라간다', ({ Given, When, Then }) => {
    Given('편집기를 열었다', async () => {
      await boot('/editor/?tpl=hl');
      await tick(SAVED);
    });
    When('로그인 뒤 계정의 2장짜리 카드로 바뀌면', () => {
      const d = readLocal().deck;
      replaceDeck({ ...d, slides: d.slides.slice(0, 2) }, Date.now());
    });
    Then('편집기는 "1 / 2"를 보여 준다', () => {
      expect($('count').textContent).toBe('1 / 2');
    });
  });

  Scenario('전체 저장은 카드마다 그림 파일을 내려받는다', ({ Given, When, Then }) => {
    const files = [];
    Given('편집기를 열었다', () => boot('/editor/?tpl=hl'));
    When('전체 저장을 누르면', async () => {
      const spy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
        files.push(this.download);
      });
      click($('saveAll'));
      await tick();
      spy.mockRestore();
    });
    Then('"cardnews-01.png"부터 "cardnews-05.png"까지 내려받고 안내 창이 뜬다', () => {
      expect(files).toEqual([1, 2, 3, 4, 5].map((n) => `cardnews-0${n}.png`));
      expect($('dlg').hasAttribute('open')).toBe(true);
    });
  });
});
