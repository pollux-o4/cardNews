// features/login.feature, features/cloud-save.feature 를 화면 단위로 확인 (가짜 Supabase)
import { test, describe, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup, act } from '@testing-library/react';
import AuthButton from '../components/AuthButton.jsx';
import { KEYS, EVENTS, readLocal } from '../lib/deckStore.js';

const CFG = { supabaseUrl: 'https://abc.supabase.co', supabaseKey: 'sb_publishable_test' };
const deck = title => ({ tpl: 'hl', h: 1350, cur: 0, slides: [{ id: 'a', type: 'cover', title }] });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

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
  test('AUTH-001 설정이 없으면 제공자를 비활성화하고 기기 저장을 안내한다', () => {
    const get = vi.fn();
    render(<AuthButton config={{}} getCreateClient={get} />);
    fireEvent.click(screen.getByRole('button', { name: '로그인' }));
    expect(screen.getByRole('status').textContent).toContain('이 기기');
    expect(screen.getByRole('button', { name: 'Google로 시작하기' }).disabled).toBe(true);
    expect(get).not.toHaveBeenCalled();
  });

  test('AUTH-001 인증 취소 뒤 재시도할 수 있고 오류 정보는 주소에서 지운다', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ external: { kakao: true, google: false } }));
    history.replaceState(null, '', '/?error=access_denied&error_description=secret');
    render(<AuthButton config={CFG} getCreateClient={fakeSupabase().get} />);
    await screen.findByRole('alert');
    expect(location.search).toBe('');
    await waitFor(() => expect(screen.getByRole('button', { name: '카카오로 시작하기' }).disabled).toBe(false));
    expect(screen.getByRole('button', { name: 'Google로 시작하기' }).disabled).toBe(true);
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
    await screen.findByRole('button', { name: '내 계정' });
    vi.useFakeTimers();
    dispatchEvent(new CustomEvent(EVENTS.changed, { detail: { deck: deck('둘') } }));
    try { await vi.runOnlyPendingTimersAsync(); } finally { vi.useRealTimers(); }
    expect(sb.log.upserts.length).toBe(1);
    expect(sb.log.upserts[0].data.slides[0].title).toBe('둘');
  });
});
