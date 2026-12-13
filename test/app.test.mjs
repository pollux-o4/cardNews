// features/*.feature 시나리오를 실제 index.html 위에서 확인 (jsdom, 가짜 Supabase)
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { mountAuth } from '../src/auth-ui.js';

const HTML = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  .replace(/<link[^>]+>/g, '')                       // 외부 글꼴 불러오지 않기
  .replace('<script type="module" src="src/app-auth.js"></script>', '');
const CFG = { supabaseUrl: 'https://abc.supabase.co', supabaseKey: 'sb_publishable_test' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

function boot({ url = 'https://pollux-o4.github.io/cardnews-maker/#home', local } = {}) {
  const dom = new JSDOM(HTML, {
    url, runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(w) {
      const ctx = new Proxy({}, { get: (t, k) => k === 'measureText' ? (s => ({ width: String(s).length * 10 })) :
        k === 'createLinearGradient' ? (() => ({ addColorStop() {} })) : k === 'canvas' ? t.canvas : (() => {}), set: (t, k, v) => (t[k] = v, true) });
      w.HTMLCanvasElement.prototype.getContext = function () { ctx.canvas = this; return ctx; };
      w.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/jpeg;base64,';
      w.HTMLCanvasElement.prototype.toBlob = cb => cb(new w.Blob(['x']));
      w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
      w.HTMLDialogElement.prototype.close = function () { this.open = false; };
      w.matchMedia = () => ({ matches: false, addEventListener() {} });
      w.scrollTo = () => {}; w.scrollBy = () => {}; w.Element.prototype.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
      w.URL.createObjectURL = () => 'blob:x';
      w.document.fonts = { load: () => Promise.resolve() };
      w.requestAnimationFrame = cb => setTimeout(cb, 0);
      if (local) { w.localStorage.setItem('cardnews-v3', JSON.stringify(local.deck)); w.localStorage.setItem('cardnews-v3-at', String(local.at)); }
    },
  });
  return dom.window;
}

function fakeSupabase({ user = null, row = null } = {}) {
  const log = { oauth: [], upserts: [], signOut: 0 };
  let authCb = null;
  const client = {
    auth: {
      getUser: async () => ({ data: { user }, error: null }),
      signInWithOAuth: async a => { log.oauth.push(a); return { error: null }; },
      signOut: async () => { log.signOut++; user = null; authCb && authCb('SIGNED_OUT', null); return { error: null }; },
      onAuthStateChange: cb => { authCb = cb; return { data: { subscription: { unsubscribe() {} } } }; },
    },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row, error: null }) }) }),
      upsert: async r => { log.upserts.push(r); return { error: null }; },
    }),
  };
  return { log, createClient: () => client };
}
const deck = title => ({ tpl: 'hl', colors: { bg: '#fff', ink: '#111', acc: '#111', hl: '#ff0' }, font: 'Pretendard', size: 100, h: 1350, handle: '', cur: 0,
  slides: [{ id: 'a', type: 'cover', kicker: '', title, body: '', layout: 'bottom', dim: 45 }] });

describe('기능: 소셜 로그인', () => {
  test('설정이 없는 사이트에서는 로그인 버튼이 보이지 않는다', async () => {
    const w = boot();
    const r = await mountAuth({ win: w, config: { supabaseUrl: '', supabaseKey: '' }, createClient: () => assert.fail('불리면 안 됨') });
    assert.equal(r, null);
    assert.equal(w.document.getElementById('authBtn').hidden, true);
  });

  test('로그인 창에 카카오와 구글 버튼이 보이고, 누르면 해시를 뺀 주소로 돌아오게 로그인한다', async () => {
    const w = boot();
    const sb = fakeSupabase();
    await mountAuth({ win: w, config: CFG, createClient: sb.createClient });
    const btn = w.document.getElementById('authBtn');
    assert.equal(btn.hidden, false);
    assert.equal(btn.textContent, '로그인');
    btn.click();
    assert.equal(w.document.getElementById('authDlg').open, true);
    const labels = [...w.document.querySelectorAll('#authProviders button')].map(b => b.textContent);
    assert.deepEqual(labels, ['카카오로 시작하기', 'Google로 시작하기']);
    w.document.querySelector('[data-p=kakao]').click();
    await sleep(0);
    assert.equal(sb.log.oauth[0].provider, 'kakao');
    assert.equal(sb.log.oauth[0].options.redirectTo, 'https://pollux-o4.github.io/cardnews-maker/');
    w.document.querySelector('[data-p=google]').click();
    await sleep(0);
    assert.equal(sb.log.oauth[1].provider, 'google');
  });

  test('로그인하면 상단에 이름이 보이고, 로그아웃해도 기기의 카드는 남는다', async () => {
    const w = boot({ local: { deck: deck('내 카드'), at: 5 } });
    const sb = fakeSupabase({ user: { id: 'u1', user_metadata: { full_name: '폴룩스' } } });
    await mountAuth({ win: w, config: CFG, createClient: sb.createClient });
    const btn = w.document.getElementById('authBtn');
    assert.equal(btn.textContent, '폴룩스');
    btn.click();
    assert.equal(w.document.getElementById('authOutBox').hidden, false);
    w.document.getElementById('authOut').click();
    await sleep(0);
    assert.equal(sb.log.signOut, 1);
    assert.equal(btn.textContent, '로그인');
    assert.equal(JSON.parse(w.localStorage.getItem('cardnews-v3')).slides[0].title, '내 카드');
  });
});

describe('기능: 계정에 카드뉴스 저장', () => {
  test('처음 로그인하면 기기의 카드를 계정에 올린다', async () => {
    const w = boot({ local: { deck: deck('기기 카드'), at: 5 } });
    const sb = fakeSupabase({ user: { id: 'u1' }, row: null });
    await mountAuth({ win: w, config: CFG, createClient: sb.createClient });
    assert.equal(sb.log.upserts.length, 1);
    assert.equal(sb.log.upserts[0].user_id, 'u1');
    assert.equal(sb.log.upserts[0].data.slides[0].title, '기기 카드');
  });

  test('계정의 카드가 더 나중이면 불러오고 안내를 띄운다', async () => {
    const w = boot({ url: 'https://pollux-o4.github.io/cardnews-maker/#editor', local: { deck: deck('예전 카드'), at: 5 } });
    const sb = fakeSupabase({ user: { id: 'u1' }, row: { data: deck('계정 카드'), updated_at: '2026-12-13T00:00:00Z' } });
    await mountAuth({ win: w, config: CFG, createClient: sb.createClient });
    assert.equal(w.CardNews.local().deck.slides[0].title, '계정 카드');
    assert.equal(JSON.parse(w.localStorage.getItem('cardnews-v3')).slides[0].title, '계정 카드');
    assert.equal(w.document.querySelector('.toast').textContent, '계정에 저장된 카드를 불러왔어요');
    assert.equal(sb.log.upserts.length, 0);
  });

  test('로그인 중 카드 글을 고치면 잠시 뒤 계정에 한 번 저장된다', async () => {
    const w = boot({ url: 'https://pollux-o4.github.io/cardnews-maker/#editor', local: { deck: deck('처음'), at: 5 } });
    const sb = fakeSupabase({ user: { id: 'u1' }, row: { data: deck('처음'), updated_at: new Date(5).toISOString() } });
    await mountAuth({ win: w, config: CFG, createClient: sb.createClient });
    assert.equal(sb.log.upserts.length, 0);
    const d = w.CardNews.local().deck; // 편집기 입력과 같은 길: 상태를 바꾸고 다시 그린다
    w.document.getElementById('handle').value = '@pollux';
    w.document.getElementById('handle').dispatchEvent(new w.Event('input'));
    w.document.getElementById('handle').value = '@pollux_o4';
    w.document.getElementById('handle').dispatchEvent(new w.Event('input'));
    await sleep(1400);
    assert.equal(sb.log.upserts.length, 1);
    assert.equal(sb.log.upserts[0].data.handle, '@pollux_o4');
    assert.ok(d);
  });
});
