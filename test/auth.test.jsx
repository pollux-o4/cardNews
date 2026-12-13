// features/login.feature, features/cloud-save.feature 를 화면 단위로 확인 (가짜 Supabase)
import { test, describe, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup, act } from '@testing-library/react';
import AuthButton from '../components/AuthButton.jsx';
import { KEYS, EVENTS, readLocal } from '../lib/deckStore.js';

const CFG = { supabaseUrl: 'https://abc.supabase.co', supabaseKey: 'sb_publishable_test' };
const deck = title => ({ tpl: 'hl', h: 1350, cur: 0, slides: [{ id: 'a', type: 'cover', title }] });
afterEach(cleanup);

function fakeSupabase({ user = null, row = null } = {}) {
  const log = { oauth: [], upserts: [], signOut: 0 };
  const client = {
    auth: {
      getUser: async () => ({ data: { user }, error: null }),
      signInWithOAuth: async a => { log.oauth.push(a); return { error: null }; },
      signOut: async () => { log.signOut++; user = null; return { error: null }; },
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row, error: null }) }) }),
      upsert: async r => { log.upserts.push(r); return { error: null }; },
    }),
  };
  return { log, get: async () => () => client };
}
const setLocal = (d, at) => { localStorage.setItem(KEYS.deck, JSON.stringify(d)); localStorage.setItem(KEYS.deckAt, String(at)); };

describe('기능: 소셜 로그인', () => {
  test('설정이 없는 사이트에서는 로그인 버튼이 보이지 않는다', async () => {
    const { container } = render(<AuthButton config={{ supabaseUrl: '', supabaseKey: '' }} getCreateClient={() => { throw new Error('불리면 안 됨'); }} />);
    await act(async () => {});
    expect(container.innerHTML).toBe('');
  });

  test('로그인 창에 카카오·구글 버튼이 있고, 누르면 지금 페이지로 돌아오게 로그인을 시작한다', async () => {
    const sb = fakeSupabase();
    render(<AuthButton config={CFG} getCreateClient={sb.get} />);
    const btn = await screen.findByRole('button', { name: '로그인' });
    fireEvent.click(btn);
    expect(document.getElementById('authDlg').hasAttribute('open')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: '카카오로 시작하기' }));
    fireEvent.click(screen.getByRole('button', { name: 'Google로 시작하기' }));
    await waitFor(() => expect(sb.log.oauth.length).toBe(2));
    expect(sb.log.oauth.map(o => o.provider)).toEqual(['kakao', 'google']);
    expect(sb.log.oauth[0].options.redirectTo).toBe(location.origin + location.pathname);
  });

  test('로그인하면 이름이 보이고, 로그아웃해도 기기의 카드는 남는다', async () => {
    setLocal(deck('내 카드'), 5);
    const sb = fakeSupabase({ user: { id: 'u1', user_metadata: { full_name: '폴룩스' } }, row: { data: deck('내 카드'), updated_at: new Date(5).toISOString() } });
    render(<AuthButton config={CFG} getCreateClient={sb.get} />);
    fireEvent.click(await screen.findByRole('button', { name: '폴룩스' }));
    fireEvent.click(screen.getByRole('button', { name: '로그아웃' }));
    await screen.findByRole('button', { name: '로그인' });
    expect(sb.log.signOut).toBe(1);
    expect(readLocal().deck.slides[0].title).toBe('내 카드');
  });
});

describe('기능: 계정에 카드뉴스 저장', () => {
  test('처음 로그인하면 기기의 카드를 계정에 올린다', async () => {
    setLocal(deck('기기 카드'), 5);
    const sb = fakeSupabase({ user: { id: 'u1' }, row: null });
    render(<AuthButton config={CFG} getCreateClient={sb.get} />);
    await waitFor(() => expect(sb.log.upserts.length).toBe(1));
    expect(sb.log.upserts[0]).toMatchObject({ user_id: 'u1', data: { slides: [{ title: '기기 카드' }] } });
  });

  test('계정의 카드가 더 나중이면 불러오고 안내를 띄운다', async () => {
    setLocal(deck('예전 카드'), 5);
    let replaced = 0; const on = () => replaced++;
    addEventListener(EVENTS.replaced, on);
    const sb = fakeSupabase({ user: { id: 'u1' }, row: { data: deck('계정 카드'), updated_at: '2026-12-13T00:00:00Z' } });
    render(<AuthButton config={CFG} getCreateClient={sb.get} />);
    await waitFor(() => expect(readLocal().deck.slides[0].title).toBe('계정 카드'));
    removeEventListener(EVENTS.replaced, on);
    expect(replaced).toBe(1);
    expect(document.querySelector('.toast').textContent).toBe('계정에 저장된 카드를 불러왔어요');
    expect(sb.log.upserts.length).toBe(0);
  });

  test('로그인 중 편집기가 덱을 바꾸면 잠시 뒤 한 번 저장한다', async () => {
    setLocal(deck('처음'), 5);
    const sb = fakeSupabase({ user: { id: 'u1' }, row: { data: deck('처음'), updated_at: new Date(5).toISOString() } });
    render(<AuthButton config={CFG} getCreateClient={sb.get} />);
    await screen.findByRole('button', { name: 'u1' === '' ? '' : '내 계정' });
    dispatchEvent(new CustomEvent(EVENTS.changed, { detail: { deck: deck('하나') } }));
    dispatchEvent(new CustomEvent(EVENTS.changed, { detail: { deck: deck('둘') } }));
    await new Promise(r => setTimeout(r, 1000));
    expect(sb.log.upserts.length).toBe(1);
    expect(sb.log.upserts[0].data.slides[0].title).toBe('둘');
  });
});
