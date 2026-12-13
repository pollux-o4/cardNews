import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { cleanup, render, waitFor } from '@testing-library/react';
import { expect } from 'vitest';
import AuthButton from '../components/AuthButton.jsx';
import { createCloud, pickDeck } from '../lib/cloud.js';
import { EVENTS, hasLocalDeck, KEYS, readLocal, replaceDeck } from '../lib/deckStore.js';
import { CFG, deck, fakeSupabase, manualTimers } from './support/fakeSupabase.js';

const feature = await loadFeature('features/SYNC-001.feature', { language: 'ko' });

// 표의 "10시 저장" → 10시에 저장된 카드, "없음" → 카드 없음
const side = (cell, name) => (cell === '없음' ? null : { deck: { name }, at: Number.parseInt(cell, 10) });
const OUTCOME = {
  '기기 카드를 올린다': ['push', 'L'],
  '계정 카드를 불러온다': ['pull', 'R'],
  '그대로 둔다': ['none', 'L'],
};

describeFeature(feature, ({ Scenario, ScenarioOutline, BeforeEachScenario, AfterEachScenario }) => {
  BeforeEachScenario(() => localStorage.clear());
  AfterEachScenario(() => cleanup());

  ScenarioOutline('로그인 직후 더 나중에 저장된 쪽을 쓴다', ({ Given, When, Then }, vars) => {
    let local;
    let remote;
    let got;
    Given('기기 카드는 <기기>, 계정 카드는 <계정>이다', () => {
      local = side(vars.기기, 'L') ?? { deck: null, at: 0 };
      remote = side(vars.계정, 'R');
    });
    When('어느 카드를 쓸지 고르면', () => {
      got = pickDeck(local, remote);
    });
    Then('<결과>', () => {
      const [action, name] = OUTCOME[vars.결과];
      expect(got.action).toBe(action);
      expect(got.deck?.name).toBe(name);
    });
  });

  Scenario('계정 카드가 더 나중이면 불러오고 안내한다', ({ Given, When, Then, And }) => {
    let sb;
    let replaced = 0;
    const on = () => replaced++;
    Given('이 기기의 "예전 카드"보다 계정의 "계정 카드"가 나중에 저장됐다', () => {
      localStorage.setItem(KEYS.deck, JSON.stringify(deck('예전 카드')));
      localStorage.setItem(KEYS.deckAt, '5');
      sb = fakeSupabase({ user: { id: 'u1' }, row: { data: deck('계정 카드'), updated_at: '2026-12-13T00:00:00Z' } });
    });
    When('로그인하면', () => {
      addEventListener(EVENTS.replaced, on);
      render(<AuthButton config={CFG} getCreateClient={sb.get} />);
    });
    Then('편집기에 "계정 카드"가 보인다', async () => {
      await waitFor(() => expect(readLocal().deck.slides[0].title).toBe('계정 카드'));
      removeEventListener(EVENTS.replaced, on);
      expect(replaced).toBe(1);
      expect(sb.log.upserts).toHaveLength(0);
    });
    And('"계정에 저장된 카드를 불러왔어요"라는 안내가 뜬다', () => {
      expect(document.querySelector('.toast').textContent).toBe('계정에 저장된 카드를 불러왔어요');
    });
  });

  Scenario('여러 번 고쳐도 잠시 뒤 마지막 카드만 한 번 저장한다', ({ Given, When, Then }) => {
    let sb;
    let cloud;
    const timers = manualTimers();
    Given('로그인한 상태다', async () => {
      sb = fakeSupabase({ user: { id: 'u1' } });
      cloud = createCloud({ client: sb.client, timers, now: () => 1000 });
      await cloud.refreshUser();
    });
    When('카드를 세 번 고치면', () => {
      for (const v of [1, 2, 3]) cloud.queueSave({ v });
    });
    Then('잠시 뒤 마지막 카드가 계정에 한 번 저장된다', async () => {
      expect(sb.log.upserts).toHaveLength(0);
      await timers.flush();
      expect(sb.log.upserts).toEqual([{ user_id: 'u1', data: { v: 3 }, updated_at: new Date(1000).toISOString() }]);
    });
  });

  Scenario('계정 저장이 실패하면 안내는 한 번만 뜬다', ({ Given, When, Then }) => {
    let cloud;
    const timers = manualTimers();
    const errs = [];
    Given('로그인한 상태이고 계정 저장이 실패한다', async () => {
      const sb = fakeSupabase({ user: { id: 'u1' }, upsertError: { message: 'boom' } });
      cloud = createCloud({ client: sb.client, timers, onError: (e) => errs.push(e) });
      await cloud.refreshUser();
    });
    When('카드를 두 번 고치면', async () => {
      for (const v of [1, 2]) {
        cloud.queueSave({ v });
        await timers.flush();
      }
    });
    Then('실패 안내는 한 번만 뜬다', () => {
      expect(errs).toHaveLength(1);
    });
  });

  Scenario('깨졌거나 빈 카드는 쓰지 않는다', ({ Given, Then, And }) => {
    Given('이 기기에 깨진 카드가 저장돼 있다', () => {
      localStorage.setItem(KEYS.deck, '{깨짐');
    });
    Then('이 기기의 카드는 없는 것으로 본다', () => {
      expect(readLocal().deck).toBe(null);
      expect(hasLocalDeck()).toBe(false);
    });
    And('빈 카드로는 바꾸지 않는다', () => {
      expect(replaceDeck({ slides: [] }, 1)).toBe(false);
      expect(replaceDeck(null, 1)).toBe(false);
    });
  });
});
