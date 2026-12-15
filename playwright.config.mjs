import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:3197';
export const supabaseUrl = 'https://cardnews-test.supabase.co';

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
  },
  webServer: {
    command: 'npm run dev -- --hostname 127.0.0.1 --port 3197',
    url: baseURL,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: supabaseUrl,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_e2e',
    },
  },
});
