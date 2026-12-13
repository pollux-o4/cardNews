// 편집기가 Next.js 페이지 안에서 원래대로 돌고, 로그인 쪽과 이벤트로 이어지는지 확인
import { test, describe, expect, beforeEach, vi } from 'vitest';
import markup from '../lib/editor/markup.js';
import { KEYS, EVENTS, readLocal, replaceDeck } from '../lib/deckStore.js';

async function boot(url = '/editor/') {
  history.replaceState(null, '', url);
  document.body.className = '';
  document.body.innerHTML = markup;
  vi.resetModules();
  const { initEditor } = await import('../lib/editor/editor.js');
  const api = initEditor();
  await new Promise(r => setTimeout(r, 0));
  return api;
}
const view = () => [...document.querySelectorAll('[data-view]')].find(s => !s.hidden).dataset.view;
const click = el => el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
beforeEach(() => { localStorage.setItem(KEYS.tour, '1'); });

describe('편집기', () => {
  test('처음 오면 시작 안내가 뜨고, 세 단계를 마치면 편집기가 열린다', async () => {
    await boot('/editor/');
    expect(view()).toBe('start');
    click(document.querySelector('#purp [data-k=tips]'));
    click(document.getElementById('obNext'));
    click(document.getElementById('obNext'));
    click(document.getElementById('obNext'));
    await new Promise(r => setTimeout(r, 0));
    expect(location.hash).toBe('#editor');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(view()).toBe('editor');
    expect(document.getElementById('count').textContent).toBe('1 / 5');
  });

  test('소개 페이지에서 템플릿을 누르고 오면 그 템플릿으로 편집기가 열린다', async () => {
    await boot('/editor/?tpl=report');
    expect(location.search).toBe('');
    expect(view()).toBe('editor');
    expect(JSON.parse(localStorage.getItem(KEYS.deck)) ?? {}).toBeTruthy();
    await new Promise(r => setTimeout(r, 350));
    expect(readLocal().deck.tpl).toBe('report');
  });

  test('글을 바꾸면 이 기기에 저장하고 계정 저장에 알린다', async () => {
    await boot('/editor/?tpl=hl');
    await new Promise(r => setTimeout(r, 350));
    const got = []; const on = e => got.push(e.detail.deck);
    addEventListener(EVENTS.changed, on);
    const h = document.getElementById('handle');
    h.value = '@pollux'; h.dispatchEvent(new Event('input'));
    await new Promise(r => setTimeout(r, 350));
    removeEventListener(EVENTS.changed, on);
    expect(readLocal().deck.handle).toBe('@pollux');
    expect(got.at(-1).handle).toBe('@pollux');
    expect(readLocal().at).toBeGreaterThan(0);
  });

  test('로그인 후 계정의 카드로 바뀌면 편집기도 그 카드를 보여 준다', async () => {
    await boot('/editor/?tpl=hl');
    await new Promise(r => setTimeout(r, 350));
    const d = readLocal().deck;
    replaceDeck({ ...d, slides: d.slides.slice(0, 2) }, Date.now());
    expect(document.getElementById('count').textContent).toBe('1 / 2');
  });

  test('아티팩트 밖에서 전체 저장을 누르면 내려받기를 시작하고 안내 창을 띄운다', async () => {
    await boot('/editor/?tpl=hl');
    const clicks = [];
    const orig = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { clicks.push(this.download); };
    click(document.getElementById('saveAll'));
    await new Promise(r => setTimeout(r, 0));
    HTMLAnchorElement.prototype.click = orig;
    expect(clicks).toEqual(['cardnews-01.png', 'cardnews-02.png', 'cardnews-03.png', 'cardnews-04.png', 'cardnews-05.png']);
    expect(document.getElementById('dlg').hasAttribute('open')).toBe(true);
  });
});
