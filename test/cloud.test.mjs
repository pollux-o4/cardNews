// BDD 시나리오(features/*.feature)를 단위 테스트로 옮긴 것 (TDD)
import { test, describe } from 'vitest';
import assert from 'node:assert/strict';
import { redirectUrl, isConfigured, pickDeck, displayName, createCloud } from '../lib/cloud.js';

describe('소셜 로그인', () => {
  test('돌아올 주소는 해시와 쿼리를 뺀 지금 페이지 주소다', () => {
    assert.equal(redirectUrl({ origin: 'https://pollux-o4.github.io', pathname: '/cardnews-maker/' }), 'https://pollux-o4.github.io/cardnews-maker/');
    assert.equal(redirectUrl({ origin: 'http://localhost:8000', pathname: '/index.html' }), 'http://localhost:8000/index.html');
  });

  test('설정이 비었거나 예시 값이면 인증을 비활성화한다', () => {
    assert.equal(isConfigured(null), false);
    assert.equal(isConfigured({ supabaseUrl: '', supabaseKey: '' }), false);
    assert.equal(isConfigured({ supabaseUrl: 'https://YOUR-PROJECT.supabase.co', supabaseKey: 'x' }), false);
    assert.equal(isConfigured({ supabaseUrl: 'https://abc.supabase.co', supabaseKey: 'sb_publishable_123' }), true);
  });

  test('이름은 프로필 이름, 닉네임, 이메일 순으로 보여 준다', () => {
    assert.equal(displayName({ user_metadata: { full_name: '주연석' }, email: 'a@b.c' }), '주연석');
    assert.equal(displayName({ user_metadata: { nickname: '폴룩스' } }), '폴룩스');
    assert.equal(displayName({ user_metadata: {}, email: 'a@b.c' }), 'a@b.c');
    assert.equal(displayName({}), '내 계정');
  });

  test('계정 전환 뒤 이전 조회와 대기 중인 저장을 무시한다', async () => {
    const ups = [];
    const timers = fakeTimers();
    const client = fakeClient({ user: { id: 'a' }, onUpsert: r => ups.push(r) });
    let notify;
    client.auth.onAuthStateChange = cb => { notify = cb; };
    const cloud = createCloud({ client, timers });
    cloud.onAuth(() => {});
    await cloud.refreshUser();
    cloud.queueSave({ v: 1 });
    const refresh = cloud.refreshUser();
    notify('SIGNED_IN', { user: { id: 'b' } });
    await refresh;
    await timers.flush();
    assert.equal(cloud.user.id, 'b');
    assert.deepEqual(ups, []);
  });

  test('로그아웃 실패를 알리고 계정을 유지한다', async () => {
    const client = fakeClient({ user: { id: 'a' } });
    client.auth.signOut = async () => ({ error: new Error('offline') });
    const cloud = createCloud({ client });
    await cloud.refreshUser();
    await assert.rejects(cloud.signOut, /offline/);
    assert.equal(cloud.user.id, 'a');
  });

  test('모르는 제공자는 거절한다', async () => {
    const cloud = createCloud({ client: fakeClient() });
    await assert.rejects(() => cloud.signIn('github', { origin: 'https://x.io', pathname: '/' }), /지원하지 않는/);
  });
});

describe('덱 고르기 (로그인 직후 동기화)', () => {
  const L = { slides: [1] }, R = { slides: [2] };
  test('계정에 덱이 없으면 기기 덱을 올린다', () => {
    assert.deepEqual(pickDeck({ deck: L, at: 10 }, null), { deck: L, action: 'push' });
  });
  test('계정 덱이 나중이면 계정 덱을 불러온다', () => {
    assert.deepEqual(pickDeck({ deck: L, at: 10 }, { deck: R, at: 20 }), { deck: R, action: 'pull' });
  });
  test('기기 덱이 나중이면 기기 덱을 올린다', () => {
    assert.deepEqual(pickDeck({ deck: L, at: 30 }, { deck: R, at: 20 }), { deck: L, action: 'push' });
  });
  test('기기 덱이 없으면 계정 덱을 불러온다', () => {
    assert.deepEqual(pickDeck({ deck: null, at: 0 }, { deck: R, at: 20 }), { deck: R, action: 'pull' });
  });
  test('둘 다 없으면 아무것도 하지 않는다', () => {
    assert.deepEqual(pickDeck({ deck: null, at: 0 }, null), { deck: null, action: 'none' });
  });
  test('시각이 같으면 그대로 둔다', () => {
    assert.deepEqual(pickDeck({ deck: L, at: 20 }, { deck: R, at: 20 }), { deck: L, action: 'none' });
  });
});

describe('계정 저장', () => {
  test('로그인 중 여러 번 고치면 마지막 덱만 한 번 올린다', async () => {
    const ups = [];
    const timers = fakeTimers();
    const client = fakeClient({ user: { id: 'u1' }, onUpsert: r => ups.push(r) });
    const cloud = createCloud({ client, now: () => 1000, timers, debounceMs: 800 });
    await cloud.refreshUser();
    cloud.queueSave({ v: 1 });
    cloud.queueSave({ v: 2 });
    cloud.queueSave({ v: 3 });
    assert.equal(ups.length, 0);
    await timers.flush();
    assert.equal(ups.length, 1);
    assert.deepEqual(ups[0], { user_id: 'u1', data: { v: 3 }, updated_at: new Date(1000).toISOString() });
  });

  test('로그인하지 않았으면 올리지 않는다', async () => {
    const ups = [];
    const timers = fakeTimers();
    const cloud = createCloud({ client: fakeClient({ onUpsert: r => ups.push(r) }), timers });
    await cloud.refreshUser();
    cloud.queueSave({ v: 1 });
    await timers.flush();
    assert.equal(ups.length, 0);
  });

  test('저장이 실패하면 실패 알림을 한 번만 보낸다', async () => {
    const timers = fakeTimers();
    const errs = [];
    const client = fakeClient({ user: { id: 'u1' }, upsertError: { message: 'boom' } });
    const cloud = createCloud({ client, timers, onError: e => errs.push(e) });
    await cloud.refreshUser();
    cloud.queueSave({ v: 1 }); await timers.flush();
    cloud.queueSave({ v: 2 }); await timers.flush();
    assert.equal(errs.length, 1);
  });

  test('load는 내 덱과 저장 시각을 돌려준다', async () => {
    const client = fakeClient({ user: { id: 'u1' }, row: { data: { v: 9 }, updated_at: '2026-12-13T00:00:00.000Z' } });
    const cloud = createCloud({ client });
    await cloud.refreshUser();
    assert.deepEqual(await cloud.load(), { deck: { v: 9 }, at: Date.parse('2026-12-13T00:00:00.000Z') });
  });

  test('계정에 덱이 없으면 load는 null', async () => {
    const cloud = createCloud({ client: fakeClient({ user: { id: 'u1' }, row: null }) });
    await cloud.refreshUser();
    assert.equal(await cloud.load(), null);
  });

  test('flush는 기다리던 저장을 바로 올린다', async () => {
    const ups = [];
    const timers = fakeTimers();
    const cloud = createCloud({ client: fakeClient({ user: { id: 'u1' }, onUpsert: r => ups.push(r) }), timers });
    await cloud.refreshUser();
    cloud.queueSave({ v: 1 });
    await cloud.flush();
    assert.equal(ups.length, 1);
  });
});

// ---------- 가짜 Supabase 클라이언트 ----------
function fakeClient({ user = null, row = null, onUpsert, upsertError = null } = {}) {
  return {
    auth: {
      getUser: async () => ({ data: { user }, error: null }),
      signOut: async () => ({ error: null }),
      onAuthStateChange: cb => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    from: table => {
      assert.equal(table, 'decks');
      return {
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row, error: null }) }) }),
        upsert: async r => { onUpsert && onUpsert(r); return { error: upsertError }; },
      };
    },
  };
}
function fakeTimers() {
  let q = [];
  return {
    set: (fn) => { const t = { fn }; q.push(t); return t; },
    clear: (t) => { q = q.filter(x => x !== t); },
    flush: async () => { const cur = q; q = []; for (const t of cur) await t.fn(); },
  };
}
