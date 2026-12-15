import assert from 'node:assert/strict';
import { test } from 'vitest';
import { createCloud } from '../lib/cloud.js';
import { fakeSupabase, manualTimers } from './support/fakeSupabase.js';

test('계정 전환 뒤 이전 조회와 대기 중인 저장을 무시한다', async () => {
  const timers = manualTimers();
  const { client, log } = fakeSupabase({ user: { id: 'a' } });
  let notify;
  client.auth.onAuthStateChange = (cb) => {
    notify = cb;
  };
  const cloud = createCloud({ client, timers });
  cloud.onAuth(() => {});
  await cloud.refreshUser();
  cloud.queueSave({ v: 1 });
  const refresh = cloud.refreshUser();
  notify('SIGNED_IN', { user: { id: 'b' } });
  await refresh;
  await timers.flush();
  assert.equal(cloud.user.id, 'b');
  assert.deepEqual(log.upserts, []);
});

test('로그아웃 실패를 알리고 계정을 유지한다', async () => {
  const { client } = fakeSupabase({ user: { id: 'a' } });
  client.auth.signOut = async () => ({ error: new Error('offline') });
  const cloud = createCloud({ client });
  await cloud.refreshUser();
  await assert.rejects(cloud.signOut, /offline/);
  assert.equal(cloud.user.id, 'a');
});
