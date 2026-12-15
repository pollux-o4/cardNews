import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { AstBuilder, GherkinClassicTokenMatcher, Parser } from '@cucumber/gherkin';
import { IdGenerator } from '@cucumber/messages';
import { expect, test } from '@playwright/test';
import { KEYS } from '../lib/deckStore.js';
import { supabaseUrl } from '../playwright.config.mjs';

// 검증: AUTH-001
const parser = new Parser(new AstBuilder(IdGenerator.incrementing()), new GherkinClassicTokenMatcher());
const { feature } = parser.parse(readFileSync(new URL('../features/AUTH-001.feature', import.meta.url), 'utf8'));
const { scenario } = feature.children.find((c) => c.scenario?.name === '제공자로 로그인을 시작한다');
const user = { id: 'test-user', user_metadata: { full_name: '폴룩스' } };

// SDK의 OAuth 이동과 PKCE 교환은 그대로 실행하고 외부 서버 응답만 대체한다.
async function mockSupabase(page) {
  let challenge;
  await page.route(supabaseUrl + '/**', async (route) => {
    const request = route.request();
    const { pathname, searchParams } = new URL(request.url());
    switch (pathname) {
      case '/auth/v1/settings':
        return route.fulfill({ json: { external: { kakao: true, google: true } } });
      case '/auth/v1/authorize':
        challenge = searchParams.get('code_challenge');
        return route.fulfill({
          status: 302,
          headers: { location: searchParams.get('redirect_to') + '?code=approved' },
        });
      case '/auth/v1/token': {
        const { auth_code, code_verifier } = request.postDataJSON();
        if (auth_code !== 'approved' || createHash('sha256').update(code_verifier).digest('base64url') !== challenge)
          return route.fulfill({ status: 400, json: { message: 'Invalid PKCE exchange' } });
        return route.fulfill({
          json: { user, access_token: 'access', refresh_token: 'refresh', token_type: 'bearer', expires_in: 3600 },
        });
      }
      case '/auth/v1/user':
        return route.fulfill({ json: user });
      case '/auth/v1/logout':
        return route.fulfill({ status: 204 });
      case '/rest/v1/decks':
        return route.fulfill({ json: [] });
      default:
        return route.abort();
    }
  });
}

for (const row of scenario.examples[0].tableBody) {
  const [label, provider] = row.cells.map((cell) => cell.value);
  test(`${scenario.name} · ${provider}`, async ({ page, baseURL }, testInfo) => {
    const button = (name) => page.getByRole('button', { name, exact: true });
    if (provider === 'kakao') await page.setViewportSize({ width: 375, height: 812 });
    await mockSupabase(page);
    await page.goto('/#start');
    await page.evaluate(
      (key) => localStorage.setItem(key, JSON.stringify({ slides: [{ title: '내 카드' }] })),
      KEYS.deck,
    );
    await button('로그인').click();
    await expect(button(label)).toBeEnabled();
    if (provider === 'kakao')
      await page.screenshot({ path: testInfo.outputPath('login-card.png'), animations: 'disabled' });
    const authorize = page.waitForRequest(supabaseUrl + '/auth/v1/authorize?*');
    await button(label).click();
    const params = new URL((await authorize).url()).searchParams;
    expect(params.get('provider')).toBe(provider);
    expect(params.get('scope')).toBe(provider === 'kakao' ? 'profile_nickname' : null);
    expect(params.get('redirect_to')).toBe(baseURL + '/');
    await expect(button(user.user_metadata.full_name)).toBeVisible();
    await page.reload();
    await button(user.user_metadata.full_name).click();
    await button('로그아웃').click();
    await expect(button('로그인')).toBeVisible();
    expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEYS.deck)).toEqual({
      slides: [{ title: '내 카드' }],
    });
  });
}
