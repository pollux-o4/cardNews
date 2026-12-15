import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, vi } from 'vitest';
import AuthButton from '../components/AuthButton.jsx';
import { KEYS, readLocal } from '../lib/deckStore.js';
import { CFG, deck, fakeSupabase } from './support/fakeSupabase.js';

const feature = await loadFeature('features/AUTH-001.feature', { language: 'ko' });

describeFeature(feature, ({ Scenario, ScenarioOutline, BeforeEachScenario, AfterEachScenario }) => {
  BeforeEachScenario(() => localStorage.clear());
  AfterEachScenario(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  Scenario('설정이 없는 사이트에서는 기기 저장을 안내한다', ({ Given, Then }) => {
    const get = vi.fn();
    Given('Supabase 설정이 비어 있다', () => {
      render(<AuthButton config={{}} getCreateClient={get} />);
    });
    Then('로그인 창에 기기 저장 안내와 비활성화된 제공자가 보인다', () => {
      fireEvent.click(screen.getByRole('button', { name: '로그인' }));
      expect(screen.getByRole('status').textContent).toContain('이 기기');
      expect(screen.getByRole('button', { name: 'Google로 시작하기' }).disabled).toBe(true);
      expect(get).not.toHaveBeenCalled();
    });
  });

  Scenario('인증 취소 후 재시도', ({ Given, Then }) => {
    Given('인증을 취소하고 돌아왔다', () => {
      vi.stubGlobal('fetch', async () => Response.json({ external: { kakao: true, google: false } }));
      history.replaceState(null, '', '/?error=access_denied&error_description=secret');
      render(<AuthButton config={CFG} getCreateClient={fakeSupabase().get} />);
    });
    Then('주소에서 오류를 지우고 활성화된 제공자로 다시 로그인할 수 있다', async () => {
      await screen.findByRole('alert');
      expect(location.search).toBe('');
      await waitFor(() => expect(screen.getByRole('button', { name: '카카오로 시작하기' }).disabled).toBe(false));
      expect(screen.getByRole('button', { name: 'Google로 시작하기' }).disabled).toBe(true);
    });
  });

  ScenarioOutline('제공자로 로그인을 시작한다', ({ Given, When, Then, And }, vars) => {
    let sb;
    Given('Supabase 설정이 들어 있는 사이트를 연다', () => {
      history.replaceState(null, '', '/editor/?tpl=hl#editor');
      vi.stubGlobal('fetch', async () => Response.json({ external: { [vars.제공자]: true } }));
      sb = fakeSupabase();
      render(<AuthButton config={CFG} getCreateClient={sb.get} />);
    });
    When('"로그인"을 누르고 "<버튼>"을 누르면', async () => {
      fireEvent.click(await screen.findByRole('button', { name: '로그인' }));
      const button = screen.getByRole('button', { name: vars.버튼 });
      await waitFor(() => expect(button.disabled).toBe(false));
      fireEvent.click(button);
    });
    Then('<제공자> 로그인을 시작한다', async () => {
      await waitFor(() => expect(sb.log.oauth.map((o) => o.provider)).toEqual([vars.제공자]));
    });
    And('로그인 뒤 돌아올 주소는 지금 페이지 주소에서 해시와 쿼리를 뺀 주소다', () => {
      expect(sb.log.oauth[0].options.redirectTo).toBe(`${location.origin}/editor/`);
    });
  });

  Scenario('로그인하면 이름이 보이고 로그아웃해도 기기의 카드는 남는다', ({ Given, When, Then, And }) => {
    let sb;
    Given('이 기기에 "내 카드"가 있고 "폴룩스"로 로그인한 상태다', () => {
      localStorage.setItem(KEYS.deck, JSON.stringify(deck('내 카드')));
      localStorage.setItem(KEYS.deckAt, '5');
      sb = fakeSupabase({
        user: { id: 'u1', user_metadata: { full_name: '폴룩스' } },
        row: { data: deck('내 카드'), updated_at: new Date(5).toISOString() },
      });
      render(<AuthButton config={CFG} getCreateClient={sb.get} />);
    });
    When('내 이름을 누르고 "로그아웃"을 누르면', async () => {
      fireEvent.click(await screen.findByRole('button', { name: '폴룩스' }));
      fireEvent.click(screen.getByRole('button', { name: '로그아웃' }));
    });
    Then('상단에 다시 "로그인" 버튼이 보인다', async () => {
      await screen.findByRole('button', { name: '로그인' });
      expect(sb.log.signOut).toBe(1);
    });
    And('이 기기의 카드는 "내 카드" 그대로다', () => {
      expect(readLocal().deck.slides[0].title).toBe('내 카드');
    });
  });
});
