import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { expect } from 'vitest';
import { CARD_TYPES, fromTpl, RATIOS, TPL } from '../lib/cards/catalog.js';
import { words } from '../lib/cards/emphasis.js';
import { draw } from '../lib/cards/render.js';

// CARD-001 사례의 정본은 features/CARD-001.feature (명세: docs/specs/behavior/CARD-001--fit-and-emphasis.md)
const feature = await loadFeature('features/CARD-001.feature', { language: 'ko' });
const ctx = () => document.createElement('canvas').getContext('2d');

describeFeature(feature, ({ Scenario }) => {
  Scenario('별표로 감싼 낱말이 강조된다', ({ Given, When, Then }) => {
    let title;
    let parts;
    Given('제목이 "월급 *1천만 원* 모으기"다', () => {
      title = '월급 *1천만 원* 모으기';
    });
    When('낱말로 나누면', () => {
      parts = words(title).flat();
    });
    Then('"1천만"과 "원"만 강조 조각이다', () => {
      expect(parts.filter((p) => p.em).map((p) => p.t)).toEqual(['1천만', '원']);
    });
  });

  Scenario('긴 글은 넘치지 않을 때까지 글자를 줄인다', ({ Given, When, Then, And }) => {
    let D;
    const hits = [];
    Given('본문이 아주 긴 본문 카드가 있다', () => {
      D = fromTpl(TPL[0]);
      D.slides[2] = { ...D.slides[2], body: '돈이 모이는 습관을 만들어요. '.repeat(40) };
    });
    When('카드를 그리면', () => draw(ctx(), D, 2, hits));
    Then('제목과 본문은 카드 아래 여백 위에서 끝난다', () => {
      const body = hits.find((h) => h.f === 'body');
      expect(body.y + body.h).toBeLessThanOrEqual(D.h - 88 - CARD_TYPES.body.foot + 1);
    });
    And('제목 글자는 기본 크기보다 작다', () => {
      expect(hits.find((h) => h.f === 'title').fs).toBeLessThan(CARD_TYPES.body.title);
    });
  });

  Scenario('모든 템플릿의 모든 카드를 오류 없이 그린다', ({ Given, When, Then }) => {
    let decks;
    let results;
    Given('템플릿 10종과 두 비율이 있다', () => {
      decks = TPL.flatMap((t) => RATIOS.map((r) => fromTpl(t, { h: r.h })));
    });
    When('모든 카드를 그리면', () => {
      results = decks.flatMap((D) =>
        D.slides.map((_, i) => {
          const hits = [];
          draw(ctx(), D, i, hits);
          return hits;
        }),
      );
    });
    Then('오류가 없고 카드마다 제목 칸이 있다', () => {
      expect(results.length).toBeGreaterThanOrEqual(TPL.length * 2);
      expect(results.every((h) => h.some((x) => x.f === 'title'))).toBe(true);
    });
  });
});
