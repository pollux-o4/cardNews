import { test, describe, expect } from 'vitest';
import { readLocal, replaceDeck, hasLocalDeck, KEYS, EVENTS } from '../lib/deckStore.js';

const deck = t => ({ slides: [{ id: 'a', title: t }] });

describe('이 기기의 덱', () => {
  test('저장된 덱과 저장 시각을 읽는다', () => {
    localStorage.setItem(KEYS.deck, JSON.stringify(deck('가')));
    localStorage.setItem(KEYS.deckAt, '42');
    expect(readLocal()).toEqual({ deck: deck('가'), at: 42 });
    expect(hasLocalDeck()).toBe(true);
  });
  test('덱이 없거나 깨졌으면 null', () => {
    expect(readLocal()).toEqual({ deck: null, at: 0 });
    localStorage.setItem(KEYS.deck, '{깨짐');
    expect(readLocal().deck).toBe(null);
    localStorage.setItem(KEYS.deck, JSON.stringify({ slides: [] }));
    expect(hasLocalDeck()).toBe(false);
  });
  test('계정 덱으로 바꾸면 저장하고 편집기에 알린다', () => {
    let got = 0; const on = () => got++;
    addEventListener(EVENTS.replaced, on);
    expect(replaceDeck(deck('나'), 99)).toBe(true);
    removeEventListener(EVENTS.replaced, on);
    expect(got).toBe(1);
    expect(readLocal()).toEqual({ deck: deck('나'), at: 99 });
  });
  test('빈 덱으로는 바꾸지 않는다', () => {
    expect(replaceDeck({ slides: [] }, 1)).toBe(false);
    expect(replaceDeck(null, 1)).toBe(false);
  });
});
