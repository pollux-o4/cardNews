// 검색에 잡혀야 할 내용이 미리 그린 HTML에 들어가는지 확인

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { metadata as edMeta } from '../app/editor/page.jsx';
import Guide, { FAQ, metadata as guideMeta } from '../app/guide/page.jsx';
import { metadata as rootMeta } from '../app/layout.jsx';
import Home from '../app/page.jsx';
import robots from '../app/robots.js';
import sitemap from '../app/sitemap.js';
import Templates, { metadata as tplMeta } from '../app/templates/page.jsx';

afterEach(cleanup);

describe('검색 최적화', () => {
  test('홈은 제목·설명과 편집기로 가는 링크, 템플릿 이름 10개를 담는다', () => {
    const { container } = render(<Home />);
    expect(container.querySelector('h1').textContent).toContain('3분');
    expect(container.querySelector('a[href="/editor/#start"]')).toBeTruthy();
    expect(container.querySelectorAll('#homeRail a.tcard').length).toBe(10);
    expect(container.querySelector('#homeRail a[href="/editor/?tpl=hl"] strong').textContent).toBe('형광펜');
    const ld = JSON.parse(container.querySelector('script[type="application/ld+json"]').textContent);
    expect(ld['@type']).toBe('WebApplication');
  });
  test('페이지마다 다른 제목·설명·대표 주소와 공유 이미지를 갖는다', () => {
    expect(rootMeta.description).toMatch(/카드뉴스/);
    for (const [m, path] of [
      [tplMeta, '/templates/'],
      [guideMeta, '/guide/'],
    ]) {
      expect(m.alternates.canonical).toBe(path);
      expect(m.openGraph.images[0].url).toBe('/opengraph-image.png');
      expect(m.description.length).toBeGreaterThan(40);
    }
    expect(tplMeta.title).not.toBe(guideMeta.title);
  });
  test('사용법 페이지는 자주 묻는 질문을 구조화 데이터로도 담는다', () => {
    const { container } = render(<Guide />);
    const ld = JSON.parse(container.querySelector('script[type="application/ld+json"]').textContent);
    expect(ld['@type']).toBe('FAQPage');
    expect(ld.mainEntity.length).toBe(FAQ.length);
  });
  test('템플릿 페이지에서 고르기 칩으로 걸러진다', async () => {
    const { container, getByRole } = render(<Templates />);
    expect(container.querySelectorAll('#tplGrid .tcard').length).toBe(10);
    getByRole('button', { name: '글귀 · 명언' }).click();
    await new Promise((r) => setTimeout(r, 0));
    expect(container.querySelectorAll('#tplGrid .tcard').length).toBe(2);
  });
  test('편집기는 검색에서 빼고, 사이트맵에는 소개 페이지만 넣는다', () => {
    expect(edMeta.robots).toEqual({ index: false, follow: true });
    const urls = sitemap().map((u) => new URL(u.url).pathname);
    expect(urls).toEqual(['/', '/templates/', '/guide/', '/privacy/']);
    expect(robots().sitemap).toMatch(/\/sitemap\.xml$/);
  });
});
