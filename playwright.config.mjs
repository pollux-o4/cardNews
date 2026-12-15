// 브라우저 끝단 테스트(ADR-0003)
// - auth: AUTH-001 로그인 흐름. next dev에 가짜 Supabase 주소를 넣어 확인
// - ui: features/UI-002.feature를 playwright-bdd로 실행. 배포와 같은 out/ 정적 빌드를 확인
//   E2E_BASE_URL을 주면 그 주소(브랜치 미리보기 등)를 확인 → `npm run e2e -- --project ui`
import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const baseURL = 'http://127.0.0.1:3197';
const staticURL = 'http://127.0.0.1:4173';
const uiBase = process.env.E2E_BASE_URL;
export const supabaseUrl = 'https://cardnews-test.supabase.co';

export default defineConfig({
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'auth', testDir: './e2e', testMatch: /login\.spec\.mjs$/ },
    {
      name: 'ui',
      testDir: defineBddConfig({
        features: 'features/UI-002.feature',
        steps: 'e2e/UI-002.steps.js',
        examplesTitleFormat: '폭 <폭>px',
      }),
      use: {
        ...devices['Desktop Chrome'],
        baseURL: uiBase || staticURL,
        reducedMotion: 'reduce', // 움직임이 끝난 자리를 비교(UI-001 실패·복구)
      },
    },
  ],
  webServer: [
    {
      command: 'npm run dev -- --hostname 127.0.0.1 --port 3197',
      url: baseURL,
      reuseExistingServer: !process.env.CI,
      env: {
        NEXT_PUBLIC_SUPABASE_URL: supabaseUrl,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_e2e',
      },
    },
    ...(uiBase
      ? []
      : [
          {
            command: 'python3 -m http.server 4173 --bind 127.0.0.1 -d out',
            url: `${staticURL}/editor/`,
            reuseExistingServer: !process.env.CI,
          },
        ]),
  ],
});
