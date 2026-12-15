import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { expect } from 'vitest';
import { backspace, EMPTY, insert, isJamo } from '../lib/editor/input/hangul.js';

const feature = await loadFeature('features/INPUT-001.feature', { language: 'ko' });

// 입력칸 하나를 흉내 낸다: 글, 커서, 조합 상태
const field = () => ({ value: '', caret: 0, state: EMPTY });
const press = (f, k) => {
  const r = insert(f.state, { value: f.value, a: f.caret, b: f.caret }, k, isJamo(k));
  return { value: r.value, caret: r.caret, state: r.state };
};
const typeKeys = (f, keys) => keys.split(' ').reduce(press, f);
const erase = (f) => {
  const r = backspace(f.state, { value: f.value, a: f.caret, b: f.caret });
  return { value: r.value, caret: r.caret, state: r.state };
};

describeFeature(feature, ({ Scenario }) => {
  for (const [name, when, keys, then, want] of [
    [
      '자모를 누르면 글자로 모인다',
      '"ㅎ ㅏ ㄴ ㄱ ㅡ ㄹ"을 차례로 누르면',
      'ㅎ ㅏ ㄴ ㄱ ㅡ ㄹ',
      '입력칸은 "한글"이 된다',
      '한글',
    ],
    [
      '받침이 다음 글자로 넘어간다',
      '"ㄷ ㅏ ㄹ ㄱ ㅏ"를 차례로 누르면',
      'ㄷ ㅏ ㄹ ㄱ ㅏ',
      '입력칸은 "달가"가 된다',
      '달가',
    ],
  ]) {
    Scenario(name, ({ Given, When, Then }) => {
      let f;
      Given('빈 입력칸이 있다', () => {
        f = field();
      });
      When(when, () => {
        f = typeKeys(f, keys);
      });
      Then(then, () => {
        expect(f.value).toBe(want);
      });
    });
  }

  Scenario('지우기는 조합 중인 자모 하나만 지운다', ({ Given, When, Then }) => {
    let f;
    const seen = [];
    Given('"한글"을 조합하고 있다', () => {
      f = typeKeys(field(), 'ㅎ ㅏ ㄴ ㄱ ㅡ ㄹ');
    });
    When('지우기를 두 번 누르면', () => {
      for (let i = 0; i < 2; i++) {
        f = erase(f);
        seen.push(f.value);
      }
    });
    Then('입력칸은 "한그"를 거쳐 "한ㄱ"이 된다', () => {
      expect(seen).toEqual(['한그', '한ㄱ']);
    });
  });
});
